const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/main.js', 'utf8');
const config = JSON.parse(fs.readFileSync('site-config.json', 'utf8'));
const start = source.indexOf('  // The estimator reads its radius');
const end = source.indexOf('  // Account for the sticky header', start);
assert.ok(start >= 0 && end > start, 'coverage estimator block must be present');
const estimatorSource = source.slice(start, end);

function setup(zip, mutateConfig = () => {}, configText = null) {
  const testConfig = structuredClone(config);
  mutateConfig(testConfig);
  const listeners = {};
  const input = {
    value: zip,
    validityMessage: '',
    setCustomValidity(message) { this.validityMessage = message; },
    reportValidity() { this.reported = true; this.reportedMessage = this.validityMessage; }
  };
  const result = {
    dataset: {},
    children: [],
    removeAttribute(name) { if (name === 'data-state') delete this.dataset.state; },
    replaceChildren(...children) {
      this.children = children;
      this.textContent = children.map((child) => child.textContent || '').join('');
    }
  };
  const form = {
    dataset: { phoneDisplay: testConfig.business.phone_display },
    addEventListener(event, callback) { listeners[event] = callback; }
  };
  const configNode = { textContent: configText === null ? JSON.stringify(testConfig) : configText };
  const elements = {
    'coverage-form': form,
    'coverage-zip': input,
    'coverage-result': result,
    'bhd-site-config': configNode
  };
  const document = {
    getElementById(id) { return elements[id] || null; },
    createElement() { return { dataset: {}, textContent: '' }; },
    createTextNode(text) { return { textContent: text }; },
    addEventListener(event, callback) { listeners[event] = callback; }
  };
  const context = { document };
  vm.runInNewContext(`document.addEventListener('DOMContentLoaded', () => {\n${estimatorSource}\n});`, context);
  listeners.DOMContentLoaded();
  listeners.submit({ preventDefault() {} });
  return { input, result, form };
}

function message(result) {
  if (!result.children.length && result.textContent) return result.textContent;
  return result.children.map((child) => child.textContent || '').join(' ');
}

test('known ZIP uses config radius, phone, and straight-line language', () => {
  const { result, form } = setup('32466');
  assert.equal(form.hidden, false);
  assert.equal(result.dataset.state, 'inside');
  assert.match(message(result), /0 straight-line miles/);
  assert.match(message(result), /100-mile radius/);
  assert.match(message(result), /\(850\) 740-8081/);
});

test('radius, base city, and dispatch phone come from the embedded config', () => {
  const { result } = setup('32431', (testConfig) => {
    testConfig.coverage.radius_miles = 10;
    testConfig.coverage.base_city = 'Testville';
    testConfig.business.phone_display = '(555) 010-2000';
  });
  assert.equal(result.dataset.state, 'outside');
  assert.match(message(result), /10-mile base radius/);
  assert.match(message(result), /Testville/);
  assert.match(message(result), /\(555\) 010-2000/);
});

test('unknown ZIP refers to both priority corridors without rejecting the caller', () => {
  const { result } = setup('99999');
  assert.equal(result.dataset.state, 'unknown');
  assert.match(message(result), /No ZIP estimate/);
  assert.match(message(result), /I-10/);
  assert.match(message(result), /US 231/);
  assert.match(message(result), /availability and ETA/);
});

test('invalid ZIP keeps the caller on an explicit dispatch fallback', () => {
  const { input, result } = setup('12');
  assert.equal(result.dataset.state, 'unknown');
  assert.equal(input.reported, true);
  assert.match(input.reportedMessage, /five-digit/);
  assert.match(message(result), /valid five-digit ZIP/);
});

test('outside-radius result never becomes an eligibility decision', () => {
  const { result } = setup('99999', (testConfig) => {
    testConfig.estimator.zip_coordinates['99999'] = [0, 0];
  });
  assert.equal(result.dataset.state, 'outside');
  assert.match(message(result), /outside the approximate 100-mile base radius/);
  assert.match(message(result), /does not assess priority corridors/);
  assert.match(message(result), /availability and ETA/);
});

test('malformed config fails closed to a dispatch fallback', () => {
  const { result } = setup('32466', () => {}, '{not valid JSON');
  assert.equal(result.dataset.state, 'unknown');
  assert.match(message(result), /Coverage lookup is unavailable/);
  assert.match(message(result), /\(850\) 740-8081/);
  assert.match(message(result), /availability and ETA/);
});

test('all estimator pages carry the shared config and adjacent disclaimer', () => {
  for (const page of ['index.html', 'contact.html', 'service-area.html']) {
    const html = fs.readFileSync(page, 'utf8');
    assert.match(html, /id="bhd-site-config"/);
    assert.match(html, /id="coverage-form"[^>]*hidden/);
    assert.match(html, /id="coverage-estimate-disclaimer"/);
    assert.match(html, /aria-describedby="coverage-result coverage-estimate-disclaimer"/);
    assert.match(html, /straight-line distance to an estimated ZIP-code location/);
  }
});
