/* Bowden Heavy Duty — fleet account inquiry form (fleet.html only; reads shared WEB3FORMS_* from main.js) */
/* ── Fleet account inquiry form ───────────────────────────────────────── */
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
    if (submitButton.disabled) return;
    const tier = selectedTier();
    const email = String(data.get('email') || '').trim();
    const summary = [
      `Fleet account application — suggested program: ${tierNames[tier]}.`,
      `Company / organization: ${company}.`,
      `Fleet type: ${operation}.`,
      `Fleet size: ${units} unit${units === 1 ? '' : 's'}.`,
      `Billing preference: ${billing}.`,
      notes ? `Maintenance goals / service needs: ${notes}` : ''
    ].filter(Boolean).join('\n');
    const submission = new FormData();
    submission.set('access_key', WEB3FORMS_ACCESS_KEY);
    submission.set('subject', 'New Fleet Account Inquiry - Bowden Heavy Duty');
    submission.set('name', contactName);
    submission.set('phone', phone);
    if (email) submission.set('email', email);
    submission.set('company', company);
    submission.set('service_type', 'Fleet Account Inquiry');
    submission.set('suggested_program', tierNames[tier]);
    submission.set('urgency', 'scheduled');
    submission.set('fleet_type', operation);
    submission.set('fleet_units', String(units));
    submission.set('vehicle_type', `${operation} · ${units} unit${units === 1 ? '' : 's'}`);
    submission.set('billing_preference', billing);
    submission.set('location', location);
    submission.set('issue_description', summary);
    submitButton.disabled = true;
    submitButton.setAttribute('aria-busy', 'true');
    setFleetStatus('Sending your fleet account inquiry…', '');
    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: submission,
        signal: ('AbortSignal' in window && AbortSignal.timeout) ? AbortSignal.timeout(20000) : undefined
      });
      const result = await response.json().catch(() => null);
      if (response.ok && result && result.success === true) {
        setFleetStatus('Your fleet inquiry was sent successfully. Our team will follow up to discuss your fleet needs. For an active emergency, call (850) 740-8081 now.', 'success');
        form.reset();
        if (unitCountInput) unitCountInput.value = '1';
        updateFleetTier();
      } else {
        setFleetStatus('We could not confirm your fleet inquiry was sent. Call dispatch at (850) 740-8081 to discuss a fleet account.', 'error');
      }
    } catch (error) {
      setFleetStatus('We could not confirm your fleet inquiry was sent. Call dispatch at (850) 740-8081 to speak with dispatch.', 'error');
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
    }
  });

  // Keep the native form hidden until its submit handler is installed. This
  // prevents a script-load failure from turning an inquiry into a GET request.
  form.hidden = false;
})();
