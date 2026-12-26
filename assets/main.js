/* Bowden Heavy Duty — progressive enhancement and interaction behavior */
// Web3Forms access keys are public form identifiers, included with each submission.
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '1e8b3ad1-e99e-48f8-b7e5-fe9c1314e6be';
document.documentElement.classList.add('js-enabled');
document.addEventListener('DOMContentLoaded', () => {
  // Main-page storytelling: reveal each major chapter as it enters the viewport.
  // Keep all content visible when motion is reduced or IntersectionObserver is unavailable.
  // Slim reading indicator gives long service pages a sense of progress without
  // introducing a fixed side rail that would crowd narrow screens.
  const progress = document.createElement('div');
  progress.className = 'reading-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  let progressFrame = 0;
  let scrollableHeight = 0;
  const measureScrollable = () => {
    scrollableHeight = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  };
  const updateProgress = () => {
    if (progressFrame) return;
    progressFrame = window.requestAnimationFrame(() => {
      progressFrame = 0;
      const ratio = scrollableHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollableHeight)) : 0;
      progress.style.transform = `scaleX(${ratio})`;
    });
  };
  const refreshProgress = () => { measureScrollable(); updateProgress(); };
  window.addEventListener('scroll', updateProgress, { passive: true });
  window.addEventListener('resize', refreshProgress, { passive: true });
  window.addEventListener('load', refreshProgress, { passive: true, once: true });
  if ('ResizeObserver' in window) {
    new ResizeObserver(refreshProgress).observe(document.documentElement);
  }
  refreshProgress();

  const pageChapters = document.querySelectorAll('main > section');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observedChapters = [];
    pageChapters.forEach((section, index) => {
      if (index === 0) return;
      section.classList.add('chapter-reveal');
      section.style.setProperty('--chapter-index', index);
      section.querySelectorAll(':scope > .container > .section-label, :scope > .container > .section-title, :scope > .container > .section-sub').forEach((item, itemIndex) => {
        item.classList.add('chapter-heading-reveal');
        item.style.setProperty('--heading-index', itemIndex);
      });
      observedChapters.push(section);
    });
    const chapterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('chapter-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: '0px 0px -2% 0px' });
    observedChapters.forEach((section) => chapterObserver.observe(section));
  }

  const hamburger = document.querySelector('.hamburger');
  const navLinks = document.querySelector('.nav-links');

  const setMenuOpen = (open) => {
    if (!hamburger || !navLinks) return;
    navLinks.classList.toggle('open', open);
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  };

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      setMenuOpen(hamburger.getAttribute('aria-expanded') !== 'true');
    });
    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
    document.addEventListener('click', (event) => {
      if (!navLinks.contains(event.target) && !hamburger.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navLinks.classList.contains('open')) {
        setMenuOpen(false);
        hamburger.focus();
      }
    });
  }

  // Mark the visible homepage section in the in-page navigation.
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window && sections.length && navAnchors.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navAnchors.forEach((anchor) => {
          const active = anchor.getAttribute('href') === `#${entry.target.id}`;
          anchor.classList.toggle('active', active);
          if (active) anchor.setAttribute('aria-current', 'location');
          else anchor.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });
    sections.forEach((section) => observer.observe(section));
  }

  // Scroll-reveal hiding is intentionally disabled: page content must remain
  // visible even if an observer, animation, or client script fails.

  // Sticky header scrolled state: tighter padding, blur and shadow past 40px.
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // The estimator reads its radius, ZIP points, and dispatch copy from the
  // same config used to build the visible coverage components. Distances are
  // straight-line only; unknown or outside-radius ZIPs always go to dispatch.
  const coverageForm = document.getElementById('coverage-form');
  if (coverageForm) {
    const coverageInput = document.getElementById('coverage-zip');
    const coverageResult = document.getElementById('coverage-result');
    const configNode = document.getElementById('bhd-site-config');
    let siteConfig = null;
    try {
      siteConfig = configNode ? JSON.parse(configNode.textContent) : null;
    } catch {
      siteConfig = null;
    }

    const hasEstimatorConfig = siteConfig && siteConfig.business && siteConfig.coverage && siteConfig.estimator;
    if (coverageInput && coverageResult && !hasEstimatorConfig) {
      coverageForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const phoneDisplay = coverageForm.dataset.phoneDisplay || 'dispatch';
        coverageResult.dataset.state = 'unknown';
        coverageResult.textContent = `Coverage lookup is unavailable. Call ${phoneDisplay} to confirm your location, availability and ETA.`;
      });
    }

    if (coverageInput && coverageResult && hasEstimatorConfig) {
      const coverage = siteConfig.coverage;
      const estimator = siteConfig.estimator;
      const zipCoordinates = estimator.zip_coordinates || {};
      const baseCoordinates = estimator.base_coordinates;
      const radiusMiles = coverage.radius_miles;
      const phoneDisplay = siteConfig.business.phone_display;
      const priorityZones = coverage.priority_zones.map((zone) => zone.label).join(' and ');
      const distanceMiles = (a, b) => {
        const rad = (degrees) => degrees * Math.PI / 180;
        const dLat = rad(b[0] - a[0]);
        const dLon = rad(b[1] - a[1]);
        const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
        return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
      };
      const setResult = (state, badge, message) => {
        coverageResult.dataset.state = state;
        const badgeElement = document.createElement('span');
        badgeElement.className = 'coverage-badge';
        badgeElement.dataset.state = state;
        badgeElement.textContent = badge;
        coverageResult.replaceChildren(badgeElement, document.createTextNode(message));
      };
      coverageForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const zip = coverageInput.value.trim();
        coverageResult.removeAttribute('data-state');
        if (!/^\d{5}$/.test(zip)) {
          coverageInput.setCustomValidity('Enter a five-digit ZIP code.');
          coverageInput.reportValidity();
          coverageInput.setCustomValidity('');
          setResult('unknown', 'Invalid ZIP', `Please enter a valid five-digit ZIP code. Call ${phoneDisplay} to confirm coverage.`);
          return;
        }
        const coordinates = zipCoordinates[zip];
        if (!coordinates) {
          setResult('unknown', 'No ZIP estimate', `We do not have a distance estimate for that ZIP. Priority dispatch zones include ${priorityZones}. Call ${phoneDisplay} with your nearest exit or mile marker to confirm availability and ETA.`);
          return;
        }
        const straightLineMiles = distanceMiles(baseCoordinates, coordinates);
        const miles = Math.round(straightLineMiles);
        const inRange = straightLineMiles <= radiusMiles;
        const state = inRange ? 'inside' : 'outside';
        const badge = inRange ? 'Within approx. radius' : 'Outside approx. radius';
        const message = inRange
          ? `The approximate ZIP-code location is about ${miles} straight-line miles from ${coverage.base_city} and appears within the approximate ${radiusMiles}-mile radius. Call ${phoneDisplay} to confirm your exact location, availability, and ETA.`
          : `The estimated ZIP location is about ${miles} straight-line miles from ${coverage.base_city} and falls outside the approximate ${radiusMiles}-mile base radius. This does not assess priority corridors such as ${priorityZones}. Call ${phoneDisplay} to confirm availability and ETA.`;
        setResult(state, badge, message);
      });
    }
  }

  // Account for the sticky header while keeping normal browser behavior for other links.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.getElementById(decodeURIComponent(targetId.slice(1)));
      if (!target) return;
      event.preventDefault();
      // A scripted scroll alone leaves keyboard and screen-reader users at the
      // link, rather than at the content they just navigated to.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
        target.addEventListener('blur', () => target.removeAttribute('tabindex'), { once: true });
      }
      target.focus({ preventScroll: true });
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      history.pushState(null, '', targetId);
    });
  });
});

