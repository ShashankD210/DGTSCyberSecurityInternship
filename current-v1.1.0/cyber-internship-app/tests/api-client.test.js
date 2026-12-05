const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../assets/api-client.js'), 'utf8');

function makeClient(fetchImpl) {
  const window = {};
  const context = {
    window, URL, TextEncoder, TextDecoder, AbortController, setTimeout, clearTimeout,
    fetch: fetchImpl
  };
  vm.runInNewContext(source, context);
  return window.CyberInternshipAPI;
}

test('API client starts disabled and does not persist credentials', async () => {
  const api = makeClient(async () => { throw new Error('unexpected fetch'); });
  assert.equal(api.isConfigured(), false);
  await assert.rejects(api.getProfile(), /not configured/);
  assert.equal(Object.hasOwn(api, 'accessToken'), false);
});

test('API client rejects non-HTTPS and non-origin base URLs', () => {
  const api = makeClient(async () => Response.json({}));
  const getter = async () => 'short-lived-token';
  assert.throws(() => api.configure({ baseUrl: 'http://example.test', getAccessToken: getter }), /HTTPS origin/);
  assert.throws(() => api.configure({ baseUrl: 'https://example.test/api', getAccessToken: getter }), /HTTPS origin/);
  assert.throws(() => api.configure({ baseUrl: 'https://user:pass@example.test', getAccessToken: getter }), /HTTPS origin/);
});

test('API requests use bearer token, omit cookies, disable cache and reject redirects', async () => {
  let observed;
  const api = makeClient(async (url, init) => {
    observed = { url, init };
    return Response.json({ profile: { id: 'user-id' } });
  });
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'ephemeral-token' });
  const result = await api.getProfile();
  assert.equal(result.profile.id, 'user-id');
  assert.equal(observed.url, 'https://api.example.test/v1/profile');
  assert.equal(observed.init.headers.authorization, 'Bearer ephemeral-token');
  assert.equal(observed.init.credentials, 'omit');
  assert.equal(observed.init.cache, 'no-store');
  assert.equal(observed.init.redirect, 'error');
});

test('API client rejects missing and oversized tokens before network access', async () => {
  let calls = 0;
  const api = makeClient(async () => { calls += 1; return Response.json({}); });
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => '' });
  await assert.rejects(api.getProfile(), /access token/);
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'x'.repeat(16385) });
  await assert.rejects(api.getProfile(), /access token/);
  assert.equal(calls, 0);
});

test('progress writes require the versioned envelope', async () => {
  const api = makeClient(async () => Response.json({ saved: true }));
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'token' });
  await assert.rejects(api.saveProgress({ user_id: 'attacker' }), /version 1/);
  const result = await api.saveProgress({ schema_version: 1, data: { completed: [] } });
  assert.equal(result.saved, true);
});

test('API errors expose only a stable error code and status', async () => {
  const api = makeClient(async () => Response.json({ error: 'unauthorized', detail: 'private provider detail' }, { status: 401 }));
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'token' });
  await assert.rejects(api.getProfile(), (error) => {
    assert.equal(error.status, 401);
    assert.equal(error.code, 'unauthorized');
    assert.equal(error.message.includes('private provider detail'), false);
    return true;
  });
});

test('disable removes the active auth integration', async () => {
  const api = makeClient(async () => Response.json({}));
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'token' });
  assert.equal(api.isConfigured(), true);
  api.disable();
  assert.equal(api.isConfigured(), false);
  await assert.rejects(api.getProfile(), /not configured/);
});


test('API client streams and rejects oversized response bodies', async () => {
  const api = makeClient(async () => new Response('x'.repeat(128 * 1024 + 1), {
    status: 200, headers: { 'content-type': 'application/json' }
  }));
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'token' });
  await assert.rejects(api.getProfile(), /exceeded the allowed size/);
});

test('API client rejects malformed JSON without exposing response contents', async () => {
  const api = makeClient(async () => new Response('provider-secret-detail', {
    status: 200, headers: { 'content-type': 'application/json' }
  }));
  api.configure({ baseUrl: 'https://api.example.test', getAccessToken: async () => 'token' });
  await assert.rejects(api.getProfile(), (error) => {
    assert.match(error.message, /invalid response/);
    assert.equal(error.message.includes('provider-secret-detail'), false);
    return true;
  });
});
