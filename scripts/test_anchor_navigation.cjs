const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/main.js', 'utf8');
const start = source.indexOf('  // Account for the sticky header');
const end = source.indexOf('\n});', start);
assert.ok(start >= 0 && end > start);

function setup({ href = '#services', existingTabindex = null, reducedMotion = false, found = true } = {}) {
  const handlers = {};
  const attributes = existingTabindex === null ? {} : { tabindex: existingTabindex };
  const target = {
    hasAttribute(name) { return Object.hasOwn(attributes, name); },
    setAttribute(name, value) { attributes[name] = value; },
    removeAttribute(name) { delete attributes[name]; },
    addEventListener(name, handler) { handlers[name] = handler; },
    focus(options) { this.focusOptions = options; },
    scrollIntoView(options) { this.scrollOptions = options; }
  };
  const anchor = { getAttribute() { return href; }, addEventListener(name, handler) { handlers[name] = handler; } };
  const history = { pushState(...args) { this.args = args; } };
  const document = { querySelectorAll() { return [anchor]; }, getElementById() { return found ? target : null; } };
  vm.runInNewContext(source.slice(start, end), { document, history, window: { matchMedia: () => ({ matches: reducedMotion }) } });
  let prevented = false;
  handlers.click({ preventDefault() { prevented = true; } });
  return { target, handlers, attributes, history, prevented };
}

test('in-page navigation focuses the destination and cleans up temporary tabindex', () => {
  const { target, handlers, attributes, history, prevented } = setup();
  assert.equal(prevented, true);
  assert.equal(attributes.tabindex, '-1');
  assert.equal(target.focusOptions.preventScroll, true);
  assert.equal(target.scrollOptions.behavior, 'smooth');
  assert.equal(history.args[2], '#services');
  handlers.blur();
  assert.equal(attributes.tabindex, undefined);
});

test('preserves existing tabindex and honors reduced motion', () => {
  const { target, handlers, attributes } = setup({ existingTabindex: '0', reducedMotion: true });
  assert.equal(attributes.tabindex, '0');
  assert.equal(handlers.blur, undefined);
  assert.equal(target.scrollOptions.behavior, 'auto');
});

test('leaves missing destinations to the browser', () => {
  const { target, prevented, history } = setup({ found: false });
  assert.equal(prevented, false);
  assert.equal(target.focusOptions, undefined);
  assert.equal(history.args, undefined);
});
