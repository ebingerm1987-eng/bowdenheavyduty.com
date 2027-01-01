// Browser-independent tests of the booking wizard with a mocked Web3Forms API.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('assets/main.js', 'utf8');
const wizardCode = fs.readFileSync('assets/booking.js', 'utf8');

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
    { value: 'electrical-repair' },
    { value: 'egr-repair' },
    { value: 'axle-repair' },
    { value: 'brake-repair' },
    { value: 'hydraulics-repair' },
    { value: 'tire-repair' },
    { value: 'bus-repair' },
    { value: 'oil-change' },
    { value: 'trailer-repair' },
    { value: 'heavy-equipment-repair' },
    { value: 'other' },
  ];
  const date = field('2027-01-02');
  const location = field('Youngstown');
  const name = field('Test');
  const phone = field('555-0100');
  const email = field('', true, false);
  const dotUnit = field('DOT 1234567 / Unit 42', true, false);
  const loadStatus = field('Loaded', true, false);
  const rollStatus = field('No', true, false);
  const airPressure = field('Low', true, false);
  const headings = [element(), element(), element()];
  const dots = [element(), element(), element()];
  const panels = [[radio, service], [date, dotUnit, loadStatus, rollStatus, airPressure], [location, name, phone, email]].map((fields, index) => ({
    classList: { toggle() {} },
    querySelectorAll(selector) { return selector === '[required]' ? fields.filter(f => f.required) : fields; },
    querySelector(selector) { return selector === 'h3' ? headings[index] : fields.find(f => f.attrs['aria-invalid'] === 'true'); }
  }));
  const back = element(), next = element(), submit = element(), status = element(), success = element(), form = element();
  const wizard = element();
  Object.assign(wizard, {
    querySelectorAll(selector) { return selector === '.wizard-panel' ? panels : selector === '.wizard-step-dot' ? dots : []; },
    querySelector(selector) { return ({ '[data-wizard-back]': back, '[data-wizard-next]': next, '[data-wizard-submit]': submit, '.wizard-status': status, '#booking-form': form, '.wizard-success': success, '[name="service_type"]': service })[selector] || null; },
  });
  class MockFormData {
    constructor(received) { assert.equal(received, form); this.values = new Map([['name', name.value], ['phone', phone.value], ['location', location.value], ['service_type', service.value], ['issue_description', 'Test issue'], ['dot_unit_number', dotUnit.value], ['load_status', loadStatus.value], ['roll_status', rollStatus.value], ['air_pressure_status', airPressure.value]]); }
    set(key, value) { this.values.set(key, value); }
    get(key) { return this.values.get(key); }
    entries() { return this.values.entries(); }
  }
  const context = { document: { getElementById: () => wizard }, window: { location: { search } }, URLSearchParams, fetch, FormData: MockFormData };
  vm.runInNewContext(`const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'; const WEB3FORMS_ACCESS_KEY = 'test-key';\n${wizardCode}`, context);
  return { radio, service, email, back, next, submit, status, success, wizard, form, headings, dots };
}
function advance(app) { app.next.listeners.click(); app.next.listeners.click(); }

