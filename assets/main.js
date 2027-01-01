/* Bowden Heavy Duty — progressive enhancement and interaction behavior */
// Web3Forms access keys are public form identifiers, included with each submission.
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = '1e8b3ad1-e99e-48f8-b7e5-fe9c1314e6be';
document.documentElement.classList.add('js-enabled');
document.addEventListener('DOMContentLoaded', () => {
  // Keep the primary navigation and request paths functional without relying on
  // scroll observers or decorative animation. Content is visible on first paint.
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
      const opening = hamburger.getAttribute('aria-expanded') !== 'true';
      setMenuOpen(opening);
      if (opening) {
        const firstLink = navLinks.querySelector('a');
        if (firstLink) firstLink.focus({ preventScroll: true });
      }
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

  // Header dropdown menus (Services / About). Open on toggle click/tap, on
  // hover for devices that support it, close on outside click, Escape, and
  // when focus leaves the item. Without this script the panels still open on
  // hover/focus via CSS (see style.css) and every link stays reachable.
  const dropdownItems = document.querySelectorAll('.nav-item.has-dropdown');
  const supportsHover = window.matchMedia('(hover: hover)');
  const setDropdownOpen = (item, open) => {
    item.classList.toggle('open', open);
    const toggle = item.querySelector('.nav-dropdown-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', String(open));
  };
  const closeDropdowns = (except) => {
    dropdownItems.forEach((item) => {
      if (item !== except) setDropdownOpen(item, false);
    });
  };
  dropdownItems.forEach((item) => {
    const toggle = item.querySelector('.nav-dropdown-toggle');
    if (!toggle) return;
    toggle.addEventListener('click', () => {
      const opening = toggle.getAttribute('aria-expanded') !== 'true';
      closeDropdowns(item);
      setDropdownOpen(item, opening);
    });
    item.addEventListener('mouseenter', () => {
      if (!supportsHover.matches) return;
      closeDropdowns(item);
      setDropdownOpen(item, true);
    });
    item.addEventListener('mouseleave', () => {
      if (!supportsHover.matches) return;
      setDropdownOpen(item, false);
    });
    item.addEventListener('focusout', (event) => {
      if (!item.contains(event.relatedTarget)) setDropdownOpen(item, false);
    });
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        setDropdownOpen(item, false);
        toggle.focus();
      }
    });
    item.querySelectorAll('.nav-dropdown a').forEach((link) => {
      link.addEventListener('click', () => setDropdownOpen(item, false));
    });
  });
  document.addEventListener('click', (event) => {
    if (!event.target.closest('.nav-item.has-dropdown')) closeDropdowns();
  });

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
      coverageForm.hidden = false;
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
      coverageForm.hidden = false;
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
  let lastTrigger = null;
  function preload(url) {
    if (cache.has(url)) return;
    const img = new Image();
    img.onload = () => cache.set(url, true);
    img.src = url;
  }
  function openLightbox(src, caption, trigger) {
    const lb    = document.getElementById('lightbox');
    const img   = document.getElementById('lightbox-img');
    const cap   = document.getElementById('lightbox-caption');
    const close = document.getElementById('lightbox-close');
    if (!lb || !img || !cap) return;
    if (trigger) lastTrigger = trigger;
    if (img.getAttribute('src') !== src) { img.setAttribute('src', src); }
    if (trigger && trigger.dataset.width && trigger.dataset.height) {
      img.setAttribute('width', trigger.dataset.width);
      img.setAttribute('height', trigger.dataset.height);
    }
    img.decoding = 'async';
    img.alt = caption || '';
    cap.textContent = caption || '';
    lb.tabIndex = -1;
    lb.setAttribute('aria-describedby', 'lightbox-caption');
    lb.hidden = false;
    lb.classList.add('active');
    lb.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (close) close.focus();
  }
  function closeLightbox() {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    const trigger = lastTrigger;
    lastTrigger = null;
    lb.classList.remove('active');
    lb.setAttribute('aria-hidden', 'true');
    lb.hidden = true;
    document.body.style.overflow = '';
    if (trigger && typeof trigger.focus === 'function') trigger.focus();
  }
  document.querySelectorAll('.gallery-card').forEach(card => {
    card.addEventListener('click', () => {
      const src = card.dataset.fullsize;
      const caption = card.dataset.caption;
      if (src) { preload(src); openLightbox(src, caption, card); }
    });
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const src = card.dataset.fullsize;
        const caption = card.dataset.caption;
        if (src) { preload(src); openLightbox(src, caption, card); }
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
    if (e.key === 'Tab') {
      const focusable = Array.from(lb.querySelectorAll('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter((element) => !element.disabled && element.getBoundingClientRect().width > 0);
      if (!focusable.length) {
        e.preventDefault();
        lb.focus();
      } else {
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const outside = !lb.contains(document.activeElement);
        if ((e.shiftKey && (outside || document.activeElement === first)) ||
            (!e.shiftKey && (outside || document.activeElement === last))) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    }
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
        if (src) { preload(src); openLightbox(src, caption, target); }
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

  function pageScrollLeft(index) {
    const firstSlide = Math.min(index * perView(), slides.length - 1);
    const target = slides[firstSlide];
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    return Math.max(0, Math.min(target.offsetLeft - track.offsetLeft, maxScroll));
  }

  function nearestPage() {
    let nearest = 0;
    let distance = Infinity;
    for (let i = 0; i < pageCount(); i += 1) {
      const candidate = Math.abs(track.scrollLeft - pageScrollLeft(i));
      if (candidate < distance) {
        nearest = i;
        distance = candidate;
      }
    }
    return nearest;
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
    const index = nearestPage();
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
    track.scrollTo({ left: pageScrollLeft(wrapped), behavior: prefersReduced.matches ? 'auto' : 'smooth' });
  }

  function currentPage() {
    return nearestPage();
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

/* ── Contact form: preselect the service from the ?service= query parameter ── */
(function () {
  const select = document.getElementById('w_service');
  if (!select) return;
  const requested = new URLSearchParams(window.location.search).get('service');
  if (!requested) return;
  const match = Array.from(select.options).find((option) => option.value === requested);
  if (match) select.value = match.value;
})();
