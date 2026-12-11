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

  // Reveal decorative content when available; keep it visible without observer support.
  const fadeEls = document.querySelectorAll('.fade-in, .stagger');
  if ('IntersectionObserver' in window && fadeEls.length) {
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    fadeEls.forEach((element) => fadeObserver.observe(element));
  } else {
    fadeEls.forEach((element) => element.classList.add('visible'));
  }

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

  // Scroll reveal: fade + slide-up (translateY 14px) once on entering the viewport.
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
      revealEls.forEach((element) => element.classList.add('revealed'));
    } else {
      const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
      revealEls.forEach((element) => revealObserver.observe(element));
    }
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

  const prev = slider.querySelector('.reviews-arrow-prev');
  const next = slider.querySelector('.reviews-arrow-next');
  const dotsWrap = slider.querySelector('.reviews-dots');

  // Build dot indicators
  slides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'reviews-dot';
    dot.setAttribute('aria-label', `Go to review ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
  });
  const dots = Array.from(dotsWrap.children);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function visibleCount() {
    // How many slides fit at the current width (1 on mobile, 2 tablet, 3 desktop)
    if (window.matchMedia('(min-width: 1100px)').matches) return 3;
    if (window.matchMedia('(min-width: 768px)').matches) return 2;
    return 1;
  }

  function currentIndex() {
    const idx = Math.round(track.scrollLeft / track.clientWidth);
    return Math.max(0, Math.min(idx, slides.length - 1));
  }

  function goTo(i) {
    const idx = Math.max(0, Math.min(i, slides.length - 1));
    const slideWidth = track.clientWidth;
    track.scrollTo({ left: idx * slideWidth, behavior: prefersReduced ? 'auto' : 'smooth' });
  }

  function updateDots() {
    const idx = currentIndex();
    dots.forEach((dot, i) => dot.classList.toggle('active', i === idx));
  }

  if (prev) prev.addEventListener('click', () => goTo(currentIndex() - 1));
  if (next) next.addEventListener('click', () => goTo(currentIndex() + 1));

  track.addEventListener('scroll', () => {
    window.requestAnimationFrame(updateDots);
  }, { passive: true });

  // Touch / swipe support
  let startX = 0;
  let startScroll = 0;
  track.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    startScroll = track.scrollLeft;
  }, { passive: true });
  track.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) {
      goTo(currentIndex() + (dx < 0 ? 1 : -1));
    }
  }, { passive: true });

  // Keyboard support
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex() - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
  });

  window.addEventListener('resize', () => { goTo(currentIndex()); updateDots(); });
  updateDots();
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
    const el = wizard.querySelector(`input[name="${name}"]`);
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
})();

/* ── Dispatch Admin (PIN-protected booking dashboard) ─────────────────── */
(function () {
  const guard = document.getElementById('dispatch-guard');
  const dashboard = document.getElementById('dispatch-dashboard');
  if (!guard || !dashboard) return;

  const pinInput = document.getElementById('dispatch-pin');
  const pinForm = document.getElementById('dispatch-pin-form');
  const pinError = document.getElementById('dispatch-pin-error');
  const tableBody = document.getElementById('booking-rows');
  const countNew = document.getElementById('count-new');
  const countDispatched = document.getElementById('count-dispatched');
  const countCompleted = document.getElementById('count-completed');
  const filterButtons = Array.from(document.querySelectorAll('.dispatch-filter'));
  const refreshBtn = document.getElementById('dispatch-refresh');
  const status = document.getElementById('dispatch-status');

  const STATUSES = ['new', 'dispatched', 'completed'];
  let currentFilter = 'all';
  let bookings = [];

  function setStatusMsg(msg, kind) {
    if (!status) return;
    status.textContent = msg || '';
    status.className = `wizard-status ${kind || ''}`;
    status.style.display = msg ? 'block' : 'none';
  }

  function escapeHtml(value) {
    const div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  function render() {
    if (!bookings.length) {
      tableBody.innerHTML = `<tr><td colspan="6" class="dispatch-empty">No bookings yet.</td></tr>`;
    } else {
      const filtered = currentFilter === 'all' ? bookings : bookings.filter((b) => b.status === currentFilter);
      if (!filtered.length) {
        tableBody.innerHTML = `<tr><td colspan="6" class="dispatch-empty">No bookings with status “${currentFilter}”.</td></tr>`;
      } else {
        tableBody.innerHTML = filtered.map((b) => `
          <tr data-id="${escapeHtml(b.id)}">
            <td>${escapeHtml(b.id)}</td>
            <td>${escapeHtml(b.name || '—')}${b.phone ? `<br><small>${escapeHtml(b.phone)}</small>` : ''}</td>
            <td>${escapeHtml(b.service || '—')}<br><small>${b.urgency === 'emergency' ? 'EMERGENCY' : 'Scheduled'}</small></td>
            <td>${escapeHtml(b.vehicle || '—')}<br><small>${escapeHtml(b.date || '—')}</small></td>
            <td>${escapeHtml(b.location || '—')}</td>
            <td><span class="status-badge ${escapeHtml(b.status)}">${escapeHtml(b.status)}</span>
              <select class="status-select" data-status-for="${escapeHtml(b.id)}" aria-label="Update status for booking ${escapeHtml(b.id)}">
                ${STATUSES.map((s) => `<option value="${s}" ${b.status === s ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}
              </select></td>
          </tr>`).join('');
      }
    }
    const counts = { new: 0, dispatched: 0, completed: 0 };
    bookings.forEach((b) => { if (counts[b.status] != null) counts[b.status]++; });
    if (countNew) countNew.textContent = counts.new;
    if (countDispatched) countDispatched.textContent = counts.dispatched;
    if (countCompleted) countCompleted.textContent = counts.completed;
  }

  async function loadBookings() {
    try {
      const res = await fetch('/api/bookings', { headers: { 'Accept': 'application/json' } });
      if (res.status === 401) {
        dashboard.hidden = true;
        guard.hidden = false;
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      bookings = Array.isArray(data.bookings) ? data.bookings : [];
      render();
    } catch (err) {
      setStatusMsg(`Could not load bookings: ${err.message}. Check the D1 binding or Web3Forms fallback.`, 'error');
    }
  }

  tableBody.addEventListener('change', async (e) => {
    const select = e.target.closest('.status-select');
    if (!select) return;
    const id = select.dataset.statusFor;
    const newStatus = select.value;
    try {
      const res = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ id, status: newStatus })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const booking = bookings.find((b) => b.id === id);
      if (booking) booking.status = newStatus;
      render();
      setStatusMsg(`Booking #${id} marked as ${newStatus}.`, 'success');
    } catch (err) {
      setStatusMsg(`Failed to update booking #${id}: ${err.message}`, 'error');
    }
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterButtons.forEach((b) => b.classList.toggle('active', b === btn));
      render();
    });
  });

  if (refreshBtn) refreshBtn.addEventListener('click', loadBookings);

  if (pinForm) {
    pinForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pin = pinInput.value;
      if (!pin) return;
      try {
        const res = await fetch('/api/bookings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ dispatch_pin: pin, action: 'auth' })
        });
        if (res.ok) {
          guard.hidden = true;
          dashboard.hidden = false;
          await loadBookings();
        } else {
          pinError.textContent = 'Incorrect dispatch PIN.';
          pinError.style.display = 'block';
        }
      } catch (err) {
        pinError.textContent = 'Could not verify the dispatch PIN. Try again.';
        pinError.style.display = 'block';
      }
    });
  }
})();
