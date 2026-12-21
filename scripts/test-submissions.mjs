import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
import ts from 'typescript';

const origin = process.env.TEST_SITE_URL || 'http://localhost:3100';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const schema = process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA;
if (process.env.NNK_DEMO_MODE !== 'true' || schema !== 'nnk_demo' || !['localhost', '127.0.0.1'].includes(new URL(url).hostname) || !['localhost', '127.0.0.1'].includes(new URL(origin).hostname)) throw new Error('Local fictional demo only.');
if (process.env.NNK_FORM_EMAIL_NOTIFICATIONS === 'true') throw new Error('Email must remain disabled for tests.');
const require = createRequire(import.meta.url);
const root = resolve(import.meta.dirname, '..');
const cache = new Map();
function load(path) {
  if (cache.has(path)) return cache.get(path).exports;
  const compiled = { exports: {} }; cache.set(path, compiled);
  const source = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(source, { module: compiled, exports: compiled.exports, require: name => name.startsWith('@/') ? load(resolve(root, 'src', `${name.slice(2)}.ts`)) : require(name) }, { filename: path });
  return compiled.exports;
}
const { FEEDBACK_FORMS } = load(resolve(root, 'src/lib/content/feedback-forms.ts'));
const { validateFeedback, fieldVisible } = load(resolve(root, 'src/lib/validations/feedback.ts'));
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { db: { schema }, auth: { persistSession: false, autoRefreshToken: false } });
const anonymous = createClient(url, key, { db: { schema }, auth: { persistSession: false, autoRefreshToken: false } });
const { accounts } = JSON.parse(readFileSync(resolve(root, '.demo/127.0.0.1/accounts.json'), 'utf8'));
const ids = [];
const ok = result => { assert.ok(!result.error, result.error?.message); return result.data; };
const ip = () => `198.18.${Math.floor(Math.random() * 240)}.${Math.floor(Math.random() * 240)}`;
function fixture(form) {
  const values = {};
  for (const step of form.steps) for (const field of step.fields) {
    if (field.type === 'section' || !fieldVisible(field, values)) continue;
    values[field.name] = field.type === 'checkbox' ? 'on' : field.type === 'email' ? 'synthetic@example.invalid' : field.type === 'tel' ? '0000000000' : field.type === 'number' || field.type === 'scale' ? String(field.min ?? 1) : field.options ? field.options[0] : field.type === 'rating' ? 'Πολύ καλές' : 'Synthetic submission';
  }
  return values;
}
async function post(path, body, fingerprint = ip()) {
  return fetch(origin + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, 'x-forwarded-for': fingerprint }, body: JSON.stringify(body) });
}
async function captcha(purpose, fingerprint = ip()) {
  const response = await fetch(`${origin}/api/challenge?purpose=${purpose}`, { headers: { 'x-forwarded-for': fingerprint } });
  assert.equal(response.status, 200);
  const challenge = await response.json();
  const solution = await solveChallenge({ challenge, deriveKey });
  assert.ok(solution);
  return Buffer.from(JSON.stringify({ challenge, solution })).toString('base64');
}
async function actor(role) {
  const account = accounts.find(a => a.role === role);
  assert.ok(account);
  const jar = new Map();
  const client = createServerClient(url, key, { db: { schema }, cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: rows => rows.forEach(row => jar.set(row.name, row.value)) } });
  ok(await client.auth.signInWithPassword({ email: account.email, password: account.password }));
  return { client, cookie: () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ') };
}