/* ── Photo Gallery Lightbox ─────────────────────────────────────────────── */
(function () {
  const cache = new Map();
  function preload(url) {
    if (cache.has(url)) return;
    const img = new Image();
    img.onload = () => cache.set(url, true);
    img.src = url;
  }
  function openLightbox(src, caption) {
    const lb    = document.getElementById('lightbox');
    const img   = document.getElementById('lightbox-img');
    const cap   = document.getElementById('lightbox-caption');
    const close = document.getElementById('lightbox-close');
    if (!lb || !img || !cap) return;
    if (img.getAttribute('src') !== src) { img.setAttribute('src', src); }
    img.decoding = 'async';
    img.alt = caption || '';
    cap.textContent = caption || '';
    lb.classList.add('active');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (close) close.focus();
  }
  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    lb.classList.remove('active');
    lb.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const src = card.dataset.fullsize;
      const caption = card.dataset.caption;
      if (src) { preload(src); openLightbox(src, caption); }
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const src = card.dataset.fullsize;
        const caption = card.dataset.caption;
        if (src) { preload(src); openLightbox(src, caption); }
      }
    });
  });
  const closeBtn = document.getElementById('lightbox-close');
  if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
  document.addEventListener('click', e => {
    const lb = document.getElementById('lightbox');
    if (!lb || !lb.classList.contains('active')) return;
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener('keydown', e => {
    const lb = document.getElementById('lightbox');
    if (!lb || !lb.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const cards = Array.from(document.querySelectorAll('.gallery-card'));
      const imgEl = lb.querySelector('.lightbox-img');
      const currentSrc = imgEl ? imgEl.getAttribute('src') : '';
      const open  = cards.findIndex(c => c.dataset.fullsize === currentSrc);
      if (open === -1) return;
      const next  = e.key === 'ArrowRight' ? (open + 1) % cards.length : (open - 1 + cards.length) % cards.length;
      const target = cards[next];
      if (target) {
        const src = target.dataset.fullsize;
        const caption = target.dataset.caption;
        if (src) { preload(src); openLightbox(src, caption); }
        target.focus();
      }
    }
  });
})();

