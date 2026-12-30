// Browser-independent tests of the fleet account inquiry form with a mocked Web3Forms API.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const fleetCode = fs.readFileSync('assets/fleet.js', 'utf8');

function setup(fetch, initialValues = {}) {
  const values = Object.assign({
    company: 'Panhandle Freight LLC',
    contact_name: 'Jordan Lee',
    phone: '850-555-0142',
    email: 'fleet@example.com',
    fleet_type: 'Trucking / transportation',
    fleet_units: '5',
    billing_preference: 'Consolidated invoicing',
    location: 'Marianna, FL',
    notes: 'Quarterly PM scheduling',
  }, initialValues);

  function element(extra = {}) {
    return Object.assign({
      listeners: {}, attrs: {}, style: {}, dataset: {}, disabled: false,
      classList: {
        classes: new Set(),
        toggle(name, force) { force ? this.classes.add(name) : this.classes.delete(name); },
      },
      addEventListener(event, cb) { this.listeners[event] = cb; },
      setAttribute(name, value) { this.attrs[name] = value; },
      removeAttribute(name) { delete this.attrs[name]; },
    }, extra);
  }

  let valid = true;
  let resetCount = 0;
  const form = element({
    reportValidity() { return valid; },
    reset() { resetCount++; },
  });
  const unitsInput = element({ value: values.fleet_units });
  const feedback = element({ textContent: '' });
  const status = element({ textContent: '', className: '' });
  const submit = element();
  const tierCards = ['owner', 'regional', 'enterprise'].map((tier) =>
    element({ dataset: { fleetTierCard: tier } })
  );

  class MockFormData {
    constructor(target) {
      this.map = new Map();
      if (target === form) {
        for (const [k, v] of Object.entries(values)) this.map.set(k, v);
        this.map.set('fleet_units', unitsInput.value);
      }
    }
    set(k, v) { this.map.set(k, String(v)); }
    get(k) { return this.map.get(k); }
  }

  const byId = {
    'fleet-account-form': form,
    'fleet-units': unitsInput,
    'fleet-tier-feedback': feedback,
    'fleet-form-status': status,
    'fleet-submit': submit,
  };
  const context = {
    window: {},
    document: {
      getElementById: (id) => byId[id] || null,
      querySelectorAll: (sel) => (sel === '[data-fleet-tier-card]' ? tierCards : []),
    },
    fetch,
    FormData: MockFormData,
    Number,
    Math,
    Array,
    String,
  };

  vm.runInNewContext(
    `const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit'; const WEB3FORMS_ACCESS_KEY = 'test-key';\n${fleetCode}`,
    context
  );

  return {
    form, unitsInput, feedback, status, submit, tierCards,
    setValid(v) { valid = v; },
    get resetCount() { return resetCount; },
    async submitForm() {
      let prevented = false;
      await form.listeners.submit({ preventDefault() { prevented = true; } });
      return prevented;
    },
  };
}

