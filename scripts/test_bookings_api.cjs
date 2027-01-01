// Offline regression tests for the Cloudflare bookings API fallback.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('functions/api/bookings.js', 'utf8')
  .replace('export default async function handler', 'async function handler')
  + '\nglobalThis.__bookingsHandler = handler;';

class MockHeaders {
  constructor(init = {}) {
    this.values = new Map(Object.entries(init).map(([key, value]) => [key.toLowerCase(), String(value)]));
  }
  get(name) { return this.values.get(String(name).toLowerCase()) || ''; }
}

class MockRequest {
  constructor(url, init = {}) {
    this.url = url;
    this.method = init.method || 'GET';
    this.headers = new MockHeaders(init.headers);
    this.body = init.body || '';
  }
  async json() { return JSON.parse(this.body); }
}

class MockResponse {
  constructor(body, init = {}) {
    this.body = body;
    this.status = init.status == null ? 200 : init.status;
    this.headers = new MockHeaders(init.headers);
  }
  async json() { return JSON.parse(this.body); }
}

function loadHandler(fetch) {
  const context = { Request: MockRequest, Response: MockResponse, fetch, URLSearchParams, console };
  vm.runInNewContext(source, context);
  return context.__bookingsHandler;
}

const validBooking = {
  name: 'Test Driver',
  phone: '850-555-0100',
  service_type: 'diesel-repair',
  location: 'Youngstown, FL',
  issue_description: 'Test request',
};

async function invoke(fetch, body = validBooking, env = { WEB3FORMS_ACCESS_KEY: 'test-key' }, rawBody) {
  const handler = loadHandler(fetch);
  const request = new MockRequest('https://bowdenheavyduty.com/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://bowdenheavyduty.com' },
    body: rawBody === undefined ? JSON.stringify(body) : rawBody,
  });
  const response = await handler(request, { env });
  return { response, payload: await response.json() };
}

test('fallback confirms only an explicit Web3Forms success and forwards the booking', async () => {
  let submitted;
  const { response, payload } = await invoke(async (url, options) => {
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(options.headers.Accept, 'application/json');
    assert.equal(options.headers['Content-Type'], 'application/json');
    submitted = JSON.parse(options.body);
    return { ok: true, json: async () => ({ success: true }) };
  });
  assert.equal(response.status, 200);
  assert.equal(payload.ok, true);
  assert.equal(payload.fallback, true);
  assert.equal(submitted.access_key, 'test-key');
  assert.equal(submitted.name, validBooking.name);
  assert.equal(submitted.service_type, validBooking.service_type);
  assert.equal(submitted.location, validBooking.location);
  assert.equal('redirect' in submitted, false);
});

test('HTTP 200 rejection, malformed JSON, HTTP errors, and network errors are not confirmations', async () => {
  const fetches = [
    async () => ({ ok: true, json: async () => ({ success: false, message: 'provider rejected' }) }),
    async () => ({ ok: true, json: async () => { throw new Error('invalid JSON'); } }),
    async () => ({ ok: false, json: async () => ({ success: true }) }),
    async () => { throw new Error('offline'); },
  ];
  for (const fetch of fetches) {
    const { response, payload } = await invoke(fetch);
    assert.equal(response.status, 503);
    assert.equal(payload.ok, false);
    assert.equal(payload.fallback, true);
    assert.match(payload.message, /Web3Forms fallback/);
    assert.doesNotMatch(JSON.stringify(payload), /provider rejected|invalid JSON|offline/);
  }
});

test('malformed and non-object JSON bodies receive a safe 400 response', async () => {
  for (const rawBody of ['not json', 'null', '[]', '"text"']) {
    let calls = 0;
    const { response, payload } = await invoke(async () => { calls++; throw new Error('should not fetch'); }, validBooking, { WEB3FORMS_ACCESS_KEY: 'test-key' }, rawBody);
    assert.equal(calls, 0);
    assert.equal(response.status, 400);
    assert.equal(payload.ok, false);
  }
});

test('D1 failures return clean fallback results without exposing storage details', async () => {
  const db = { prepare() { return { async run() { throw new Error('Private D1 detail'); } }; } };
  const env = { DB: db, WEB3FORMS_ACCESS_KEY: 'test-key' };
  const succeeded = await invoke(async () => ({ ok: true, json: async () => ({ success: true }) }), validBooking, env);
  assert.equal(succeeded.response.status, 200);
  assert.equal(succeeded.payload.ok, true);
  assert.equal(succeeded.payload.fallback, true);
  assert.doesNotMatch(JSON.stringify(succeeded.payload), /Private D1|detail|error/);

  const failed = await invoke(async () => ({ ok: true, json: async () => ({ success: false }) }), validBooking, env);
  assert.equal(failed.response.status, 503);
  assert.equal(failed.payload.ok, false);
  assert.equal(failed.payload.error, 'Booking could not be confirmed.');
  assert.doesNotMatch(JSON.stringify(failed.payload), /Private D1|detail/);
});

test('missing fallback credentials fail closed without calling the provider', async () => {
  let calls = 0;
  const { response, payload } = await invoke(async () => { calls++; throw new Error('should not fetch'); }, validBooking, {});
  assert.equal(calls, 0);
  assert.equal(response.status, 503);
  assert.equal(payload.ok, false);
  assert.equal(payload.fallback, false);
});

test('invalid public bookings are rejected before fallback submission', async () => {
  let calls = 0;
  const { response, payload } = await invoke(async () => { calls++; throw new Error('should not fetch'); }, { ...validBooking, phone: '  ' });
  assert.equal(calls, 0);
  assert.equal(response.status, 400);
  assert.equal(payload.ok, false);
});
