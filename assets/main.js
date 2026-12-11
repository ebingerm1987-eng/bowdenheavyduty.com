/* Bowden Heavy Duty — progressive enhancement and interaction behavior */
document.addEventListener('DOMContentLoaded', () => {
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

  // SAFE REVEALS -----------------------------------------------------------------
  // Content is visible by default. Only after we know the observer exists do we
  // arm the hidden state (html.reveal-enabled), then reveal on view. Any failure
  // path leaves content fully visible rather than stuck at opacity: 0.
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const canObserve = 'IntersectionObserver' in window;

  function armReveals() {
    if (!canObserve || prefersReducedMotion.matches) return;
    const targets = Array.from(
      document.querySelectorAll('.reveal, .fade-in, .stagger')
    ).filter((el) => {
      // Anything inside a horizontally scrolling rail (the review carousel) is
      // off-screen for reasons the observer cannot see — never gate it.
      if (el.closest('.reviews-track')) return false;
      // Never hide anything that is already in the viewport on load — that is
      // exactly the flash/pop-in people notice, and it is unsafe on short pages.
      const rect = el.getBoundingClientRect();
      return rect.top > window.innerHeight * 0.92;
    });
    if (!targets.length) return;
    document.documentElement.classList.add('reveal-enabled');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('revealed', 'visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    targets.forEach((el) => observer.observe(el));

    // Belt and braces: if anything is still hidden after the page settles
    // (observer never fired, element moved, browser quirk), show it.
    const safety = window.setTimeout(() => {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) { el.classList.add('revealed', 'visible'); }
      });
    }, 2500);
    window.addEventListener('pagehide', () => window.clearTimeout(safety), { once: true });
  }

  // If the visitor turns on reduced motion mid-session, drop every hidden state.
  prefersReducedMotion.addEventListener?.('change', (event) => {
    if (!event.matches) return;
    document.documentElement.classList.remove('reveal-enabled');
    document.querySelectorAll('.reveal, .fade-in, .stagger').forEach((el) => {
      el.classList.add('revealed', 'visible');
    });
  });

  armReveals();

  // Share precise coordinates only on explicit user action; Netlify includes the
  // populated location field only if the visitor subsequently submits the form.
  const gpsFields = [
    {
      button: document.getElementById('share-location'),
      input: document.getElementById('f_location'),
      status: document.getElementById('gps-status')
    },
    {
      button: document.getElementById('cf-share-location'),
      input: document.getElementById('cf_location'),
      status: document.getElementById('cf-gps-status')
    }
  ].filter(({ button, input, status }) => button && input && status);
  gpsFields.forEach(({ button: gpsButton, input: locationInput, status: gpsStatus }) => {
    gpsButton.addEventListener('click', () => {
      if (!('geolocation' in navigator)) {
        gpsStatus.textContent = 'Location sharing is not supported by this browser. Please enter your location manually.';
        return;
      }
      gpsButton.disabled = true;
      gpsButton.setAttribute('aria-busy', 'true');
      gpsStatus.textContent = 'Requesting your location…';
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude, accuracy } = position.coords;
        locationInput.value = `GPS coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (accuracy about ${Math.round(accuracy)} m)`;
        locationInput.dispatchEvent(new Event('input', { bubbles: true }));
        gpsStatus.textContent = 'GPS coordinates added. You can edit this field; they are shared only if you submit the form.';
        gpsButton.disabled = false;
        gpsButton.removeAttribute('aria-busy');
      }, (error) => {
        const messages = {
          1: 'Location permission was denied. You can enter your location manually.',
          2: 'Your location is unavailable right now. Please enter it manually.',
          3: 'Getting your location timed out. Please try again or enter it manually.'
        };
        gpsStatus.textContent = messages[error.code] || 'Could not get your location. Please enter it manually.';
        gpsButton.disabled = false;
        gpsButton.removeAttribute('aria-busy');
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  });

  // Sticky header scrolled state: tighter padding, blur and shadow past 40px.
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ZIP-centroid estimates provide a quick radius check without transmitting
  // the entered ZIP anywhere. Unknown ZIPs are deliberately referred to dispatch.
  const coverageForm = document.getElementById('coverage-form');
  if (coverageForm) {
    const coverageInput = document.getElementById('coverage-zip');
    const coverageResult = document.getElementById('coverage-result');
    const zipCoordinates = {
      '32466': [30.37, -85.54], '32409': [30.30, -85.64], '32401': [30.16, -85.66],
      '32405': [30.20, -85.63], '32404': [30.19, -85.55], '32444': [30.25, -85.65],
      '32407': [30.21, -85.88], '32413': [30.24, -85.94], '32410': [29.95, -85.41],
      '32456': [29.81, -85.30], '32465': [30.00, -85.20], '32446': [30.77, -85.23],
      '32425': [30.79, -85.68], '32428': [30.78, -85.54], '32442': [30.96, -85.52],
      '32435': [30.72, -86.12], '32578': [30.52, -86.48], '32536': [30.76, -86.57],
      '32501': [30.42, -87.22], '32301': [30.44, -84.28], '32304': [30.45, -84.33],
      '32327': [30.18, -84.37], '36301': [31.22, -85.39]
    };
    const distanceMiles = (a, b) => {
      const rad = (degrees) => degrees * Math.PI / 180;
      const dLat = rad(b[0] - a[0]);
      const dLon = rad(b[1] - a[1]);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
      return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    };
    coverageForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const zip = coverageInput.value.trim();
      coverageResult.removeAttribute('data-state');
      if (!/^\d{5}$/.test(zip)) {
        coverageInput.setCustomValidity('Enter a five-digit ZIP code.');
        coverageInput.reportValidity();
        coverageInput.setCustomValidity('');
        coverageResult.dataset.state = 'unknown';
        coverageResult.innerHTML = `<span class="coverage-badge" data-state="unknown">Invalid ZIP</span>Please enter a valid five-digit ZIP code.`;
        coverageResult.classList.remove('show');
        void coverageResult.offsetWidth;
        coverageResult.classList.add('show');
        return;
      }
      const coordinates = zipCoordinates[zip];
      if (!coordinates) {
        coverageResult.dataset.state = 'unknown';
        coverageResult.innerHTML = `<span class="coverage-badge" data-state="unknown">Unknown area</span>We do not have an estimate for that ZIP code. Call dispatch at (850) 740-8081 and we’ll confirm availability.`;
        coverageResult.classList.remove('show');
        void coverageResult.offsetWidth;
        coverageResult.classList.add('show');
        return;
      }
      const miles = Math.round(distanceMiles([30.37, -85.54], coordinates));
      const inRange = miles <= 100;
      const state = inRange ? 'inside' : 'outside';
      const badge = inRange ? 'Within service radius' : 'Extended dispatch';
      const message = inRange
        ? `This ZIP is approximately ${miles} miles from Youngstown and appears to be within our 100-mile service radius. Call (850) 740-8081 to confirm dispatch availability.`
        : `This ZIP is approximately ${miles} miles from Youngstown, outside our estimated 100-mile radius. Call (850) 740-8081—we may still be able to help.`;
      coverageResult.dataset.state = state;
      coverageResult.innerHTML = `<span class="coverage-badge" data-state="${state}">${badge}</span>${message}`;
      coverageResult.classList.remove('show');
      void coverageResult.offsetWidth; // restart the reveal animation
      coverageResult.classList.add('show');
    });
  }

  // Account for the sticky header while keeping normal browser behavior for other links.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.getElementById(decodeURIComponent(targetId.slice(1)));
      if (!target) return;
      event.preventDefault();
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
    if (img.src !== src) { img.src = src; }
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
      const open  = cards.findIndex(c => c.dataset.fullsize === imgEl.src);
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
  const items = Array.from(document.querySelectorAll('.work-item'));
  if (!layers.length && !items.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!('IntersectionObserver' in window)) return;

  let ticking = false;
  let active = false;

  const observer = new IntersectionObserver((entries) => {
    active = entries.some((entry) => entry.isIntersecting);
    if (active) update();
  }, { rootMargin: '200px 0px' });

  document.querySelectorAll('.work-band, .work-strip').forEach((el) => observer.observe(el));

  function update() {
    const viewport = window.innerHeight;
    layers.forEach((layer) => {
      const rect = layer.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewport + 200) return;
      // -1 → 1 across the viewport, translated gently so nothing gaps.
      const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      const depth = 0.14;
      layer.style.transform = `translate3d(0, ${(-progress * depth * viewport).toFixed(2)}px, 0)`;
    });
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > viewport + 100) return;
      const depth = parseFloat(item.dataset.depth || '0.1');
      const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
      const img = item.querySelector('img');
      if (img) img.style.transform = `translate3d(0, ${(progress * depth * 90).toFixed(2)}px, 0) scale(1.12)`;
    });
  }

  function onScroll() {
    if (!active || ticking) return;
    ticking = true;
    window.requestAnimationFrame(() => { update(); ticking = false; });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
})();