test('fleet form source posts to Web3Forms instead of /api/bookings', () => {
  assert.match(fleetCode, /fetch\(WEB3FORMS_ENDPOINT/);
  assert.doesNotMatch(fleetCode, /\/api\/bookings/);
  const html = fs.readFileSync('fleet.html', 'utf8');
  assert.match(html, /id="fleet-account-form" class="fleet-account-form" novalidate hidden/);
  assert.match(fleetCode, /form\.hidden = false/);
  assert.match(html, /<noscript><style>#fleet-account-form\{display:none!important\}<\/style><\/noscript>/);
  assert.match(html, /<noscript>.*tel:\+18507408081.*<\/noscript>/);
  const formEnd = html.indexOf('</form>');
  const fallback = html.indexOf('<noscript><p class="form-note">The online application requires JavaScript.');
  assert.ok(formEnd >= 0 && fallback > formEnd, 'no-JS fleet fallback must remain visible outside the hidden form');
});

test('reveals the fleet form only after its submit handler is ready', () => {
  const app = setup(async () => { throw new Error('unexpected fetch'); });
  assert.equal(app.form.hidden, false);
  assert.match(fs.readFileSync('fleet.html', 'utf8'), /id="fleet-account-form" class="fleet-account-form" novalidate hidden/);
});

test('updates suggested fleet tier from unit count', () => {
  const app = setup(async () => { throw new Error('unexpected fetch'); }, { fleet_units: '1' });
  assert.match(app.feedback.textContent, /Single-Truck Owner-Operator/);
  assert.equal(app.tierCards[0].classList.classes.has('is-recommended'), true);

  app.unitsInput.value = '6';
  app.unitsInput.listeners.input();
  assert.match(app.feedback.textContent, /Regional Fleet/);
  assert.equal(app.tierCards[1].classList.classes.has('is-recommended'), true);

  app.unitsInput.value = '15';
  app.unitsInput.listeners.change();
  assert.match(app.feedback.textContent, /Commercial Enterprise/);
  assert.equal(app.tierCards[2].classList.classes.has('is-recommended'), true);
});

test('submits expected Web3Forms fields and resets on success', async () => {
  let receivedBody = null;
  let calls = 0;
  const app = setup(async (url, opts) => {
    calls++;
    assert.equal(url, 'https://api.web3forms.com/submit');
    assert.equal(opts.method, 'POST');
    assert.equal(opts.headers.Accept, 'application/json');
    receivedBody = opts.body;
    return { ok: true, json: async () => ({ success: true }) };
  });

  const prevented = await app.submitForm();
  assert.equal(prevented, true);
  assert.equal(calls, 1);
  assert.equal(receivedBody.get('access_key'), 'test-key');
  assert.equal(receivedBody.get('subject'), 'New Fleet Account Inquiry - Bowden Heavy Duty');
  assert.equal(receivedBody.get('company'), 'Panhandle Freight LLC');
  assert.equal(receivedBody.get('name'), 'Jordan Lee');
  assert.equal(receivedBody.get('fleet_units'), '5');
  assert.match(receivedBody.get('issue_description'), /Regional Fleet/);
  assert.match(app.status.textContent, /sent successfully/);
  assert.equal(app.resetCount, 1);
  assert.equal(app.unitsInput.value, '1');
  assert.equal(app.submit.disabled, false);
});

test('handles missing required fields, provider errors, and network failures safely', async () => {
  const missing = setup(async () => { throw new Error('should not fetch'); }, { company: '   ' });
  await missing.submitForm();
  assert.match(missing.status.textContent, /Please enter your company/);

  for (const fetch of [
    async () => ({ ok: false, status: 500, json: async () => ({ success: false, message: 'Secret backend note' }) }),
    async () => ({ ok: true, json: async () => ({ success: false, error: 'Secret phone 850-555-0142' }) }),
    async () => ({ ok: true, json: async () => { throw new Error('bad json'); } }),
    async () => { throw new Error('offline'); },
  ]) {
    let calls = 0;
    const app = setup(async (...args) => { calls++; return fetch(...args); });
    await app.submitForm();
    assert.equal(calls, 1);
    assert.match(app.status.textContent, /\(850\) 740-8081/);
    assert.doesNotMatch(app.status.textContent, /Secret|850-555-0142/);
    assert.equal(app.submit.disabled, false);
  }
});

test('blocks duplicate submissions while a request is in flight', async () => {
  let calls = 0;
  let resolve;
  const app = setup(() => {
    calls++;
    return new Promise((r) => { resolve = r; });
  });
  const pending = app.submitForm();
  await app.submitForm();
  assert.equal(calls, 1);
  assert.equal(app.submit.disabled, true);
  resolve({ ok: true, json: async () => ({ success: true }) });
  await pending;
  assert.equal(app.submit.disabled, false);
});
