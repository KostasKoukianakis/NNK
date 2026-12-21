import assert from 'node:assert/strict';

const origin = process.env.TEST_SITE_URL || 'http://localhost:3100';
const target = new URL(origin);
if (!['localhost', '127.0.0.1', 'nnk-demo.vercel.app'].includes(target.hostname)) throw new Error('Use the local app or the NNK public demo.');

for (const path of ['/', '/login?mode=staff', '/admin/submissions', '/account/security', '/api/feedback', '/auth/confirm']) {
  const response = await fetch(origin + path, { redirect: 'manual' });
  assert.ok(response.status < 500, `${path}: HTTP ${response.status}`);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff', path);
  assert.equal(response.headers.get('x-frame-options'), 'DENY', path);
  assert.equal(response.headers.get('x-powered-by'), null, path);
  assert.match(response.headers.get('referrer-policy') || '', /^(strict-origin-when-cross-origin|no-referrer)$/, path);
  const csp = response.headers.get('content-security-policy') || '';
  for (const directive of ["base-uri 'self'", "object-src 'none'", "frame-ancestors 'none'", "form-action 'self'"]) assert.ok(csp.includes(directive), `${path}: ${directive}`);
  assert.ok((response.headers.get('permissions-policy') || '').includes('camera=()'), path);
  if (path !== '/') {
    // no-store alone also forbids caching; route handlers may override the generic header.
    const cache = response.headers.get('cache-control') || '';
    assert.match(cache, /no-store/, path);
    assert.doesNotMatch(cache, /\bpublic\b/, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow', path);
  }
  await response.body?.cancel();
  console.log(`PASS security headers ${path}`);
}

const access = await fetch(origin + '/access');
assert.equal(access.status, 200);
const html = await access.text();
assert.ok(!/<iframe\b[^>]*src=["'][^"']*maps\.google/i.test(html), 'Google map must not load before the visitor chooses it.');
assert.match(html, /Φόρτωση χάρτη Google|Load Google map/);
console.log('PASS the access page waits for a choice before loading the Google map');