/* ── Homepage Reviews Slider / Carousel ─────────────────────────────────── */
(function () {
  const slider = document.getElementById('reviews-slider');
  if (!slider) return;
  const track = slider.querySelector('.reviews-track');
  const slides = Array.from(slider.querySelectorAll('.reviews-slide'));
  if (!track || !slides.length) return;

  const nav = slider.parentElement.querySelector('.reviews-nav');
  const prev = nav && nav.querySelector('.reviews-arrow-prev');
  const next = nav && nav.querySelector('.reviews-arrow-next');
  const dotsWrap = nav && nav.querySelector('.reviews-dots');
  if (!nav || !dotsWrap) return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;

  // How many cards fit at once — used to bound the dot count.
  function perView() {
    if (window.matchMedia('(min-width: 1100px)').matches) return 3;
    if (window.matchMedia('(min-width: 768px)').matches) return 2;
    return 1;
  }

  function pageCount() {
    return Math.max(1, Math.ceil(slides.length / perView()));
  }

  function stepWidth() {
    const style = window.getComputedStyle(track);
    const gap = parseFloat(style.columnGap || style.gap || '0') || 0;
    return slides[0].getBoundingClientRect().width + gap;
  }

  function buildDots() {
    dotsWrap.replaceChildren();
    for (let i = 0; i < pageCount(); i += 1) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'reviews-dot';
      dot.setAttribute('aria-label', `Go to review group ${i + 1} of ${pageCount()}`);
      dot.addEventListener('click', () => goToPage(i));
      dotsWrap.appendChild(dot);
    }
  }

  function syncDots() {
    const index = Math.min(pageCount() - 1, Math.round(track.scrollLeft / (stepWidth() * perView())));
    current = index;
    Array.from(dotsWrap.children).forEach((dot, i) => {
      dot.classList.toggle('active', i === index);
      dot.setAttribute('aria-current', i === index ? 'true' : 'false');
    });
    if (prev) prev.disabled = false;
    if (next) next.disabled = false;
  }

  function goToPage(index) {
    const pages = pageCount();
    const wrapped = (index + pages) % pages; // loop instead of dead-ending
    const firstSlide = wrapped * perView();
    const target = slides[Math.min(firstSlide, slides.length - 1)];
    if (!target) return;
    track.scrollTo({ left: target.offsetLeft - track.offsetLeft, behavior: prefersReduced.matches ? 'auto' : 'smooth' });
  }

  function currentPage() {
    return Math.min(pageCount() - 1, Math.round(track.scrollLeft / (stepWidth() * perView())));
  }

  if (prev) prev.addEventListener('click', () => goToPage(currentPage() - 1));
  if (next) next.addEventListener('click', () => goToPage(currentPage() + 1));

  let ticking = false;
  track.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => { syncDots(); ticking = false; });
  }, { passive: true });

  // Swipe
  let startX = 0;
  let startLeft = 0;
  track.addEventListener('touchstart', (event) => {
    startX = event.touches[0].clientX;
    startLeft = track.scrollLeft;
  }, { passive: true });
  track.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 40) {
      goToPage(currentPage() + (delta < 0 ? 1 : -1));
    } else {
      track.scrollTo({ left: startLeft, behavior: 'auto' });
    }
  }, { passive: true });

  // Keyboard while the carousel has focus
  slider.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); goToPage(currentPage() - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); goToPage(currentPage() + 1); }
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => { buildDots(); syncDots(); }, 150);
  });

  buildDots();
  syncDots();
})();

/* ── Scroll-driven parallax (homepage photo band) ───────────────────────── */
(function () {
  const layers = Array.from(document.querySelectorAll('[data-parallax]'));
  const items = Array.from(document.querySelectorAll('.work-item'))
    .map((el) => ({ el, img: el.querySelector('img'), depth: parseFloat(el.dataset.depth || '0.1') }))
    .filter((entry) => entry.img);
  if (!layers.length && !items.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  let ticking = false;
  const visible = new Set();

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-parallax-active', entry.isIntersecting);
      if (entry.isIntersecting) visible.add(entry.target);
      else visible.delete(entry.target);
    });
    if (visible.size) onScroll();
  }, { rootMargin: '200px 0px' });

  document.querySelectorAll('.work-band, .work-strip').forEach((el) => observer.observe(el));

  function update() {
    ticking = false;
    if (!visible.size) return;
    const viewport = window.innerHeight;
    // Batch all geometry reads before mutating transforms to avoid layout thrashing.
    const layerRects = layers.map((layer) => layer.getBoundingClientRect());
    const itemRects = items.map((item) => item.el.getBoundingClientRect());

    for (let i = 0; i < layers.length; i += 1) {
      const rect = layerRects[i];
      if (rect.bottom < -200 || rect.top > viewport + 200) continue;
      // -1 → 1 across the viewport, translated gently so nothing gaps.
      const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      layers[i].style.transform = `translate3d(0, ${(-progress * 0.14 * viewport).toFixed(2)}px, 0)`;
    }
    for (let i = 0; i < items.length; i += 1) {
      const rect = itemRects[i];
      if (rect.bottom < -100 || rect.top > viewport + 100) continue;
      const item = items[i];
      const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      item.img.style.transform = `translate3d(0, ${(progress * item.depth * 90).toFixed(2)}px, 0) scale(1.12)`;
    }
  }

  function onScroll() {
    if (!visible.size || ticking) return;
    ticking = true;
    window.requestAnimationFrame(update);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
})();

