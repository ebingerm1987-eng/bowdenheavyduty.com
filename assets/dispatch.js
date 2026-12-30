/* Bowden Heavy Duty — internal dispatch console (dispatch.html only) */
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
    const closeButton = receiptModal.querySelector('button[data-receipt-close]');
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
        <div><span class="receipt-print-brand">BOWDEN <strong>HEAVY DUTY</strong></span><p>Mobile Heavy-Duty Repair · Florida Panhandle</p></div>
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
    const focusableReceiptControls = () => {
      if (!receiptDialog) return [];
      return Array.from(receiptDialog.querySelectorAll('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
        .filter((element) => element.getClientRects().length > 0);
    };
    receiptModal.addEventListener('click', (event) => {
      if (event.target.closest('[data-receipt-close]')) closeWorkOrder();
    });
    document.addEventListener('keydown', (event) => {
      if (receiptModal.hidden || !receiptDialog) return;
      if (event.key === 'Escape') {
        closeWorkOrder();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = focusableReceiptControls();
      if (!focusable.length) {
        event.preventDefault();
        receiptDialog.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const outside = !receiptDialog.contains(document.activeElement);
      if (outside || (event.shiftKey && document.activeElement === first)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    document.addEventListener('focusin', (event) => {
      if (receiptModal.hidden || !receiptDialog || receiptDialog.contains(event.target)) return;
      const focusable = focusableReceiptControls();
      if (focusable.length) focusable[0].focus();
      else receiptDialog.focus();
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