/* ── Booking Wizard (multi-step service request) ───────────────────────── */
(function () {
  const wizard = document.getElementById('booking-wizard');
  if (!wizard) return;

  const steps = Array.from(wizard.querySelectorAll('.wizard-panel'));
  const stepDots = Array.from(wizard.querySelectorAll('.wizard-step-dot'));
  const stepBars = Array.from(wizard.querySelectorAll('.wizard-step-bar'));
  const progressFill = wizard.querySelector('.wizard-progress-fill');
  const btnBack = wizard.querySelector('[data-wizard-back]');
  const btnNext = wizard.querySelector('[data-wizard-next]');
  const btnSubmit = wizard.querySelector('[data-wizard-submit]');
  const statusEl = wizard.querySelector('.wizard-status');
  const form = wizard.querySelector('#booking-form');

  const SERVICES = {
    'emergency-roadside': '24/7 Emergency Roadside Assistance',
    'diesel-repair': 'Mobile Diesel & Auto Repair',
    'fleet-maintenance': 'Preventive Maintenance / Fleet Lube',
    'dot-inspection': 'DOT Inspection',
    'rv-repair': 'RV / Motorhome Repair',
    'other': 'Other / General Inquiry'
  };
  const BASE_FEE = 75;       // base dispatch estimate (USD)
  const EMERGENCY_FEE = 150; // emergency response premium (USD)
  const MILEAGE_RATE = 1.5;  // per estimated mile (USD)
  const DEFAULT_MILES = 60;  // assumed distance for estimate display

  let current = 0;

  function showStep(index) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
    stepDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.classList.toggle('done', i < current);
    });
    stepBars.forEach((bar, i) => bar.classList.toggle('done', i < current));
    if (progressFill) progressFill.style.width = `${((current + 1) / steps.length) * 100}%`;
    updateSummary();
  }

  function selected(name) {
    if (name === 'urgency') {
      const checked = wizard.querySelector(`input[name="${name}"]:checked`);
      return checked ? checked.value : '';
    }
    const el = wizard.querySelector(`[name="${name}"]`);
    return el ? el.value : '';
  }

  function setStatus(message, kind) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className = `wizard-status ${kind || ''}`;
    statusEl.style.display = message ? 'block' : 'none';
  }

  function updateSummary() {
    const serviceType = selected('service_type');
    const urgency = selected('urgency');
    const serviceLabel = SERVICES[serviceType] || 'General service request';
    const isEmergency = urgency === 'emergency';
    const subtotal = BASE_FEE + (isEmergency ? EMERGENCY_FEE : 0);
    const mileage = Math.round(DEFAULT_MILES) * MILEAGE_RATE;
    const total = subtotal + mileage;

    const elService = wizard.querySelector('[data-est="service"]');
    const elUrgency = wizard.querySelector('[data-est="urgency"]');
    const elSubtotal = wizard.querySelector('[data-est="subtotal"]');
    const elMileage = wizard.querySelector('[data-est="mileage"]');
    const elTotal = wizard.querySelector('[data-est="total"]');
    if (elService) elService.textContent = serviceLabel;
    if (elUrgency) elUrgency.textContent = isEmergency ? 'Emergency — immediate dispatch' : 'Scheduled service';
    if (elSubtotal) elSubtotal.textContent = `$${subtotal}`;
    if (elMileage) elMileage.textContent = `~${DEFAULT_MILES} mi · $${mileage}`;
    if (elTotal) elTotal.textContent = `~$${total}`;
  }

  // Treat all wizard inputs as wizard changes
  wizard.addEventListener('change', () => { updateSummary(); setStatus('', ''); });

  if (btnBack) btnBack.addEventListener('click', () => showStep(current - 1));
  if (btnNext) btnNext.addEventListener('click', () => {
    // Validate current step
    const panel = steps[current];
    const required = panel.querySelectorAll('[required]');
    let valid = true;
    required.forEach((field) => {
      if (!field.value.trim()) {
        valid = false;
        field.classList.add('invalid');
        field.setAttribute('aria-invalid', 'true');
      } else {
        field.classList.remove('invalid');
        field.removeAttribute('aria-invalid');
      }
    });
    if (!valid) {
      setStatus('Please fill in the required fields to continue.', 'error');
      return;
    }
    setStatus('', '');
    showStep(current + 1);
  });

  if (btnSubmit) btnSubmit.addEventListener('click', async () => {
    const panel = steps[current];
    const required = panel.querySelectorAll('[required]');
    let valid = true;
    required.forEach((field) => {
      if (!field.value.trim()) { valid = false; field.classList.add('invalid'); }
      else field.classList.remove('invalid');
    });
    if (!valid) {
      setStatus('Please fill in the required fields before submitting.', 'error');
      return;
    }
    const submitBtn = btnSubmit;
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    setStatus('Submitting your service request…', '');
    try {
      const data = new FormData(form);
      const payload = Object.fromEntries(data.entries());
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await res.json().catch(() => ({}));
      if (res.ok && (result.ok || result.success)) {
        setStatus(`Request received — booking #${result.id || result.booking_id || 'received'}. Our dispatch will call you shortly. For emergencies call (850) 740-8081 now.`, 'success');
        wizard.querySelector('.wizard-success').hidden = false;
      } else {
        // Fallback: try Web3Forms if the Function says so
        if (result.fallback) {
          const res2 = await fetch('https://api.web3forms.com/submit', {
            method: 'POST',
            body: new FormData(form)
          });
          if (res2.ok) {
            setStatus('Request received — our dispatch will call you shortly. For emergencies call (850) 740-8081 now.', 'success');
            wizard.querySelector('.wizard-success').hidden = false;
          } else {
            setStatus('We could not submit online. Call dispatch at (850) 740-8081 right now to secure your slot.', 'error');
          }
        } else {
          setStatus((result.message || 'Submission failed. Call dispatch at (850) 740-8081 right now.'), 'error');
        }
      }
    } catch (err) {
      setStatus('Network error — call dispatch at (850) 740-8081 right now to secure your slot.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
    }
  });

  // GPS location helper for step 3
  const gpsBtn = wizard.querySelector('#booking-gps');
  const gpsInput = wizard.querySelector('#booking-location');
  const gpsStatus = wizard.querySelector('#booking-gps-status');
  if (gpsBtn && gpsInput && gpsStatus) {
    gpsBtn.addEventListener('click', () => {
      if (!('geolocation' in navigator)) {
        gpsStatus.textContent = 'Location sharing is not supported by this browser. Please enter your location manually.';
        return;
      }
      gpsBtn.disabled = true;
      gpsBtn.setAttribute('aria-busy', 'true');
      gpsStatus.textContent = 'Requesting your location…';
      navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude, accuracy } = position.coords;
        gpsInput.value = `GPS coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)} (accuracy about ${Math.round(accuracy)} m)`;
        gpsStatus.textContent = 'GPS coordinates added. You can edit this field before submitting.';
        gpsBtn.disabled = false;
        gpsBtn.removeAttribute('aria-busy');
      }, (error) => {
        const messages = {
          1: 'Location permission was denied. You can enter your location manually.',
          2: 'Your location is unavailable right now. Please enter it manually.',
          3: 'Getting your location timed out. Please try again or enter it manually.'
        };
        gpsStatus.textContent = messages[error.code] || 'Could not get your location. Please enter it manually.';
        gpsBtn.disabled = false;
        gpsBtn.removeAttribute('aria-busy');
      }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
    });
  }

  showStep(0);
  updateSummary();
  window.bowdenShowBookingStep = showStep;
})();

