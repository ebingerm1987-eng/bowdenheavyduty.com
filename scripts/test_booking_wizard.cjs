// Browser-independent tests of the booking wizard with a mocked Web3Forms API.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/main.js', 'utf8');
const wizardCode = source.slice(source.indexOf('/* ── Booking Wizard'), source.indexOf('/* ── Fleet account'));

function setup(fetch, search = '') {
  function element() {
    return {
      listeners: {}, attrs: {}, style: {}, dataset: {}, hidden: false, disabled: false,
      classList: { add() {}, remove() {}, toggle() {} },
      addEventListener(event, callback) { this.listeners[event] = callback; },
      setAttribute(name, value) { this.attrs[name] = value; },
      removeAttribute(name) { delete this.attrs[name]; },
      focus() { this.focused = true; },
    };
  }
  function field(value, valid = true, required = true) {
    return Object.assign(element(), { value, valid, required, checkValidity() { return this.valid; } });
  }
  const radio = field('scheduled');
  const service = field('diesel-repair');
  service.options = [
    { value: 'emergency-roadside' },
    { value: 'truck-trailer-lockout' },
    { value: 'diesel-repair' },
    { value: 'other' },
  ];
  const date = field('2027-01-02');
  const location = field('Marianna');
  const name = field('Test');
  const phone = field('555-0100');
  const email = field('', true, false);
  const panels = [[radio, service], [date], [location, name, phone, email]].map((fields) => ({
    classList: { toggle() {} },
    querySelectorAll(selector) { return selector === '[required]' ? fields.filter(f => f.required) : fields; },
    querySelector() { return fields.find(f => f.attrs['aria-invalid'] === 'true'); }
  }));
  const back = element(), next = element(), submit = element(), status = element(), success = element(), form = element();
  const wizard = element();
  Object.assign(wizard, {
    querySelectorAll(selector) { return selector === '.wizard-panel' ? panels : []; },
    querySelector(selector) { return ({ '[data-wizard-back]': back, '[data-wizard-next]': next, '[data-wizard-submit]': submit, '.wizard-status': status, '#booking-form': form, '.wizard-success': success, '[name="service_type"]': service })[selector] || null; },
  });
  class MockFormData {
    constructor(received) { assert.equal(received, form); this.values = new Map([['name', name.value], ['phone', phone.value], ['location', location.value], ['service_type', service.value], ['issue_description', 'Test issue']]); }
    set(key, value) { this.values.set(key, value); }
    get(key) { return this.values.get(key); }
    entries() { return this.values.entries(); }
  }
  const context = { document: { getElementById: () => wizard }, window: { location: { search } }, URLSearchParams, fetch, FormData: MockFormData };
  vm.runInNewContext(`const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'; const WEB3FORMS_ACCESS_KEY = 'test-key';\n${wizardCode}`, context);
  return { radio, service, email, next, submit, status, success, wizard, form };
}
function advance(app) { app.next.listeners.click(); app.next.listeners.click(); }

test('contact page hosts the wizard and shared Web3Forms config; homepage links to it', () => {
  const contactHtml = fs.readFileSync('contact.html', 'utf8');
  assert.match(contactHtml, /id="booking-form"/);
  assert.match(contactHtml, /id="booking-wizard"/);
  for (const name of ['urgency', 'service_type', 'location', 'name', 'phone', 'email', 'issue_description']) {
    assert.match(contactHtml, new RegExp(`name="${name}"`));
  }
  assert.match(contactHtml, /<option value="truck-trailer-lockout">Truck &amp; Trailer Lockout Assistance<\/option>/);
  assert.match(source, /const WEB3FORMS_ENDPOINT = 'https:\/\/api\.web3forms\.com\/submit'/);
  assert.match(source, /const WEB3FORMS_ACCESS_KEY = '[0-9a-f-]+'/);

  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert.doesNotMatch(indexHtml, /id="booking-form"/);
  assert.doesNotMatch(indexHtml, /id="booking-wizard"/);
  assert.match(indexHtml, /href="\/contact\.html#service-form"/);
});

test('lockout page preselects only the requested service in the inquiry wizard', () => {
  const app = setup(async () => { throw new Error('request should not be sent'); }, '?service=truck-trailer-lockout');
  assert.equal(app.service.value, 'truck-trailer-lockout');
  assert.equal(app.wizard.dataset.step, '0');

  const unknown = setup(async () => { throw new Error('request should not be sent'); }, '?service=unrecognized');
  assert.equal(unknown.service.value, 'diesel-repair');
});

test('validates steps, submits all fields, and handles success', async () => {
  let calls = 0;
  const app = setup(async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(options.method, 'POST');
    assert.equal(options.body.get('access_key'), 'test-key');
    assert.equal(options.body.get('issue_description'), 'Test issue');
    assert.equal(options.body.get('location'), 'Marianna');
    return { ok: true, json: async () => ({ success: true }) };
  });
  app.radio.valid = false;
  app.next.listeners.click();
  assert.equal(app.wizard.dataset.step, '0');
  app.radio.valid = true;
  advance(app);
  app.email.value = 'invalid'; app.email.valid = false;
  await app.submit.listeners.click();
  assert.equal(calls, 0);
  assert.equal(app.email.focused, true);
  app.email.valid = true;
  await app.submit.listeners.click();
  assert.equal(calls, 1);
  assert.match(app.status.textContent, /sent successfully/);
  assert.equal(app.success.hidden, false);
  app.wizard.listeners.change();
  assert.equal(app.success.hidden, true);
  assert.equal(app.submit.disabled, false);
});

test('API failures, invalid responses, and network errors show dispatch fallback', async () => {
  for (const fetch of [
    async () => ({ ok: false, status: 403, json: async () => ({ success: false }) }),
    async () => ({ ok: true, json: async () => ({ success: false }) }),
    async () => ({ ok: true, json: async () => { throw new Error('bad json'); } }),
    async () => { throw new Error('network'); }
  ]) {
    const app = setup(fetch);
    advance(app);
    await app.submit.listeners.click();
    assert.match(app.status.textContent, /Call dispatch at \(850\) 740-8081/);
    assert.equal(app.success.hidden, true);
    assert.equal(app.submit.disabled, false);
  }
});

test('blocks duplicate submissions while a request is in flight', async () => {
  let calls = 0, resolve;
  const app = setup(() => { calls++; return new Promise(r => { resolve = r; }); });
  advance(app);
  const request = app.submit.listeners.click();
  await app.submit.listeners.click();
  assert.equal(calls, 1);
  assert.equal(app.submit.disabled, true);
  resolve({ ok: true, json: async () => ({ success: true }) });
  await request;
  assert.equal(app.submit.disabled, false);
  let prevented = false;
  app.form.listeners.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
});


test('does not expose provider responses or submitted data on errors', async () => {
  for (const result of [
    { success: false, message: 'Private diagnostic detail' },
    { success: false, body: { message: 'Private diagnostic detail', data: { phone: '555-0100' } } }
  ]) {
    const app = setup(async () => ({ ok: false, status: 400, json: async () => result }));
    advance(app);
    await app.submit.listeners.click();
    assert.match(app.status.textContent, /could not confirm/);
    assert.doesNotMatch(app.status.textContent, /Private diagnostic detail|555-0100/);
  }
});
