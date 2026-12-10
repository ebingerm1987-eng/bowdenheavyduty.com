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
