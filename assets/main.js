/* ============================================
   Bowden Heavy Duty — Main JavaScript
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Mobile nav toggle ────────────────────────────────────────────
  const hamburger = document.querySelector('.hamburger');
  const navLinks  = document.querySelector('.nav-links');

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
    });

    // Close nav when a link is clicked
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
      });
    });

    // Close nav when clicking outside
    document.addEventListener('click', (e) => {
      if (!navLinks.contains(e.target) && !hamburger.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
      }
    });
  }

  // ── Active nav link on scroll (homepage anchor nav) ─────────────
  const sections = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length && navAnchors.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navAnchors.forEach(a => {
            a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px', threshold: 0 });

    sections.forEach(s => observer.observe(s));
  }

  // ── Scroll-triggered fade-in / stagger ─────────────────────────
  const fadeEls = document.querySelectorAll('.fade-in, .stagger');

  if (fadeEls.length) {
    const fadeObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          fadeObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    fadeEls.forEach(el => fadeObserver.observe(el));
  }

  // ── Smooth-scroll for all in-page anchor links ─────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
      const top = target.getBoundingClientRect().top + window.scrollY - headerH - 12;

      window.scrollTo({ top, behavior: 'smooth' });

      // Update URL without jumping
      history.pushState(null, '', targetId);
    });
  });

  // ── Phone / email tap links (prevent default on non-mobile for tracking) ──
  document.querySelectorAll('a[href^="tel:"]').forEach(link => {
    link.addEventListener('click', () => {
      if (navigator.userAgent.indexOf('Mobile') > -1 ||
          navigator.userAgent.indexOf('Android') > -1) {
        // Let mobile handle the call natively
      }
    });
  });

  // ── Form submission handler ──────────────────────────────────────
  const forms = document.querySelectorAll('form[data-form]');

  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const formId   = form.getAttribute('data-form');
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn ? submitBtn.innerHTML : '';

      // Basic validation feedback
      const requiredFields = form.querySelectorAll('[required]');
      let allValid = true;

      requiredFields.forEach(field => {
        if (!field.value.trim()) {
          field.style.borderColor = 'var(--red)';
          allValid = false;
        } else {
          field.style.borderColor = '';
        }
      });

      if (!allValid) {
        if (submitBtn) {
          submitBtn.innerHTML = 'Please fill in all required fields';
          submitBtn.disabled = false;
          setTimeout(() => { submitBtn.innerHTML = originalText; }, 2500);
        }
        return;
      }

      // Submitting state
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending…';
      }

      // Gather form data
      const formData = new FormData(form);
      const data = {};
      formData.forEach((val, key) => { data[key] = val; });

      // In production, replace this fetch with your real endpoint.
      // Example: fetch('/api/contact', { method:'POST', body: JSON.stringify(data) })
      console.log(`[BHD Form ${formId}] Submitting:`, data);

      // Simulated success — replace with real API call
      setTimeout(() => {
        if (formId === 'service-request') {
          window.location.href = '/thanks.html';
        } else if (formId === 'career-inquiry') {
          window.location.href = '/thanks.html?type=career';
        } else {
          // Show inline success for other forms
          const msg = document.createElement('div');
          msg.style.cssText = 'padding:1rem;background:#22c55e22;border:1px solid #22c55e;border-radius:8px;color:#22c55e;font-weight:700;margin-top:1rem;text-align:center;';
          msg.textContent = '✓ Message sent. We\'ll get back to you shortly.';
          form.querySelector('.form-submit-row').appendChild(msg);
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
          }
        }
      }, 800);
    });
  });

  // ── Service area tag click (scrolls to contact) ────────────────
  document.querySelectorAll('.service-area-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      const contact = document.getElementById('contact');
      if (contact) {
        const headerH = 72;
        const top = contact.getBoundingClientRect().top + window.scrollY - headerH - 12;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ── Keyboard accessibility: Escape closes mobile nav ────────────
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navLinks && navLinks.classList.contains('open')) {
      navLinks.classList.remove('open');
      if (hamburger) hamburger.classList.remove('open');
    }
  });

  // ── Prevent default browser behavior on form reset buttons ──────
  // (no-op, just clarity)
});