/* ── Breakdown triage, booking prefill, and fleet account inquiries ─────── */
(function () {
  const bookingWizard = document.getElementById('booking-wizard');

  function prefillBooking(details) {
    if (!bookingWizard || !details) return false;
    const service = bookingWizard.querySelector('#w_service');
    const vehicle = bookingWizard.querySelector('#w_vehicle');
    const issue = bookingWizard.querySelector('#w_issue');
    const location = bookingWizard.querySelector('#booking-location');
    const urgencyValue = details.urgency || (details.service === 'dot-inspection' ? 'scheduled' : 'emergency');
    const urgency = bookingWizard.querySelector(`input[name="urgency"][value="${urgencyValue}"]`);

    if (urgency) urgency.checked = true;
    if (service && details.service) service.value = details.service;
    if (vehicle && details.vehicle) vehicle.value = details.vehicle;
    if (issue && details.notes) issue.value = details.notes;
    if (location && details.location) location.value = details.location;

    bookingWizard.querySelectorAll('.invalid[aria-invalid="true"]').forEach((field) => {
      field.classList.remove('invalid');
      field.removeAttribute('aria-invalid');
    });
    const successMessage = bookingWizard.querySelector('.wizard-success');
    if (successMessage) successMessage.hidden = true;
    if (typeof window.bowdenShowBookingStep === 'function') window.bowdenShowBookingStep(0);
    bookingWizard.dispatchEvent(new Event('change', { bubbles: true }));
    bookingWizard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      if (service) service.focus({ preventScroll: true });
    }, 350);
    return true;
  }

  window.bowdenPrefillBooking = prefillBooking;
  if (bookingWizard) {
    const params = new URLSearchParams(window.location.search);
    if (params.has('triage_service')) {
      prefillBooking({
        urgency: params.get('triage_urgency') || '',
        service: params.get('triage_service') || '',
        vehicle: params.get('triage_vehicle') || '',
        location: params.get('triage_location') || '',
        notes: params.get('triage_notes') || ''
      });
    }
  }

  const rigs = {
    semi: { label: 'Class 8 Semi', vehicle: 'Semi-truck / Commercial diesel' },
    medium: { label: 'Box / Medium Duty', vehicle: 'Fleet vehicle' },
    rv: { label: 'RV / Motorhome', vehicle: 'RV / Motorhome' },
    equipment: { label: 'Heavy Equipment', vehicle: 'Heavy equipment (skid steer, etc.)' }
  };
  const symptoms = {
    electrical: {
      label: 'Won’t Start / Electrical', service: 'diesel-repair', urgency: 'emergency',
      tier: 'Mobile Electrical Diagnostics', note: 'Best starting point for a no-start, charging, or electrical concern.',
      gear: 'Diagnostic scanner, multimeter, battery and starting-system test equipment, and common electrical service tools.'
    },
    brakes: {
      label: 'Air Brake / Chassis', service: 'emergency-roadside', urgency: 'emergency',
      tier: 'Roadside Safety Assessment', note: 'If the brake or chassis issue affects safe operation, do not continue driving; call dispatch.',
      gear: 'Air-system diagnostic tools, chassis inspection equipment, and mobile repair tooling appropriate to the reported concern.'
    },
    engine: {
      label: 'Engine / Derate / Emissions', service: 'diesel-repair', urgency: 'emergency',
      tier: 'Mobile Diesel Diagnostics', note: 'A scan and symptom review help determine the next repair step.',
      gear: 'Heavy-duty diagnostic scanner, electrical test equipment, and common engine and emissions service tools.'
    },
    tire: {
      label: 'Tire / Wheel Hub', service: 'emergency-roadside', urgency: 'emergency',
      tier: 'Roadside Tire & Wheel Assessment', note: 'Dispatch will confirm wheel, tire, and roadside service availability for your location.',
      gear: 'Mobile tire and wheel service tooling, lifting equipment, and inspection tools matched to the vehicle and access conditions.'
    },
    ac: {
      label: 'A/C / MVAC', service: 'diesel-repair', urgency: 'scheduled',
      tier: 'Mobile MVAC / HVAC Service', note: 'MVAC-certified technicians can diagnose HVAC concerns and discuss a service window.',
      gear: 'MVAC service and leak-check equipment, HVAC diagnostic tools, and temperature and electrical test instruments.'
    },
    dot: {
      label: 'DOT Inspection', service: 'dot-inspection', urgency: 'scheduled',
      tier: 'Scheduled DOT Inspection', note: 'Choose a scheduled inspection; dispatch will confirm inspector availability and scope.',
      gear: 'Inspection checklists, lighting and brake inspection tools, and documentation for the requested inspection.'
    }
  };
  const corridors = {
    youngstown: { label: 'Youngstown / Hwy 231', location: 'Youngstown / Hwy 231 corridor', eta: '30–60 minutes' },
    'panama-city': { label: 'Panama City / PCB', location: 'Panama City / Panama City Beach', eta: '45–90 minutes' },
    marianna: { label: 'Marianna / I-10', location: 'Marianna / I-10 corridor', eta: '60–120 minutes' },
    chipley: { label: 'Chipley / DeFuniak', location: 'Chipley / DeFuniak Springs corridor', eta: '60–120 minutes' },
    'port-st-joe': { label: 'Port St. Joe / Apalachicola', location: 'Port St. Joe / Apalachicola corridor', eta: '60–120 minutes' }
  };

  document.querySelectorAll('[data-triage-form]').forEach((form) => {
    const root = form.closest('.triage-card');
    const rigInput = form.querySelector('[data-triage-rig]');
    const symptomInput = form.querySelector('[data-triage-symptom]');
    const corridorInput = form.querySelector('[data-triage-corridor]');
    const prefillButton = root && root.querySelector('[data-triage-prefill]');
    if (!root || !rigInput || !symptomInput || !corridorInput || !prefillButton) return;

    const output = (key) => root.querySelector(`[data-triage-output="${key}"]`);
    function updateTriage() {
      const rig = rigs[rigInput.value];
      const symptom = symptoms[symptomInput.value];
      const corridor = corridors[corridorInput.value];
      const etaEl = output('eta');
      const tierEl = output('tier');
      const tierNoteEl = output('tier-note');
      const gearEl = output('gear');

      if (etaEl) etaEl.textContent = corridor ? `${corridor.eta} · ${corridor.label}` : 'Choose your area to see a planning window';
      if (tierEl) tierEl.textContent = symptom ? symptom.tier : 'Select a symptom for a recommendation';
      if (tierNoteEl) tierNoteEl.textContent = symptom ? symptom.note : 'For an active roadside emergency, call dispatch now.';
      if (gearEl) gearEl.textContent = symptom ? symptom.gear : 'Choose a symptom to view a relevant starting kit';
      prefillButton.disabled = !(rig && symptom && corridor);
    }

    form.addEventListener('change', updateTriage);
    prefillButton.addEventListener('click', () => {
      const rig = rigs[rigInput.value];
      const symptom = symptoms[symptomInput.value];
      const corridor = corridors[corridorInput.value];
      if (!rig || !symptom || !corridor) return;
      const notes = `Reported symptom: ${symptom.label}. Rig category: ${rig.label}. Nearest corridor/town: ${corridor.label}. Dispatch to confirm response time and service availability.`;
      const details = {
        urgency: symptom.urgency,
        service: symptom.service,
        vehicle: rig.vehicle,
        location: corridor.location,
        notes
      };
      if (bookingWizard && typeof window.bowdenPrefillBooking === 'function') {
        window.bowdenPrefillBooking(details);
        return;
      }
      const params = new URLSearchParams({
        triage_urgency: details.urgency,
        triage_service: details.service,
        triage_vehicle: details.vehicle,
        triage_location: details.location,
        triage_notes: details.notes
      });
      window.location.assign(`/contact.html?${params.toString()}#booking-wizard`);
    });
    updateTriage();
  });
})();

