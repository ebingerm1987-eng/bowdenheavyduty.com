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
        coverageResult.textContent = 'Please enter a valid five-digit ZIP code.';
        return;
      }
      const coordinates = zipCoordinates[zip];
      if (!coordinates) {
        coverageResult.textContent = 'We do not have an estimate for that ZIP code. Call dispatch at (850) 740-8081 and we’ll confirm availability.';
        return;
      }
      const miles = Math.round(distanceMiles([30.37, -85.54], coordinates));
      if (miles <= 100) {
        coverageResult.dataset.state = 'inside';
        coverageResult.textContent = `This ZIP is approximately ${miles} miles from Youngstown and appears to be within our 100-mile service radius. Call (850) 740-8081 to confirm dispatch availability.`;
      } else {
        coverageResult.dataset.state = 'outside';
        coverageResult.textContent = `This ZIP is approximately ${miles} miles from Youngstown, outside our estimated 100-mile radius. Call (850) 740-8081—we may still be able to help.`;
      }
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
