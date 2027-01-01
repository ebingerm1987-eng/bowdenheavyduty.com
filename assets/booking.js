/* Bowden Heavy Duty — multi-step booking wizard (contact.html only; reads shared WEB3FORMS_* from main.js) */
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
  const serviceField = wizard.querySelector('[name="service_type"]');

  // Lockout-page requests arrive with a safe, allow-listed service preselection.
  // Leave urgency, vehicle, location, and contact details for the customer to choose.
  if (serviceField && window.location && window.location.search) {
    const requestedService = new URLSearchParams(window.location.search).get('service');
    const isKnownService = Array.from(serviceField.options || []).some((option) => option.value === requestedService);
    if (requestedService && isKnownService) serviceField.value = requestedService;
  }

  const SERVICES = {
    'emergency-roadside': '24/7 Emergency Roadside Assistance',
    'truck-trailer-lockout': 'Truck & Trailer Lockout Assistance',
    'diesel-repair': 'Mobile Diesel & Auto Repair',
    'electrical-repair': 'Truck Electrical Diagnostics & Repair',
    'egr-repair': 'Truck EGR Diagnostics & Repair',
    'axle-repair': 'Truck Axle & Drivetrain Repair',
    'brake-repair': 'Truck Brake System Repair',
    'hydraulics-repair': 'Mobile Hydraulic Repair',
    'tire-repair': 'Mobile Tire Repair (Trucks, Trailers & RVs)',
    'bus-repair': 'Mobile Bus & Shuttle Repair',
    'oil-change': 'Mobile Oil, Lube & Fluid Service',
    'fleet-maintenance': 'Preventive Maintenance / Fleet Lube',
    'dot-inspection': 'DOT Inspection',
    'rv-repair': 'RV / Motorhome Repair',
    'other': 'Other / General Inquiry'
  };

  let current = 0;

  function showStep(index) {
    current = Math.max(0, Math.min(index, steps.length - 1));
    steps.forEach((step, i) => step.classList.toggle('active', i === current));
    stepDots.forEach((dot, i) => {
      dot.classList.toggle('active', i === current);
      dot.classList.toggle('done', i < current);
      if (i === current) dot.setAttribute('aria-current', 'step');
      else dot.removeAttribute('aria-current');
    });
    stepBars.forEach((bar, i) => bar.classList.toggle('done', i < current));
    if (progressFill) progressFill.style.width = `${((current + 1) / steps.length) * 100}%`;

    // Keep the action bar honest: Back is only useful after step 1, Next only
    // before the last step, and Submit only once the whole form is reachable.
    wizard.dataset.step = String(current);
    const isFirst = current === 0;
    const isLast = current === steps.length - 1;
    if (btnBack) {
      btnBack.disabled = isFirst;
      btnBack.setAttribute('aria-disabled', isFirst ? 'true' : 'false');
    }
    if (btnNext) {
      btnNext.hidden = isLast;
      btnNext.setAttribute('aria-hidden', isLast ? 'true' : 'false');
    }
    if (btnSubmit) {
      btnSubmit.hidden = !isLast;
      btnSubmit.setAttribute('aria-hidden', isLast ? 'false' : 'true');
    }
  }

  function focusStepHeading() {
    const heading = steps[current].querySelector('h3');
    if (heading) heading.focus();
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

  // Treat all wizard inputs as wizard changes
  wizard.addEventListener('change', () => {
    setStatus('', '');
    const successMessage = wizard.querySelector('.wizard-success');
    if (successMessage) successMessage.hidden = true;
  });

  if (btnBack) btnBack.addEventListener('click', () => {
    showStep(current - 1);
    setStatus('', '');
    focusStepHeading();
  });
  if (btnNext) btnNext.addEventListener('click', () => {
    // Validate current step
    const panel = steps[current];
    const required = panel.querySelectorAll('[required]');
    let valid = true;
    required.forEach((field) => {
      if (!field.value.trim() || !field.checkValidity()) {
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
      const firstInvalid = panel.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    setStatus('', '');
    showStep(current + 1);
    focusStepHeading();
  });

  if (btnSubmit) btnSubmit.addEventListener('click', async () => {
    if (btnSubmit.disabled) return;
    const panel = steps[current];
    const fields = panel.querySelectorAll('[required], input[type="email"]');
    let valid = true;
    fields.forEach((field) => {
      if (!field.checkValidity() || (field.required && !field.value.trim())) { valid = false; field.classList.add('invalid'); field.setAttribute('aria-invalid', 'true'); }
      else { field.classList.remove('invalid'); field.removeAttribute('aria-invalid'); }
    });
    if (!valid) {
      setStatus('Please check the highlighted fields before submitting.', 'error');
      const firstInvalid = panel.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    const submitBtn = btnSubmit;
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    const successMessage = wizard.querySelector('.wizard-success');
    if (successMessage) successMessage.hidden = true;

    setStatus('Sending your service request…', '');
    try {
      const data = new FormData(form);
      data.set('access_key', WEB3FORMS_ACCESS_KEY);
      data.set('subject', 'New Service Request - Bowden Heavy Duty');
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: data,
        signal: ('AbortSignal' in window && AbortSignal.timeout) ? AbortSignal.timeout(20000) : undefined
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result || result.success !== true) {
        throw new Error('Web3Forms rejected the request');
      }

      setStatus('Your request was sent successfully. Dispatch will review it and follow up. For an emergency, call (850) 740-8081 now.', 'success');
      if (successMessage) successMessage.hidden = false;
    } catch (err) {
      setStatus('We could not confirm your request was sent. Call dispatch at (850) 740-8081, or use the prefilled Text or Email options above to request service and confirm availability.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
    }
  });

  // The wizard uses explicit buttons; prevent Enter from navigating away.
  if (form) form.addEventListener('submit', (event) => event.preventDefault());

  showStep(0);
  // Reveal only after the enhancement is ready. A failed script load must not
  // leave a visible form whose native default submission could expose fields in GET.
  wizard.hidden = false;
})();
