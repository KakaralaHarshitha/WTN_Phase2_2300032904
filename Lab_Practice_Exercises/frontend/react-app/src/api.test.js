import test from 'node:test';
import assert from 'node:assert/strict';
import { api, authenticate, clearAccessToken, normalizeApiBaseUrl, normalizeStudents, saveAccessToken } from './api.js';

test('normalizes a configured API base URL', () => {
  assert.equal(normalizeApiBaseUrl(' http://localhost:8081/api/// '), 'http://localhost:8081/api');
});

test('accepts Spring pages and Node arrays as student collections', () => {
  const students = [{ id: 1, name: 'Ari' }];
  assert.deepEqual(normalizeStudents(students), students);
  assert.deepEqual(normalizeStudents({ content: students, totalElements: 1 }), students);
});

test('rejects malformed student responses instead of displaying an empty list', () => {
  assert.throws(() => normalizeStudents({}), /unexpected students response/);
});

test('authenticates against the capstone endpoint without attaching an old token', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) => {
    assert.equal(url, 'http://localhost:8080/api/auth/login');
    assert.equal(options.headers.Authorization, undefined);
    assert.deepEqual(JSON.parse(options.body), { username: 'admin', password: 'secret' });
    return new Response(JSON.stringify({ accessToken: 'issued-token', role: 'ADMIN' }), { status: 200 });
  };
  try {
    saveAccessToken('stale-token');
    const response = await authenticate('admin', 'secret');
    assert.equal(response.accessToken, 'issued-token');
  } finally {
    clearAccessToken();
    globalThis.fetch = originalFetch;
  }
});

test('sends the stored JWT with data API requests', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer test-token');
    return new Response('[]', { status: 200 });
  };
  try {
    saveAccessToken('test-token');
    assert.deepEqual(await api('/students'), []);
  } finally {
    clearAccessToken();
    globalThis.fetch = originalFetch;
  }
});