(function () {
  const form = document.getElementById('fleet-account-form');
  if (!form) return;
  const unitCountInput = document.getElementById('fleet-units');
  const tierFeedback = document.getElementById('fleet-tier-feedback');
  const status = document.getElementById('fleet-form-status');
  const submitButton = document.getElementById('fleet-submit');
  const tierCards = Array.from(document.querySelectorAll('[data-fleet-tier-card]'));
  const tierNames = {
    owner: 'Single-Truck Owner-Operator',
    regional: 'Regional Fleet (2–10 Rigs)',
    enterprise: 'Commercial Enterprise (10+ Rigs)'
  };
  function selectedTier() {
    const count = Math.max(1, Number.parseInt(unitCountInput.value, 10) || 1);
    if (count === 1) return 'owner';
    if (count <= 10) return 'regional';
    return 'enterprise';
  }
  function updateFleetTier() {
    if (!unitCountInput) return;
    const tier = selectedTier();
    if (tierFeedback) tierFeedback.textContent = `Suggested program: ${tierNames[tier]}`;
    tierCards.forEach((card) => card.classList.toggle('is-recommended', card.dataset.fleetTierCard === tier));
  }
  if (unitCountInput) {
    unitCountInput.addEventListener('input', updateFleetTier);
    unitCountInput.addEventListener('change', updateFleetTier);
    updateFleetTier();
  }
  function setFleetStatus(message, kind) {
    if (!status) return;
    status.textContent = message || '';
    status.className = `fleet-form-response ${kind || ''}`;
    status.style.display = message ? 'block' : 'none';
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const company = String(data.get('company') || '').trim();
    const contactName = String(data.get('contact_name') || '').trim();
    const units = Math.max(1, Number.parseInt(String(data.get('fleet_units') || '1'), 10) || 1);
    const operation = String(data.get('fleet_type') || '').trim();
    const billing = String(data.get('billing_preference') || '').trim();
    const phone = String(data.get('phone') || '').trim();
    const location = String(data.get('location') || '').trim();
    const notes = String(data.get('notes') || '').trim();
    if (!company || !contactName || !phone || !location) {
      setFleetStatus('Please enter your company, contact name, phone number, and primary service location.', 'error');
      return;
    }
    const tier = selectedTier();
    const payload = {
      name: contactName,
      phone,
      email: String(data.get('email') || '').trim(),
      service_type: 'Fleet Account Inquiry',
      urgency: 'scheduled',
      vehicle_type: `${operation} · ${units} unit${units === 1 ? '' : 's'}`,
      vehicle_year_make_model: company,
      location,
      issue_description: [
        `Fleet account application — suggested program: ${tierNames[tier]}.`,
        `Company / organization: ${company}.`,
        `Fleet type: ${operation}.`,
        `Fleet size: ${units} unit${units === 1 ? '' : 's'}.`,
        `Billing preference: ${billing}.`,
        notes ? `Maintenance goals / service needs: ${notes}` : ''
      ].filter(Boolean).join('\n')
    };
    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    setFleetStatus('Sending your fleet account inquiry…', '');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok && (result.ok || result.success)) {
        setFleetStatus(`Inquiry received${result.id ? ` — reference ${result.id}` : ''}. Our team will follow up to discuss your fleet needs.`, 'success');
        form.reset();
        if (unitCountInput) unitCountInput.value = '1';
        updateFleetTier();
      } else {
        setFleetStatus(result.message || result.error || 'We could not submit this inquiry online. Please call (850) 740-8081.', 'error');
      }
    } catch (error) {
      setFleetStatus('Network error. Please call (850) 740-8081 to speak with dispatch.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
    }
  });
})();

