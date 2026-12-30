// Browser-independent tests for the progressive-enhancement review search.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/main.js', 'utf8');
const marker = '/* ── Reviews search (progressive enhancement; all quotes stay in markup) ── */';
const searchCode = source.slice(source.indexOf(marker));

function element(properties = {}) {
  return Object.assign({
    hidden: false,
    disabled: false,
    value: '',
    textContent: '',
    listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    focus() { this.focused = true; },
  }, properties);
}

function setup() {
  const input = element();
  const clearButton = element({ disabled: true });
  const status = element();
  const cards = [
    element({ textContent: 'Transmission repair completed. Reviewer: Alex.' }),
    element({ textContent: 'Tire replacement on a semi truck. Reviewer: Casey.' }),
    element({ textContent: 'Friendly help with an RV brake issue. Reviewer: Jordan.' }),
  ];
  const panel = element({
    hidden: true,
    querySelector(selector) {
      return {
        '#review-search': input,
        '[data-review-search-clear]': clearButton,
        '#review-search-status': status,
      }[selector] || null;
    },
  });
  const grid = element({ querySelectorAll: () => cards });
  const document = {
    querySelector(selector) {
      return {
        '[data-review-search]': panel,
        '[data-review-grid]': grid,
      }[selector] || null;
    },
    // The reviewed slice runs to end-of-file; the contact-form ?service= preselect
    // block that follows performs this lookup. Return null so it no-ops here.
    getElementById() {
      return null;
    },
  };
  vm.runInNewContext(searchCode, { document });
  return { panel, input, clearButton, status, cards };
}

test('search enhancement opens with every quote visible and a truthful count', () => {
  const app = setup();
  assert.equal(app.panel.hidden, false);
  assert.deepEqual(app.cards.map((card) => card.hidden), [false, false, false]);
  assert.equal(app.status.textContent, 'Showing all 3 reviews.');
  assert.equal(app.clearButton.disabled, true);
});

test('search matches review text and reviewer names without changing the source text', () => {
  const app = setup();
  app.input.value = '  CASEY ';
  app.input.listeners.input();
  assert.deepEqual(app.cards.map((card) => card.hidden), [true, false, true]);
  assert.equal(app.status.textContent, 'Showing 1 of 3 reviews.');
  assert.equal(app.clearButton.disabled, false);
  assert.equal(app.cards[1].textContent, 'Tire replacement on a semi truck. Reviewer: Casey.');
});

test('empty results are explained and Clear restores all reviews and focus', () => {
  const app = setup();
  app.input.value = 'nothing matches this';
  app.input.listeners.input();
  assert.deepEqual(app.cards.map((card) => card.hidden), [true, true, true]);
  assert.match(app.status.textContent, /No reviews match/);

  app.clearButton.listeners.click();
  assert.deepEqual(app.cards.map((card) => card.hidden), [false, false, false]);
  assert.equal(app.input.value, '');
  assert.equal(app.status.textContent, 'Showing all 3 reviews.');
  assert.equal(app.input.focused, true);
});