test('contact page hosts the wizard and shared Web3Forms config; homepage links to it', () => {
  const contactHtml = fs.readFileSync('contact.html', 'utf8');
  assert.match(contactHtml, /id="booking-form"/);
  assert.match(contactHtml, /id="booking-wizard" data-step="0" hidden/);
  assert.match(wizardCode, /wizard\.hidden = false/);
  for (const name of ['urgency', 'service_type', 'location', 'name', 'phone', 'email', 'issue_description', 'dot_unit_number', 'load_status', 'roll_status', 'air_pressure_status']) {
    assert.match(contactHtml, new RegExp(`name="${name}"`));
  }
  assert.match(contactHtml, /<option value="truck-trailer-lockout">Truck &amp; Trailer Lockout Assistance<\/option>/);
  for (const value of ['electrical-repair', 'egr-repair', 'axle-repair', 'brake-repair', 'hydraulics-repair', 'tire-repair', 'bus-repair', 'oil-change', 'trailer-repair', 'heavy-equipment-repair']) {
    assert.ok(contactHtml.includes(`<option value="${value}">`), `missing service option: ${value}`);
  }
  const serviceMap = wizardCode.match(/const SERVICES = \{([\s\S]*?)\};/);
  assert.ok(serviceMap, 'booking service map must exist');
  const serviceSelect = contactHtml.match(/<select id="w_service"[\s\S]*?<\/select>/);
  assert.ok(serviceSelect, 'service select must exist');
  for (const match of serviceSelect[0].matchAll(/<option value="([^"]+)"/g)) {
    if (match[1]) assert.ok(serviceMap[1].includes(`'${match[1]}':`), `missing service label: ${match[1]}`);
  }
  for (const match of serviceMap[1].matchAll(/^\s*'([^']+)':/gm)) {
    assert.ok(serviceSelect[0].includes(`<option value="${match[1]}">`), `missing service option: ${match[1]}`);
  }
  assert.match(source, /const WEB3FORMS_ENDPOINT = 'https:\/\/api\.web3forms\.com\/submit'/);
  assert.match(source, /const WEB3FORMS_ACCESS_KEY = '[0-9a-f-]+'/);

  const indexHtml = fs.readFileSync('index.html', 'utf8');
  assert.doesNotMatch(indexHtml, /id="booking-form"/);
  assert.doesNotMatch(indexHtml, /id="booking-wizard"/);
  assert.match(indexHtml, /href="\/contact#service-form"/);
});

test('reveals the wizard only after its enhancement initializes', () => {
  const app = setup(async () => { throw new Error('request should not be sent'); });
  assert.equal(app.wizard.hidden, false);
  assert.match(fs.readFileSync('contact.html', 'utf8'), /id="booking-wizard" data-step="0" hidden/);
});

test('lockout page preselects only the requested service in the inquiry wizard', () => {
  const app = setup(async () => { throw new Error('request should not be sent'); }, '?service=truck-trailer-lockout');
  assert.equal(app.service.value, 'truck-trailer-lockout');
  assert.equal(app.wizard.dataset.step, '0');

  const unknown = setup(async () => { throw new Error('request should not be sent'); }, '?service=unrecognized');
  assert.equal(unknown.service.value, 'diesel-repair');
});

test('priority article and landing-page requests preselect their matching service', () => {
  const pages = {
    'articles/mobile-tire-repair-semi-trucks.html': { service: 'tire-repair', previous: 'diesel-repair' },
    'repairs/tire-repair.html': { service: 'tire-repair', previous: 'diesel-repair' },
    'articles/mobile-bus-repair-near-me.html': { service: 'bus-repair', previous: 'diesel-repair' },
    'services/bus-repair.html': { service: 'bus-repair', previous: 'diesel-repair' },
    'repairs/diagnostics-electrical-repair.html': { service: 'electrical-repair', previous: 'diesel-repair' },
    'repairs/egr-repair.html': { service: 'egr-repair', previous: 'diesel-repair' },
    'repairs/axle-repair.html': { service: 'axle-repair', previous: 'diesel-repair' },
    'repairs/hydraulics-repair.html': { service: 'hydraulics-repair', previous: 'diesel-repair' },
    'repairs/oil-fluid.html': { service: 'oil-change', previous: 'fleet-maintenance' },
    'repairs/express-lube.html': { service: 'oil-change', previous: 'fleet-maintenance' },
    'services/trailer-repair.html': { service: 'trailer-repair' },
    'services/heavy-equipment-repair.html': { service: 'heavy-equipment-repair' },
    'articles/trailer-down-on-i-10.html': { service: 'trailer-repair' },
    'articles/skid-steer-down-at-the-jobsite.html': { service: 'heavy-equipment-repair' },
    // The repairs hub retains its general diesel request alongside the brake-specific action.
    'repairs.html': { service: 'brake-repair' },
  };
  for (const [filename, { service, previous }] of Object.entries(pages)) {
    const app = setup(async () => { throw new Error('request should not be sent'); }, `?service=${service}`);
    assert.equal(app.service.value, service);
    const html = fs.readFileSync(filename, 'utf8');
    assert.ok(html.includes(`/contact?service=${service}#service-form`), filename);
    if (previous) assert.ok(!html.includes(`/contact?service=${previous}#service-form`), filename);
  }
  assert.ok(fs.readFileSync('repairs.html', 'utf8').includes('/contact?service=diesel-repair#service-form'));
});

