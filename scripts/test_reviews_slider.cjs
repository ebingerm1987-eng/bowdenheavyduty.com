const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('assets/main.js', 'utf8');
const start = source.indexOf('/* ── Homepage Reviews Slider / Carousel');
const end = source.indexOf('/* ── Reviews search', start);
assert.ok(start >= 0 && end > start, 'carousel source markers must exist');
const carouselSource = source.slice(start, end);

function setup(width, { reducedMotion = false } = {}) {
  const listeners = {};
  const dots = [];
  const slides = [0, 120, 240, 360].map(offsetLeft => ({ offsetLeft }));
  const perView = width >= 1100 ? 3 : width >= 768 ? 2 : 1;
  const track = {
    offsetLeft: 0,
    scrollLeft: 0,
    scrollWidth: 460,
    clientWidth: perView * 100 + (perView - 1) * 20,
    addEventListener(type, callback) { listeners[`track:${type}`] = callback; },
    scrollTo({ left }) {
      const max = Math.max(0, this.scrollWidth - this.clientWidth);
      this.scrollLeft = Math.max(0, Math.min(left, max));
      if (listeners['track:scroll']) listeners['track:scroll']();
    },
  };
  const prev = { addEventListener(type, callback) { listeners.prev = callback; } };
  const next = { addEventListener(type, callback) { listeners.next = callback; } };
  const dotsWrap = {
    children: dots,
    replaceChildren() { dots.length = 0; },
    appendChild(dot) { dots.push(dot); },
  };
  const nav = {
    querySelector(selector) {
      return { '.reviews-arrow-prev': prev, '.reviews-arrow-next': next, '.reviews-dots': dotsWrap }[selector] || null;
    },
  };
  const container = { querySelector: selector => selector === '.reviews-nav' ? nav : null };
  const slider = {
    parentElement: container,
    querySelector: selector => selector === '.reviews-track' ? track : null,
    querySelectorAll: selector => selector === '.reviews-slide' ? slides : [],
    addEventListener(type, callback) { listeners[`slider:${type}`] = callback; },
  };
  const document = {
    getElementById: id => id === 'reviews-slider' ? slider : null,
    createElement() {
      const attributes = {};
      const classes = new Set();
      return {
        attributes,
        classList: { toggle(name, force) { if (force) classes.add(name); else classes.delete(name); } },
        contains: name => classes.has(name),
        setAttribute(name, value) { attributes[name] = value; },
        addEventListener(type, callback) { this[`on${type}`] = callback; },
      };
    },
  };
  const window = {
    matchMedia(query) {
      if (query === '(prefers-reduced-motion: reduce)') return { matches: reducedMotion };
      if (query === '(min-width: 1100px)') return { matches: width >= 1100 };
      if (query === '(min-width: 768px)') return { matches: width >= 768 };
      return { matches: false };
    },
    addEventListener() {},
    clearTimeout,
    setTimeout,
    requestAnimationFrame: callback => callback(),
  };
  vm.runInNewContext(carouselSource, { document, window });
  return {
    track,
    dots,
    listeners,
    activeDot() { return dots.findIndex(dot => dot.contains('active')); },
    clickNext() { listeners.next(); },
    clickPrevious() { listeners.prev(); },
    clickDot(index) { dots[index].onclick(); },
  };
}

test('one-card mobile carousel advances through every review group', () => {
  const app = setup(390);
  assert.equal(app.dots.length, 4);
  assert.equal(app.activeDot(), 0);
  app.clickNext();
  assert.equal(app.track.scrollLeft, 120);
  assert.equal(app.activeDot(), 1);
  app.clickDot(3);
  assert.equal(app.track.scrollLeft, 360);
  assert.equal(app.activeDot(), 3);
});

test('two-card tablet carousel handles the final partial group', () => {
  const app = setup(900);
  assert.equal(app.dots.length, 2);
  app.clickNext();
  assert.equal(app.track.scrollLeft, 240);
  assert.equal(app.activeDot(), 1);
  app.clickNext();
  assert.equal(app.track.scrollLeft, 0);
  assert.equal(app.activeDot(), 0);
});

test('three-card desktop carousel activates the clamped final page and loops both ways', () => {
  const app = setup(1440, { reducedMotion: true });
  assert.equal(app.dots.length, 2);
  assert.equal(app.track.clientWidth, 340);
  app.clickNext();
  assert.equal(app.track.scrollLeft, 120, 'the last page clamps to the maximum scroll position');
  assert.equal(app.activeDot(), 1);
  app.clickNext();
  assert.equal(app.track.scrollLeft, 0);
  assert.equal(app.activeDot(), 0);
  app.clickPrevious();
  assert.equal(app.track.scrollLeft, 120);
  assert.equal(app.activeDot(), 1);
});
