import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const id = '550e8400-e29b-41d4-a716-446655440000';
const answers = [{ name: 'body', label: 'Message', value: 'Private synthetic answer' }];
function fixture({ enabled = false, delivered = true, storageFailure = false } = {}) {
  const rows = new Map(), emails = [];
  const client = {
    from: () => ({
      upsert(row) { return { select: async () => {
        if (storageFailure) return { error: { message: 'unavailable' } };
        if (rows.has(row.id)) return { data: [] };
        rows.set(row.id, { ...row, notification_status: 'pending' });
        return { data: [{ id: row.id }] };
      } }; },
      select() { return { eq: (_, key) => ({ single: async () => ({ data: rows.get(key) }) }) }; },
      update(patch) { return { eq: (_, key) => ({ eq: async (_, status) => {
        const row = rows.get(key);
        if (row.notification_status === status) Object.assign(row, patch);
        return { error: null };
      } }) }; },
    }),
    async rpc(_, { p_id: key }) {
      const row = rows.get(key);
      if (!['pending', 'failed'].includes(row.notification_status)) return { data: false };
      row.notification_status = 'sending';
      return { data: true };
    },
  };
  const compiled = { exports: {} };
  const source = ts.transpileModule(readFileSync(new URL('../src/lib/submissions.ts', import.meta.url), 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(source, {
    module: compiled, exports: compiled.exports,
    require: name => name === 'server-only' ? {} : name === '@/lib/auth/privileged' ? { createPrivilegedClient: () => client, getSiteOrigin: () => 'https://hospital.example' } : name === '@/lib/constants' ? { HOSPITAL: { email: 'secretariat@example.invalid' } } : require(name),
    process: { env: enabled ? { NNK_FORM_EMAIL_NOTIFICATIONS: 'true', RESEND_API_KEY: 'test-key', CONTACT_EMAIL_FROM: 'NNK <sender@example.invalid>' } : {} },
    AbortSignal,
    fetch: async (url, options) => { emails.push({ url, options, body: JSON.parse(options.body) }); return delivered ? Response.json({ id: 'accepted' }) : Response.json({ error: 'unavailable' }, { status: 502 }); },
  });
  return { save: compiled.exports.saveSubmission, rows, emails };
}

test('saves to the inbox with email disabled and no sender configured', async () => {
  const f = fixture();
  assert.equal(await f.save(id, 'contact', answers), id);
  assert.equal(f.rows.get(id).notification_status, 'pending');
  assert.equal(f.emails.length, 0);
});
test('retries preserve one submission and reject changed content under the same id', async () => {
  const f = fixture();
  await f.save(id, 'contact', answers);
  await f.save(id, 'contact', answers);
  assert.equal(f.rows.size, 1);
  await assert.rejects(() => f.save(id, 'contact', [{ ...answers[0], value: 'Changed answer' }]), /submission_conflict/);
  assert.equal(f.rows.get(id).answers[0].value, answers[0].value);
});
test('enabled notifications contain an authenticated inbox link and no submitted answers', async () => {
  const f = fixture({ enabled: true });
  await f.save(id, 'contact', answers);
  const email = f.emails[0];
  assert.equal(email.url, 'https://api.resend.com/emails');
  assert.deepEqual(email.body.to, ['secretariat@example.invalid']);
  assert.ok(email.body.text.includes(`https://hospital.example/admin/submissions/${id}`));
  assert.ok(!JSON.stringify(email.body).includes(answers[0].value));
  assert.equal(email.options.headers['Idempotency-Key'], `submission-${id}`);
  assert.equal(f.rows.get(id).notification_status, 'sent');
  await f.save(id, 'contact', answers);
  assert.equal(f.emails.length, 1);
});
test('provider failure keeps a successful inbox receipt and records a failed notification', async () => {
  const f = fixture({ enabled: true, delivered: false });
  assert.equal(await f.save(id, 'contact', answers), id);
  assert.equal(f.rows.get(id).notification_status, 'failed');
  assert.equal(f.rows.size, 1);
});
test('storage failure does not acknowledge receipt or send an email', async () => {
  const f = fixture({ enabled: true, storageFailure: true });
  await assert.rejects(() => f.save(id, 'contact', answers), /storage_unavailable/);
  assert.equal(f.emails.length, 0);
});