test('validates steps, submits all fields, and handles success', async () => {
  let calls = 0;
  const app = setup(async (url, options) => {
    calls++;
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(options.method, 'POST');
    assert.equal(options.body.get('access_key'), 'test-key');
    assert.equal(options.body.get('issue_description'), 'Test issue');
    assert.equal(options.body.get('location'), 'Youngstown');
    assert.equal(options.body.get('dot_unit_number'), 'DOT 1234567 / Unit 42');
    assert.equal(options.body.get('load_status'), 'Loaded');
    assert.equal(options.body.get('roll_status'), 'No');
    assert.equal(options.body.get('air_pressure_status'), 'Low');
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

test('step changes announce progress and move focus; invalid fields receive focus', () => {
  const app = setup(async () => { throw new Error('request should not be sent'); });
  assert.equal(app.dots[0].attrs['aria-current'], 'step');
  app.radio.valid = false;
  app.next.listeners.click();
  assert.equal(app.radio.focused, true);
  assert.equal(app.wizard.dataset.step, '0');
  app.radio.valid = true;
  app.next.listeners.click();
  assert.equal(app.headings[1].focused, true);
  assert.equal(app.dots[0].attrs['aria-current'], undefined);
  assert.equal(app.dots[1].attrs['aria-current'], 'step');
  app.back.listeners.click();
  assert.equal(app.headings[0].focused, true);
  assert.equal(app.dots[0].attrs['aria-current'], 'step');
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

test('blocks duplicate submissions in flight and after success until the request is edited', async () => {
  let calls = 0, resolve;
  const app = setup(() => { calls++; return new Promise(r => { resolve = r; }); });
  advance(app);
  const request = app.submit.listeners.click();
  await app.submit.listeners.click();
  assert.equal(calls, 1);
  assert.equal(app.submit.disabled, true);
  resolve({ ok: true, json: async () => ({ success: true }) });
  await request;
  assert.equal(app.submit.disabled, true);
  await app.submit.listeners.click();
  assert.equal(calls, 1);
  app.wizard.listeners.change();
  assert.equal(app.submit.disabled, false);
  assert.equal(app.success.hidden, true);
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

test('contact provides call, prefilled SMS, and prefilled email fallbacks', () => {
  const contactHtml = fs.readFileSync('contact.html', 'utf8');
  assert.match(contactHtml, /class="breakdown-fallback"/);
  assert.match(contactHtml, /href="tel:\+18507408081"/);
  assert.match(contactHtml, /href="sms:\+18507408081\?body=/);
  assert.match(contactHtml, /href="mailto:bowdenheavyduty@outlook\.com\?subject=/);
  assert.match(contactHtml, /&amp;body=/);
  assert.match(contactHtml, /The online service request requires JavaScript/);

  const withoutNoscript = contactHtml.replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
  assert.match(withoutNoscript, /href="tel:\+18507408081"/);
  assert.match(withoutNoscript, /href="sms:\+18507408081\?body=/);
  assert.match(withoutNoscript, /href="mailto:bowdenheavyduty@outlook\.com\?subject=/);
});

test('heavy-duty Step 2 fields are optional and use dispatch-friendly names', () => {
  const contactHtml = fs.readFileSync('contact.html', 'utf8');
  for (const name of ['dot_unit_number', 'load_status', 'roll_status', 'air_pressure_status']) {
    const control = contactHtml.match(new RegExp(`<(?:input|select|textarea)\\b[^>]*\\bname="${name}"[^>]*>`, 'i'));
    assert.ok(control, `missing ${name}`);
    assert.doesNotMatch(control[0], /\\brequired\\b/i, `${name} must be optional`);
  }
  assert.match(contactHtml, /<fieldset class="dispatch-details">/);
  assert.match(contactHtml, /Heavy-duty dispatch details/);
});