/* ── Subtle motion layer ────────────────────────────────────────────────── */
/* Pointer-tracked highlight on cards, one-time count-up on stat numbers, and
   a guard so nothing animates for visitors who ask for reduced motion.      */
(function () {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const prefersReduced = () => motionQuery.matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // A soft highlight follows the cursor across service/repair cards.
  if (finePointer && !prefersReduced() && CSS.supports('background', 'radial-gradient(circle at 0 0, #000, transparent)')) {
    const cards = document.querySelectorAll(
      '.service-card, .service-list-item, .repair-category, .review-full-card, .trust-strip-item'
    );
    let rectCache = new WeakMap();
    const clearRects = () => { rectCache = new WeakMap(); };
    if (cards.length) {
      window.addEventListener('scroll', clearRects, { passive: true });
      window.addEventListener('resize', clearRects, { passive: true });
    }
    cards.forEach((card) => {
      let frame = 0;
      card.addEventListener('pointerenter', () => {
        rectCache.set(card, card.getBoundingClientRect());
      }, { passive: true });
      card.addEventListener('pointermove', (event) => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          let rect = rectCache.get(card);
          if (!rect) {
            rect = card.getBoundingClientRect();
            rectCache.set(card, rect);
          }
          card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
          card.style.setProperty('--my', `${event.clientY - rect.top}px`);
          card.classList.add('pointer-lit');
          frame = 0;
        });
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
        rectCache.delete(card);
        card.classList.remove('pointer-lit');
      }, { passive: true });
    });
  }

  // Count-up for the "25+ Years" style trust metrics — runs once, on view.
  const counters = Array.from(document.querySelectorAll('[data-count]')).filter((el) => !el.dataset.countDone);
  if (counters.length && 'IntersectionObserver' in window && !prefersReduced()) {
    const runCount = (el) => {
      const target = parseInt(el.dataset.count, 10);
      if (!Number.isFinite(target)) return;
      const suffix = el.dataset.countSuffix || '';
      const duration = 900;
      const start = performance.now();
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (progress < 1) window.requestAnimationFrame(step);
      };
      el.dataset.countDone = 'true';
      window.requestAnimationFrame(step);
    };
    const countObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        runCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countObserver.observe(el));
  }

  // If the visitor flips "reduce motion" on mid-session, stop in-flight effects.
  motionQuery.addEventListener?.('change', (event) => {
    if (!event.matches) return;
    document.querySelectorAll('.pointer-lit').forEach((el) => el.classList.remove('pointer-lit'));
  });
})();

/* ── Reviews search (progressive enhancement; all quotes stay in markup) ── */
(function () {
  const panel = document.querySelector('[data-review-search]');
  const grid = document.querySelector('[data-review-grid]');
  if (!panel || !grid) return;

  const input = panel.querySelector('#review-search');
  const clearButton = panel.querySelector('[data-review-search-clear]');
  const status = panel.querySelector('#review-search-status');
  const cards = Array.from(grid.querySelectorAll('.review-full-card'));
  if (!input || !clearButton || !status || !cards.length) return;

  const updateResults = () => {
    const query = input.value.trim().toLocaleLowerCase();
    let visibleCount = 0;
    cards.forEach((card) => {
      const matches = !query || card.textContent.toLocaleLowerCase().includes(query);
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });
    clearButton.disabled = !query;
    if (!query) {
      status.textContent = `Showing all ${cards.length} reviews.`;
    } else if (visibleCount) {
      status.textContent = `Showing ${visibleCount} of ${cards.length} reviews.`;
    } else {
      status.textContent = `No reviews match “${input.value.trim()}”. Try a different search.`;
    }
  };

  panel.hidden = false;
  updateResults();
  input.addEventListener('input', updateResults);
  clearButton.addEventListener('click', () => {
    input.value = '';
    updateResults();
    input.focus();
  });
})();
