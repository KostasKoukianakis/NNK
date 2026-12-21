import assert from 'node:assert/strict';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';

const origin = process.env.TEST_SITE_URL || 'http://localhost:3100';
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const schema = process.env.NEXT_PUBLIC_SUPABASE_DB_SCHEMA;
if (process.env.NNK_DEMO_MODE !== 'true' || schema !== 'nnk_demo') throw new Error('Fictional demo only.');
if (process.env.RESEND_API_KEY) throw new Error('Run access tests with email delivery disabled.');
const require = createRequire(import.meta.url);
const { encodeReply } = require('next/dist/compiled/react-server-dom-webpack/client.node');
const manifest = JSON.parse(readFileSync(new URL('../.next/server/server-reference-manifest.json', import.meta.url), 'utf8'));
const remoteActions = new Map();
const fetchedChunks = new Set();
async function findAction(name, path, actor) {
  if (['localhost', '127.0.0.1'].includes(new URL(origin).hostname)) return Object.entries(manifest.node).find(([, value]) => value.exportedName === name)?.[0];
  if (remoteActions.has(name)) return remoteActions.get(name);
  const pagePath = ['approveAccess', 'requestAccess', 'resendActivation', 'rejectAccess'].includes(name) ? '/register' : path;
  const html = await (await fetch(origin + pagePath, { headers: { Cookie: actor.cookie() } })).text();
  for (const match of html.matchAll(/(?:\/_next\/)?static\/chunks\/[^"\\<> ]+\.js/g)) {
    const chunk = new URL(match[0].startsWith('/') ? match[0] : `/_next/${match[0]}`, origin);
    if (chunk.origin !== origin || !chunk.pathname.startsWith('/_next/static/') || fetchedChunks.has(chunk.href)) continue;
    fetchedChunks.add(chunk.href);
    const source = await (await fetch(chunk)).text();
    for (const ref of source.matchAll(/createServerReference\)\("([a-f0-9]{40,64})",[^)]*?,"(\w+)"\)/g)) remoteActions.set(ref[2], ref[1]);
  }
  return remoteActions.get(name);
}
const { accounts } = JSON.parse(readFileSync(new URL(`../.demo/${new URL(url).hostname}/accounts.json`, import.meta.url), 'utf8'));
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY, { db: { schema }, auth: { persistSession: false, autoRefreshToken: false } });
const ok = r => { assert.ok(!r.error, r.error?.message); return r.data; };
const id = randomUUID();
const testIp = `198.18.${parseInt(id.slice(0, 2), 16)}.${parseInt(id.slice(2, 4), 16)}`;
const email = `test.${id}@example.invalid`;
const ids = [];
let newUser;
let recoveryUser;
function session() {
  const jar = new Map();
  const client = createServerClient(url, key, { db: { schema }, cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: cookies => cookies.forEach(c => jar.set(c.name, c.value)) } });
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  const save = response => response.headers.getSetCookie().forEach(c => { const pair = c.split(';')[0]; const pos = pair.indexOf('='); jar.set(pair.slice(0, pos), pair.slice(pos + 1)); });
  return { client, cookie, save };
}
async function action(name, path, fields, actor = session()) {
  const actionId = await findAction(name, path, actor);
  assert.ok(actionId, `Action reference unavailable: ${name}`);
  const form = new FormData();
  Object.entries(fields).forEach(([k, v]) => form.set(k, v));
  const response = await fetch(origin + path, { method: 'POST', headers: { 'Next-Action': actionId, Origin: origin, Cookie: actor.cookie(), 'x-forwarded-for': testIp }, body: await encodeReply([null, form]), redirect: 'manual' });
  actor.save(response);
  const text = await response.text();
  const line = text.split('\n').find(row => row.startsWith('1:'));
  let feedback;
  try { feedback = JSON.parse(line?.slice(2) || 'null'); } catch { /* Redirects use an RSC error record. */ }
  return { response, feedback, text };
}
async function captcha(purpose) {
  const response = await fetch(`${origin}/api/challenge?purpose=${purpose}`, { headers: { 'x-forwarded-for': testIp } });
  assert.equal(response.status, 200, 'Challenge service unavailable');
  const challenge = await response.json();
  const solution = await solveChallenge({ challenge, deriveKey });
  assert.ok(solution, 'Proof of work did not finish');
  return Buffer.from(JSON.stringify({ challenge, solution })).toString('base64');
}
const staff = session(), patient = session(), doctor = session();
for (const [actor, role] of [[staff, 'secretariat'], [patient, 'patient'], [doctor, 'doctor']]) {
  const a = accounts.find(a => a.key === role);
  ok(await actor.client.auth.signInWithPassword({ email: a.email, password: a.password }));
}
try {
  for (const actor of [session(), patient, doctor]) {
    const result = await actor.client.from('access_requests').select('id');
    assert.ok(result.error || !result.data.length, 'Private access requests exposed');
    assert.ok((await actor.client.rpc('consume_form_attempt', { p_bucket: 'test', p_fingerprint: '0'.repeat(64), p_limit: 200, p_seconds: 60 })).error, 'Public caller altered rate limit');
    assert.ok((await actor.client.rpc('finalize_patient_access', { p_request: id })).error, 'Public caller finalized access');
    assert.ok((await actor.client.from('captcha_redemptions').select('*')).error, 'CAPTCHA redemption table exposed');
  }
  const fingerprint = createHash('sha256').update(id).digest('hex');
  const race = await Promise.all(Array.from({ length: 10 }, () => service.rpc('consume_form_attempt', { p_bucket: 'integration-test', p_fingerprint: fingerprint, p_limit: 3, p_seconds: 60 })));
  assert.equal(race.filter(r => ok(r) === true).length, 3, 'Rate limit race');
  const tokenHash = createHash('sha256').update('token' + id).digest('hex');
  const redemptions = await Promise.all(Array.from({ length: 6 }, () => service.rpc('redeem_captcha', { p_hash: tokenHash, p_expires: new Date(Date.now() + 60_000).toISOString() })));
  assert.equal(redemptions.filter(r => ok(r) === true).length, 1, 'Replay redemption race');
  const form = { full_name: 'Εικονικός Έλεγχος Πρόσβασης', email, phone: '0000000000', consent: 'on' };
  let proof;
  if (process.env.TEST_SKIP_ACCESS_SUBMIT === 'true') {
    ok(await service.from('access_requests').insert({ full_name: form.full_name, email, phone: form.phone }));
    console.log('Public access submission skipped; using a fixture after a prior verified run reached its hourly limit.');
  } else {
    assert.ok((await action('requestAccess', '/register', form)).feedback?.error, 'Missing CAPTCHA accepted');
    proof = await captcha('access');
    assert.ok((await action('requestAccess', '/register', { ...form, altcha: proof })).feedback?.success, 'Public request did not persist');
  }
  const request = ok(await service.from('access_requests').select('*').eq('email', email).single());
  ids.push(request.id);
  assert.ok(ok(await staff.client.from('access_requests').select('id').eq('id', request.id)).length === 1, 'Staff queue unavailable');
  if (proof) assert.ok((await action('requestAccess', '/register', { ...form, altcha: proof })).feedback?.error, 'Replayed CAPTCHA accepted');
  const unauthorized = await action('approveAccess', '/admin/users', { request_id: request.id, verified: 'on' }, patient);
  assert.ok(!unauthorized.feedback?.activationUrl, 'Patient issued account');
  assert.equal(ok(await service.from('access_requests').select('status').eq('id', request.id).single()).status, 'pending');
  assert.ok((await action('approveAccess', '/admin/users', { request_id: request.id }, staff)).feedback?.error, 'Verification acknowledgement missing');
  const approved = await action('approveAccess', '/admin/users', { request_id: request.id, verified: 'on' }, staff);
  assert.ok(approved.feedback?.activationUrl, approved.feedback?.error || 'Demo activation link missing');
  newUser = ok(await service.from('access_requests').select('user_id,status,email_sent_at').eq('id', request.id).single()).user_id;
  assert.ok(newUser, 'No issued patient');
  assert.equal(ok(await service.from('profiles').select('phone').eq('id', newUser).single()).phone, form.phone);
  const identity = ok(await service.auth.admin.getUserById(newUser)).user;
  assert.ok(identity.app_metadata.nnk_password_setup_required, 'New account not gated');
  const newcomer = session();
  const confirmation = await fetch(approved.feedback.activationUrl, { redirect: 'manual' });
  newcomer.save(confirmation);
  assert.ok(confirmation.headers.get('location')?.endsWith('/account/setup'), 'Activation destination incorrect');
  const replay = await fetch(approved.feedback.activationUrl, { redirect: 'manual' });
  assert.ok(replay.headers.get('location')?.includes('activation=expired'), 'Activation token reused');
  const gated = await fetch(origin + '/portal/book', { headers: { Cookie: newcomer.cookie() }, redirect: 'manual' });
  assert.ok(gated.headers.get('location')?.endsWith('/account/setup'), 'Password setup bypass');
  const password = randomBytes(24).toString('base64url');
  const setup = await action('setInitialPassword', '/account/setup', { password, confirm: password }, newcomer);
  assert.ok(setup.response.headers.get('x-action-redirect')?.includes('/portal/book'), 'Password setup failed');
  const active = ok(await service.from('access_requests').select('activated_at').eq('id', request.id).single());
  assert.ok(active.activated_at, 'Activation not recorded');
  assert.ok(!ok(await service.auth.admin.getUserById(newUser)).user.app_metadata.nnk_password_setup_required, 'Setup flag not cleared');
  assert.ok((await action('resendActivation', '/admin/users', { request_id: request.id }, staff)).feedback?.error, 'Active identity was reissued');
  const signIn = createClient(url, key, { auth: { persistSession: false } });
  ok(await signIn.auth.signInWithPassword({ email, password }));
  await signIn.auth.signOut();
  const bookedPage = await fetch(origin + '/portal/book', { headers: { Cookie: newcomer.cookie() } });
  assert.equal(bookedPage.status, 200, 'Activated patient cannot book');
  const original = accounts.find(a => a.key === 'patient');
  const released = ok(await patient.client.from('test_results').select('id,storage_path')).find(row => row.storage_path.endsWith('demo-released.pdf'));
  assert.ok(released, 'Missing released PDF');
  const download = await fetch(`${origin}/api/results/${released.id}`, { headers: { Cookie: patient.cookie() }, redirect: 'manual' });
  assert.equal(download.status, 303, 'PDF endpoint did not authorize patient');
  const pdf = await fetch(download.headers.get('location'));
  assert.equal(pdf.status, 200, 'Signed PDF download failed');
  assert.ok((await pdf.text()).startsWith('%PDF-'), 'Download was not a PDF');
  const collision = await action('approveAccess', '/admin/users', { full_name: 'Έλεγχος σύγκρουσης', email: original.email, phone: '0000000000', verified: 'on' }, staff);
  assert.ok(collision.feedback?.error, 'Existing identity was overwritten');
  const collisions = ok(await service.from('access_requests').select('id').eq('email', original.email).eq('full_name', 'Έλεγχος σύγκρουσης'));
  ids.push(...collisions.map(r => r.id));
  const interrupted = ok(await service.from('access_requests').insert({ full_name: 'Δοκιμή ανάκτησης', email: `recover.${id}@example.invalid`, phone: '0000000000' }).select('id,email').single());
  ids.push(interrupted.id);
  const staffId = accounts.find(a => a.key === 'secretariat').id;
  const claims = await Promise.all(Array.from({ length: 3 }, () => service.rpc('claim_patient_access', { p_request: interrupted.id, p_reviewer: staffId })));
  assert.equal(claims.filter(r => ok(r).length === 1).length, 1, 'Concurrent access claim');
  recoveryUser = ok(await service.auth.admin.createUser({ email: interrupted.email, password: randomBytes(32).toString('hex'), email_confirm: true, app_metadata: { nnk_app: 'nnk_demo', role: 'patient', nnk_password_setup_required: true, nnk_access_request_id: interrupted.id } })).user.id;
  ok(await service.from('access_requests').update({ reviewed_at: new Date(Date.now() - 180_000).toISOString() }).eq('id', interrupted.id));
  const recovered = await action('approveAccess', '/admin/users', { request_id: interrupted.id, verified: 'on' }, staff);
  assert.ok(recovered.feedback?.activationUrl, 'Interrupted Auth issuance did not recover');
  assert.equal(ok(await service.from('access_requests').select('user_id').eq('id', interrupted.id).single()).user_id, recoveryUser, 'Recovery created a duplicate identity');
  const contact = { submissionId: randomUUID(), firstName: 'Test', lastName: 'Demo', email, phone: '0000000000', organization: 'Demo', message: 'Fictional integration test.', purposes: ['appointments'] };
  const post = async altcha => fetch(origin + '/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: origin, 'x-forwarded-for': testIp }, body: JSON.stringify({ ...contact, altcha }) });
  const wrongPurpose = await post(await captcha('login'));
  assert.equal(wrongPurpose.status, 400, 'Wrong CAPTCHA purpose accepted');
  const tampered = JSON.parse(Buffer.from(await captcha('contact'), 'base64').toString());
  tampered.challenge.parameters.expiresAt += 60;
  assert.equal((await post(Buffer.from(JSON.stringify(tampered)).toString('base64'))).status, 400, 'Tampered challenge accepted');
  const validContact = await post(await captcha('contact'));
  assert.equal(validContact.status, 503, 'Unconfigured email claimed delivery');
  assert.equal((await validContact.json()).error, 'not_configured', 'Valid CAPTCHA failed verification');
  const loginProof = await captcha('login');
  const login = await action('login', '/login', { email: original.email, password: original.password, next: '/portal/book?department=orthopediki', altcha: loginProof });
  assert.ok(login.response.headers.get('x-action-redirect')?.includes('/portal/book?department=orthopediki'), 'Login destination lost');
  console.log('PASS: private queue/RPCs, atomic limits/replay, real CAPTCHA validation, request/approval, existing-account protection, one-use activation, password setup and booking, login destination, honest pending email.');
} finally {
  if (!newUser) {
    const candidates = ok(await service.auth.admin.listUsers({ perPage: 1000 })).users;
    newUser = candidates.find(user => user.email === email && user.app_metadata.nnk_app === 'nnk_demo')?.id;
  }
  if (ids.length) ok(await service.from('access_requests').delete().in('id', ids));
  if (newUser) ok(await service.auth.admin.deleteUser(newUser));
  if (recoveryUser) ok(await service.auth.admin.deleteUser(recoveryUser));
  ok(await service.from('form_rate_limits').delete().eq('bucket', 'integration-test'));
  ok(await service.from('captcha_redemptions').delete().eq('token_hash', createHash('sha256').update('token' + id).digest('hex')));
}