try {
  for (const form of Object.values(FEEDBACK_FORMS)) {
    const answers = fixture(form);
    assert.ok(validateFeedback(form, answers).answers);
    const required = form.steps.flatMap(step => step.fields).find(field => field.required);
    assert.equal(validateFeedback(form, { ...answers, [required.name]: '' }).errorField, required.name);
    const id = randomUUID(); ids.push(id);
    const response = await post('/api/feedback', { submissionId: id, formId: form.id, answers, altcha: await captcha('feedback'), website: '' });
    assert.equal(response.status, 200, await response.clone().text());
    assert.equal((await response.json()).id, id);
    const stored = ok(await service.from('form_submissions').select('*').eq('id', id).single());
    assert.equal(stored.form_id, form.id);
    assert.equal(stored.status, 'new');
    assert.equal(stored.notification_status, 'pending');
    if (form.id.startsWith('questionnaire-')) assert.ok(stored.answers.every(a => !['email', 'phone', 'firstName', 'lastName'].includes(a.name)));
    console.log(`PASS saved ${form.id}`);
  }
  const form = FEEDBACK_FORMS.complaints;
  const answers = fixture(form);
  const variants = form.steps.flatMap(step => step.fields).filter(field => field.when);
  assert.equal(new Set(variants.map(field => field.name)).size, variants.length);
  for (const variant of variants) {
    const values = { ...answers, topic: variant.when.equals[0], [variant.name]: variant.options[0] };
    assert.ok(validateFeedback(form, values).answers);
    assert.ok(!validateFeedback(form, { ...values, [variant.name]: 'arbitrary' }).answers);
  }
  assert.ok(!validateFeedback(form, { ...answers, email: 'invalid' }).answers);
  const duplicateId = ids.at(-1);
  const duplicate = await post('/api/feedback', { submissionId: duplicateId, formId: form.id, answers, altcha: await captcha('feedback') });
  assert.equal(duplicate.status, 200);
  const replayProof = await captcha('feedback');
  assert.equal((await post('/api/feedback', { submissionId: duplicateId, formId: form.id, answers, altcha: replayProof })).status, 200);
  assert.equal((await post('/api/feedback', { submissionId: duplicateId, formId: form.id, answers, altcha: replayProof })).status, 400);
  assert.equal(ok(await service.from('form_submissions').select('id').eq('id', duplicateId)).length, 1);
  const overwrite = await post('/api/feedback', { submissionId: duplicateId, formId: form.id, answers: { ...answers, body: 'Different content' }, altcha: await captcha('feedback') });
  assert.ok(!overwrite.ok);
  const invalid = await post('/api/feedback', { submissionId: randomUUID(), formId: form.id, answers: { ...answers, email: 'invalid' }, altcha: 'x'.repeat(30) });
  assert.equal(invalid.status, 400);
  assert.equal((await post('/api/feedback', { submissionId: randomUUID(), formId: form.id, answers, altcha: await captcha('contact') })).status, 400);
  assert.equal((await post('/api/feedback', { submissionId: randomUUID(), formId: form.id, answers, altcha: 'x'.repeat(30), website: 'bot' })).status, 400);
  const crossOrigin = await fetch(origin + '/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://other.invalid' }, body: '{}' });
  assert.equal(crossOrigin.status, 403);
  const large = await post('/api/feedback', { data: 'x'.repeat(49000) });
  assert.equal(large.status, 413);
  console.log('PASS validation, conditional fields, idempotency, CAPTCHA purpose/replay, origin and body limits');

  const contactId = randomUUID(); ids.push(contactId);
  const contact = await post('/api/contact', { submissionId: contactId, firstName: 'Synthetic', lastName: 'Visitor', email: 'synthetic@example.invalid', phone: '0000000000', organization: 'Local QA', message: 'Synthetic contact message', purposes: ['info'], website: '', altcha: await captcha('contact') });
  assert.equal(contact.status, 200, await contact.clone().text());
  assert.equal(ok(await service.from('form_submissions').select('form_id').eq('id', contactId).single()).form_id, 'contact');
  console.log('PASS contact form saves without email configuration');

  const [admin, doctor, patient] = await Promise.all(['admin', 'doctor', 'patient'].map(actor));
  assert.equal(ok(await admin.client.from('form_submissions').select('id').in('id', ids)).length, ids.length);
  for (const caller of [anonymous, doctor.client, patient.client]) {
    const read = await caller.from('form_submissions').select('id').in('id', ids);
    assert.ok(read.error || read.data.length === 0);
    const update = await caller.from('form_submissions').update({ status: 'closed' }).eq('id', duplicateId).select('id');
    assert.ok(update.error || update.data.length === 0);
    assert.ok((await caller.rpc('claim_submission_notification', { p_id: duplicateId })).error);
  }
  assert.ok((await anonymous.from('form_submissions').insert({ id: randomUUID(), form_id: 'contact', answers: [], payload_hash: 'x'.repeat(64) })).error);
  assert.ok((await admin.client.from('form_submissions').update({ answers: [] }).eq('id', duplicateId)).error);
  ok(await admin.client.from('form_submissions').update({ status: 'in_progress' }).eq('id', duplicateId));
  assert.equal(ok(await service.from('form_submissions').select('status').eq('id', duplicateId).single()).status, 'in_progress');
  console.log('PASS admin-only RLS, protected answer content and service-only notification claims');

  const inbox = await fetch(origin + '/admin/submissions', { headers: { Cookie: admin.cookie() } });
  assert.equal(inbox.status, 200); assert.ok((await inbox.text()).includes('Υποβολές φορμών'));
  const detail = await fetch(origin + `/admin/submissions/${duplicateId}`, { headers: { Cookie: admin.cookie() } });
  assert.equal(detail.status, 200); assert.ok((await detail.text()).includes('Synthetic submission'));
  const manifest = JSON.parse(readFileSync(resolve(root, process.env.TEST_ACTION_MANIFEST || '.next/dev/server/server-reference-manifest.json'), 'utf8'));
  const actionId = Object.entries(manifest.node).find(([, value]) => value.exportedName === 'updateSubmissionStatus')?.[0];
  assert.ok(actionId);
  const { encodeReply } = require('next/dist/compiled/react-server-dom-webpack/client.node');
  const updateForm = new FormData(); updateForm.set('id', duplicateId); updateForm.set('status', 'closed');
  const updateResponse = await fetch(origin + `/admin/submissions/${duplicateId}`, { method: 'POST', headers: { 'Next-Action': actionId, Origin: origin, Cookie: admin.cookie() }, body: await encodeReply([null, updateForm]) });
  assert.equal(updateResponse.status, 200, await updateResponse.clone().text());
  assert.equal(ok(await service.from('form_submissions').select('status').eq('id', duplicateId).single()).status, 'closed');
  const denied = await fetch(origin + `/admin/submissions/${duplicateId}`, { redirect: 'manual' });
  assert.equal(denied.status, 307);
  for (const path of ['/portal/book', '/portal', '/register']) {
    const result = await fetch(origin + path, { redirect: 'manual' });
    assert.equal(result.status, 307); assert.ok(result.headers.get('location').startsWith('https://ekelynnk.opsyed.army.gr/'));
  }
  console.log('PASS authenticated inbox/detail and status server action, anonymous denial and official booking redirects');
} finally {
  if (ids.length) ok(await service.from('form_submissions').delete().in('id', ids));
}