/* ── Dispatch Admin, secure booking list, and printable work orders ─────── */
(function () {
  const guard = document.getElementById('dispatch-guard');
  const dashboard = document.getElementById('dispatch-dashboard');
  if (!guard || !dashboard) return;

  const pinInput = document.getElementById('dispatch-pin');
  const pinForm = document.getElementById('dispatch-pin-form');
  const pinError = document.getElementById('dispatch-pin-error');
  const tableBody = document.getElementById('booking-rows');
  const countAll = document.getElementById('count-all');
  const countNew = document.getElementById('count-new');
  const countDispatched = document.getElementById('count-dispatched');
  const countCompleted = document.getElementById('count-completed');
  const filterButtons = Array.from(document.querySelectorAll('.dispatch-filter'));
  const refreshBtn = document.getElementById('dispatch-refresh');
  const status = document.getElementById('dispatch-status');
  const receiptModal = document.getElementById('work-order-modal');
  const receiptDialog = receiptModal && receiptModal.querySelector('.work-order-dialog');
  const receiptForm = document.getElementById('receipt-form');
  const receiptBookingSummary = document.getElementById('receipt-booking-summary');
  const receiptPartsList = document.getElementById('receipt-parts-list');
  const receiptPartTemplate = document.getElementById('receipt-part-template');
  const receiptPrintArea = document.getElementById('receipt-print-area');
  const receiptStatus = document.getElementById('receipt-status');
  const receiptDateInput = document.getElementById('receipt-date');
  const receiptLaborHours = document.getElementById('receipt-labor-hours');
  const receiptHourlyRate = document.getElementById('receipt-hourly-rate');
  const receiptShopSupplies = document.getElementById('receipt-shop-supplies');
  const receiptTechNotes = document.getElementById('receipt-tech-notes');
  let currentFilter = 'all';
  let bookings = [];
  let dispatchPin = '';
  let activeBooking = null;
  let lastReceiptTrigger = null;

  const STATUSES = ['new', 'dispatched', 'completed'];
  const bookingField = (booking, primary, legacy) => booking[primary] || (legacy ? booking[legacy] : '') || '';

  function setStatusMsg(message, kind) {
    if (!status) return;
    status.textContent = message || '';
    status.className = `wizard-status ${kind || ''}`;
    status.style.display = message ? 'block' : 'none';
  }

  function setReceiptStatus(message, kind) {
    if (!receiptStatus) return;
    receiptStatus.textContent = message || '';
    receiptStatus.className = `receipt-status ${kind || ''}`;
    receiptStatus.style.display = message ? 'block' : 'none';
  }

  function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  function render() {
    if (!tableBody) return;
    const filtered = currentFilter === 'all' ? bookings : bookings.filter((booking) => booking.status === currentFilter);
    if (!bookings.length) {
      tableBody.innerHTML = '<tr><td colspan="7" class="dispatch-empty">No bookings yet.</td></tr>';
    } else if (!filtered.length) {
      tableBody.innerHTML = `<tr><td colspan="7" class="dispatch-empty">No bookings with status “${escapeHtml(currentFilter)}”.</td></tr>`;
    } else {
      tableBody.innerHTML = filtered.map((booking) => {
        const service = bookingField(booking, 'service_type', 'service') || '—';
        const vehicle = bookingField(booking, 'vehicle_type', 'vehicle') || '—';
        const date = bookingField(booking, 'preferred_date', 'date') || '—';
        const id = escapeHtml(booking.id);
        return `
          <tr data-id="${id}">
            <td><button type="button" class="booking-id-trigger" data-work-order-for="${id}" aria-label="Open work order for booking ${id}">${id}</button></td>
            <td>${escapeHtml(booking.name || '—')}${booking.phone ? `<br><small>${escapeHtml(booking.phone)}</small>` : ''}</td>
            <td>${escapeHtml(service)}<br><small>${booking.urgency === 'emergency' ? 'EMERGENCY' : 'Scheduled'}</small></td>
            <td>${escapeHtml(vehicle)}<br><small>${escapeHtml(date)}</small></td>
            <td>${escapeHtml(booking.location || '—')}</td>
            <td><span class="status-badge ${escapeHtml(booking.status || 'new')}">${escapeHtml(booking.status || 'new')}</span>
              <select class="status-select" data-status-for="${id}" aria-label="Update status for booking ${id}">
                ${STATUSES.map((value) => `<option value="${value}" ${(booking.status || 'new') === value ? 'selected' : ''}>${value[0].toUpperCase() + value.slice(1)}</option>`).join('')}
              </select></td>
            <td><button type="button" class="btn btn-outline btn-sm work-order-trigger" data-work-order-for="${id}" aria-label="Generate work order and receipt for booking ${id}">Create receipt</button></td>
          </tr>`;
      }).join('');
    }
    const counts = { new: 0, dispatched: 0, completed: 0 };
    bookings.forEach((booking) => { if (counts[booking.status] != null) counts[booking.status]++; });
    if (countAll) countAll.textContent = String(bookings.length);
    if (countNew) countNew.textContent = String(counts.new);
    if (countDispatched) countDispatched.textContent = String(counts.dispatched);
    if (countCompleted) countCompleted.textContent = String(counts.completed);
  }

  async function loadBookings() {
    if (!dispatchPin) return;
    try {
      const response = await fetch('/api/bookings', {
        headers: { 'Accept': 'application/json', 'X-Dispatch-PIN': dispatchPin }
      });
      if (response.status === 401) {
        dispatchPin = '';
        dashboard.hidden = true;
        guard.hidden = false;
        if (pinInput) pinInput.value = '';
        return;
      }
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      bookings = Array.isArray(data.bookings) ? data.bookings : [];
      render();
      setStatusMsg('', '');
    } catch (error) {
      setStatusMsg(`Could not load bookings: ${error.message}. Check the D1 binding or Web3Forms fallback.`, 'error');
    }
  }

  if (tableBody) {
    tableBody.addEventListener('click', (event) => {
      const trigger = event.target.closest('[data-work-order-for]');
      if (!trigger) return;
      const booking = bookings.find((item) => String(item.id) === trigger.dataset.workOrderFor);
      if (booking) openWorkOrder(booking, trigger);
    });

    tableBody.addEventListener('change', async (event) => {
      const select = event.target.closest('.status-select');
      if (!select) return;
      const id = select.dataset.statusFor;
      const newStatus = select.value;
      try {
        const response = await fetch('/api/bookings', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Dispatch-PIN': dispatchPin },
          body: JSON.stringify({ id, status: newStatus })
        });
        if (response.status === 401) {
          dispatchPin = '';
          dashboard.hidden = true;
          guard.hidden = false;
          return;
        }
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const booking = bookings.find((item) => String(item.id) === id);
        if (booking) booking.status = newStatus;
        render();
        setStatusMsg(`Booking #${id} marked as ${newStatus}.`, 'success');
      } catch (error) {
        setStatusMsg(`Failed to update booking #${id}: ${error.message}`, 'error');
      }
    });
  }

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      currentFilter = button.dataset.filter || 'all';
      filterButtons.forEach((item) => item.classList.toggle('active', item === button));
      render();
    });
  });
  if (refreshBtn) refreshBtn.addEventListener('click', loadBookings);

  if (pinForm) {
    pinForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const pin = pinInput ? pinInput.value.trim() : '';
      if (!pin) return;
      if (pinError) pinError.style.display = 'none';
      try {
        const response = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ dispatch_pin: pin, action: 'auth' })
        });
        if (response.ok) {
          dispatchPin = pin;
          guard.hidden = true;
          dashboard.hidden = false;
          await loadBookings();
        } else {
          if (pinError) {
            pinError.textContent = 'Incorrect dispatch PIN.';
            pinError.style.display = 'block';
          }
          if (pinInput) pinInput.focus();
        }
      } catch (error) {
        if (pinError) {
          pinError.textContent = 'Could not verify the dispatch PIN. Try again.';
          pinError.style.display = 'block';
        }
      }
    });
  }

  function localDateValue(date) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }
  function money(value) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
  }
  function numericValue(input) {
    const value = Number.parseFloat(input && input.value);
    return Number.isFinite(value) && value > 0 ? value : 0;
  }
  function receiptLineItems() {
    if (!receiptPartsList) return [];
    return Array.from(receiptPartsList.querySelectorAll('.receipt-part-row')).map((row) => {
      const description = row.querySelector('[data-part-description]');
      const quantity = row.querySelector('[data-part-quantity]');
      const unitPrice = row.querySelector('[data-part-price]');
      const name = description ? description.value.trim() : '';
      const qty = numericValue(quantity);
      const price = numericValue(unitPrice);
      return { name, qty, price, total: Math.round(qty * price * 100) / 100 };
    });
  }
  function calculateReceipt() {
    const laborHours = numericValue(receiptLaborHours);
    const hourlyRate = numericValue(receiptHourlyRate);
    const labor = Math.round(laborHours * hourlyRate * 100) / 100;
    const parts = receiptLineItems().filter((item) => item.name).reduce((sum, item) => sum + item.total, 0);
    const supplies = Math.round(numericValue(receiptShopSupplies) * 100) / 100;
    const total = Math.round((labor + parts + supplies) * 100) / 100;
    const values = {
      'receipt-labor-total': money(labor),
      'receipt-parts-total': money(parts),
      'receipt-supplies-total': money(supplies),
      'receipt-grand-total': money(total)
    };
    Object.entries(values).forEach(([id, value]) => {
      const element = document.getElementById(id);
      if (element) element.textContent = value;
    });
    return { laborHours, hourlyRate, labor, parts, supplies, total, items: receiptLineItems() };
  }
  function addReceiptLineItem(item) {
    if (!receiptPartTemplate || !receiptPartsList) return;
    const fragment = receiptPartTemplate.content.cloneNode(true);
    const row = fragment.querySelector('.receipt-part-row');
    if (item && row) {
      row.querySelector('[data-part-description]').value = item.name || '';
      row.querySelector('[data-part-quantity]').value = item.qty || '1';
      row.querySelector('[data-part-price]').value = item.price || '0';
    }
    receiptPartsList.appendChild(fragment);
    calculateReceipt();
  }

  function openWorkOrder(booking, trigger) {
    if (!receiptModal || !receiptForm || !receiptPartsList) return;
    activeBooking = booking;
    lastReceiptTrigger = trigger || null;
    setReceiptStatus('', '');
    receiptForm.reset();
    receiptPartsList.replaceChildren();
    addReceiptLineItem();
    const dateValue = bookingField(booking, 'preferred_date', 'date');
    if (receiptDateInput) receiptDateInput.value = /^\d{4}-\d{2}-\d{2}$/.test(dateValue) ? dateValue : localDateValue(new Date());
    if (receiptBookingSummary) {
      const details = [
        ['Booking', booking.id || '—'],
        ['Customer', booking.name || '—'],
        ['Phone', booking.phone || '—'],
        ['Service', bookingField(booking, 'service_type', 'service') || '—'],
        ['Vehicle', bookingField(booking, 'vehicle_type', 'vehicle') || '—'],
        ['Location', booking.location || '—']
      ];
      receiptBookingSummary.innerHTML = `<dl>${details.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>`;
    }
    receiptModal.hidden = false;
    document.body.classList.add('receipt-modal-open');
    calculateReceipt();
    const closeButton = receiptModal.querySelector('[data-receipt-close]');
    if (closeButton) closeButton.focus();
    else if (receiptDialog) receiptDialog.focus();
  }

  function formatDisplayDate(value) {
    if (!value) return '—';
    const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' }).format(date);
  }

  function buildPrintableReceipt() {
    if (!activeBooking || !receiptPrintArea || !receiptDateInput || !receiptForm) return false;
    if (!receiptForm.reportValidity()) return false;
    const items = receiptLineItems();
    const incompleteItems = items.some((item) => !item.name && item.total > 0);
    if (incompleteItems) {
      setReceiptStatus('Add a description for each parts/materials line with a charge before printing.', 'error');
      const firstMissing = Array.from(receiptPartsList.querySelectorAll('.receipt-part-row')).find((row) => {
        const description = row.querySelector('[data-part-description]');
        const qty = numericValue(row.querySelector('[data-part-quantity]'));
        const price = numericValue(row.querySelector('[data-part-price]'));
        return !description.value.trim() && qty * price > 0;
      });
      if (firstMissing) firstMissing.querySelector('[data-part-description]').focus();
      return false;
    }
    const totals = calculateReceipt();
    const service = bookingField(activeBooking, 'service_type', 'service') || 'Service';
    const vehicle = bookingField(activeBooking, 'vehicle_type', 'vehicle') || '—';
    const vehicleDetails = bookingField(activeBooking, 'vehicle_year_make_model', 'vehicle_year_make_model');
    const fleetCompany = service === 'Fleet Account Inquiry' ? vehicleDetails : '';
    const vehicleDescription = service === 'Fleet Account Inquiry' ? '' : vehicleDetails;
    const notes = receiptTechNotes ? receiptTechNotes.value.trim() : '';
    const issue = bookingField(activeBooking, 'issue_description', 'issue_description');
    const date = receiptDateInput.value;
    const customer = activeBooking.name || '—';
    const laborQty = totals.laborHours ? `${escapeHtml(totals.laborHours)} hr @ ${money(totals.hourlyRate)}/hr` : 'Labor';
    receiptPrintArea.innerHTML = `
      <header class="receipt-print-header">
        <div><span class="receipt-print-brand">BOWDEN <strong>HEAVY DUTY</strong></span><p>Mobile Truck &amp; RV Repair · Florida Panhandle</p></div>
        <div class="receipt-print-contact"><strong>24/7 Dispatch</strong><br>(850) 740-8081<br>bowdenheavyduty@outlook.com<br>748 Greyhound Ln, Youngstown, FL 32466</div>
      </header>
      <div class="receipt-print-title-row"><div><p class="receipt-print-kicker">CUSTOMER COPY · DOT / MAINTENANCE RECORD</p><h1>Work Order &amp; Service Receipt</h1></div><div class="receipt-print-number"><span>Work order</span><strong>${escapeHtml(activeBooking.id || '—')}</strong></div></div>
      <section class="receipt-print-section"><h2>Customer &amp; service</h2><div class="receipt-print-grid">
        <div><span>Customer / company</span><strong>${escapeHtml(fleetCompany ? `${customer} · ${fleetCompany}` : customer)}</strong></div><div><span>Phone</span><strong>${escapeHtml(activeBooking.phone || '—')}</strong></div>
        <div><span>Email</span><strong>${escapeHtml(activeBooking.email || '—')}</strong></div><div><span>Service date</span><strong>${escapeHtml(formatDisplayDate(date))}</strong></div>
        <div><span>Service type</span><strong>${escapeHtml(service)}</strong></div><div><span>Vehicle</span><strong>${escapeHtml(vehicleDescription || vehicle)}</strong></div>
        <div><span>Unit / fleet number</span><strong>${escapeHtml(document.getElementById('receipt-unit').value || '—')}</strong></div><div><span>VIN / serial number</span><strong>${escapeHtml(document.getElementById('receipt-vin').value || '—')}</strong></div>
        <div><span>Odometer / hours</span><strong>${escapeHtml(document.getElementById('receipt-odometer').value || '—')}</strong></div><div><span>Service location</span><strong>${escapeHtml(activeBooking.location || '—')}</strong></div>
      </div></section>
      <section class="receipt-print-section"><h2>Reported concern</h2><p class="receipt-print-notes">${escapeHtml(issue || 'No concern details provided.').replace(/\n/g, '<br>')}</p></section>
      <section class="receipt-print-section"><h2>Work performed &amp; materials</h2><p class="receipt-print-notes">${escapeHtml(notes || 'No technician notes entered.').replace(/\n/g, '<br>')}</p>
        <table class="receipt-print-table"><thead><tr><th>Description</th><th>Qty / Rate</th><th>Unit price</th><th>Amount</th></tr></thead><tbody>
          <tr><td>Labor</td><td>${laborQty}</td><td>${money(totals.hourlyRate)}</td><td>${money(totals.labor)}</td></tr>
          ${totals.items.filter((item) => item.name).map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.qty)}</td><td>${money(item.price)}</td><td>${money(item.total)}</td></tr>`).join('')}
          <tr><td>Shop supplies</td><td>—</td><td>—</td><td>${money(totals.supplies)}</td></tr>
        </tbody></table>
      </section>
      <section class="receipt-print-total"><span>Work order total</span><strong>${money(totals.total)}</strong></section>
      <p class="receipt-print-legal">This work order and service record reflects the information entered for this visit. Review charges and vehicle details for accuracy. Retain this document with applicable vehicle maintenance records. Taxes, if applicable, are not included in this calculation.</p>
      <footer class="receipt-print-footer"><span>Bowden Heavy Duty · (850) 740-8081</span><span>Printed ${escapeHtml(formatDisplayDate(localDateValue(new Date())))}</span></footer>`;
    return true;
  }

  function closeWorkOrder() {
    if (!receiptModal || receiptModal.hidden) return;
    receiptModal.hidden = true;
    document.body.classList.remove('receipt-modal-open');
    activeBooking = null;
    if (lastReceiptTrigger && document.contains(lastReceiptTrigger)) lastReceiptTrigger.focus();
  }

  if (receiptModal) {
    receiptModal.addEventListener('click', (event) => {
      if (event.target.closest('[data-receipt-close]')) closeWorkOrder();
    });
    receiptModal.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab' || !receiptDialog) return;
      const focusable = Array.from(receiptDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
        .filter((element) => element.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && !receiptModal.hidden) closeWorkOrder();
    });
  }
  const addPartButton = document.getElementById('receipt-add-part');
  if (addPartButton) addPartButton.addEventListener('click', () => addReceiptLineItem());
  if (receiptPartsList) {
    receiptPartsList.addEventListener('input', calculateReceipt);
    receiptPartsList.addEventListener('click', (event) => {
      const remove = event.target.closest('[data-remove-part]');
      if (!remove) return;
      remove.closest('.receipt-part-row').remove();
      calculateReceipt();
    });
  }
  if (receiptForm) receiptForm.addEventListener('input', calculateReceipt);
  if (receiptForm) receiptForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!buildPrintableReceipt()) return;
    setReceiptStatus('', '');
    window.print();
  });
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
    cards.forEach((card) => {
      let frame = 0;
      card.addEventListener('pointermove', (event) => {
        if (frame) return;
        frame = window.requestAnimationFrame(() => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
          card.style.setProperty('--my', `${event.clientY - rect.top}px`);
          card.classList.add('pointer-lit');
          frame = 0;
        });
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        if (frame) { window.cancelAnimationFrame(frame); frame = 0; }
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
