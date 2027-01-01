/**
 * Bowden Heavy Duty — Bookings API
 * Cloudflare Pages Function (D1-backed, with Web3Forms fallback)
 *
 * Bindings required (see BOOKING-SETUP.md):
 *   - DB   : a Cloudflare D1 database binding (created in the Pages project)
 *   - DISPATCH_PIN : env var used to protect the dispatch dashboard
 *   - WEB3FORMS_ACCESS_KEY : optional server-side fallback key; Web3Forms
 *     requires provider approval, a paid plan, and server-IP allowlisting.
 *
 * If D1 is unavailable, bookings can be forwarded to Web3Forms only when
 * that separately approved fallback is configured.
 *
 * Note: this function is dormant on GitHub Pages (Pages does not run
 * Functions); it is retained for a separate Cloudflare Pages deployment.
 * Cross-origin access is restricted to the two site origins.
 *
 * Endpoints:
 *   GET    /api/bookings (X-Dispatch-PIN header only)                     → list bookings
 *   POST   /api/bookings                                              → create booking (public)
 *   POST   /api/bookings { dispatch_pin, action: "auth" }             → verify dispatch PIN
 *   PATCH  /api/bookings (X-Dispatch-PIN header)                       → update booking status
 */

const WEB3FORMS_URL = 'https://api.web3forms.com/submit';
const MAX_BOOKINGS = 500;

const VALID_STATUSES = ['new', 'dispatched', 'completed'];

/** Constant-time-ish string comparison to avoid timing leaks on the PIN. */
function pinMatches(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Parse a JSON object, returning {} for malformed or non-object bodies. */
async function readJson(request) {
  try {
    const body = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  } catch {
    return {};
  }
}

/** Sanitise and bound a free-text field (strip control characters). */
function cleanText(value, max = 200) {
  if (value == null) return '';
  return String(value).replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, max);
}

/** Generate a short human-friendly booking id. */
function newBookingId() {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `BHD-${ts}-${rand}`;
}

/** Create the bookings table if it does not exist yet. */
async function ensureSchema(db) {
  await db.prepare(
    `CREATE TABLE IF NOT EXISTS bookings (
       id TEXT PRIMARY KEY,
       created_at TEXT NOT NULL,
       status TEXT NOT NULL DEFAULT 'new',
       urgency TEXT,
       service_type TEXT,
       vehicle_type TEXT,
       vehicle_year_make_model TEXT,
       preferred_date TEXT,
       preferred_time TEXT,
       location TEXT,
       name TEXT,
       phone TEXT,
       email TEXT,
       issue_description TEXT,
       updated_at TEXT
     )`
  ).run();
}

/** Persist a booking into D1. */
async function saveBooking(db, booking) {
  await ensureSchema(db);
  await db.prepare(
    `INSERT INTO bookings (
       id, created_at, status, urgency, service_type, vehicle_type,
       vehicle_year_make_model, preferred_date, preferred_time, location,
       name, phone, email, issue_description, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    booking.id,
    booking.created_at,
    booking.status,
    booking.urgency,
    booking.service_type,
    booking.vehicle_type,
    booking.vehicle_year_make_model,
    booking.preferred_date,
    booking.preferred_time,
    booking.location,
    booking.name,
    booking.phone,
    booking.email,
    booking.issue_description,
    booking.updated_at
  );
}

/** List bookings newest-first, capped for safety. */
async function listBookings(db) {
  await ensureSchema(db);
  const result = await db.prepare(
    `SELECT id, created_at, status, urgency, service_type, vehicle_type,
            vehicle_year_make_model, preferred_date, preferred_time, location,
            name, phone, email, issue_description
     FROM bookings
     ORDER BY created_at DESC
     LIMIT ?`
  ).bind(MAX_BOOKINGS).all();
  return result;
}

/** Update a booking's status. */
async function updateBooking(db, id, status) {
  await ensureSchema(db);
  const result = await db.prepare(
    `UPDATE bookings SET status = ?, updated_at = ? WHERE id = ?`
  ).bind(status, new Date().toISOString(), id).run();
  return result.changes > 0;
}

/**
 * Fallback path: forward the booking to Web3Forms so nothing is lost when
 * the D1 binding is not configured yet.
 */
async function forwardToWeb3Forms(payload, env) {
  const accessKey = env && typeof env.WEB3FORMS_ACCESS_KEY === 'string'
    ? env.WEB3FORMS_ACCESS_KEY.trim()
    : '';
  if (!accessKey) {
    return { ok: false, fallback: false, message: 'No D1 binding and no Web3Forms access key configured.' };
  }
  try {
    const submission = {
      access_key: accessKey,
      subject: 'New 24/7 Service Request - Bowden Heavy Duty',
    };
    for (const [key, value] of Object.entries(payload)) {
      if (value == null || value === '') continue;
      submission[key] = String(value);
    }
    const res = await fetch(WEB3FORMS_URL, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(submission),
    });
    const result = await res.json().catch(() => null);
    // Web3Forms can return HTTP 200 with success: false. Only an explicit
    // successful response may be reported as a confirmed booking.
    if (res.ok && result && result.success === true) {
      return { ok: true, fallback: true, message: 'Booking received via Web3Forms fallback.' };
    }
    return { ok: false, fallback: true, message: 'Web3Forms fallback submission failed.' };
  } catch (err) {
    return { ok: false, fallback: true, message: 'Web3Forms fallback error.' };
  }
}

/**
 * Main handler.
 * @param {Request} request
 * @param {{ env: Record<string, unknown> }} ctx
 */
export default async function handler(request, ctx) {
  const env = ctx && ctx.env ? ctx.env : {};
  const db = env.DB;
  const method = (request.method || 'GET').toUpperCase();

  // Same-origin API in production; permit cross-origin reads only from the
  // canonical site origin instead of wildcarding the world.
  const ALLOWED_ORIGINS = new Set([
    'https://bowdenheavyduty.com', // apex is the only origin; www 301-redirects here
  ]);
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://bowdenheavyduty.com';
  const corsHeaders = {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept, X-Dispatch-PIN',
    'Vary': 'Origin',
  };

  if (method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // ── Dispatch PIN authentication (GET list / PATCH update) ──────────────
  if (method === 'GET' || method === 'PATCH') {
    // Header-only dispatch PIN — never accept it via query string (leaks via logs/history).
    const providedPin = request.headers.get('X-Dispatch-PIN') || '';
    const expectedPin = env.DISPATCH_PIN ? String(env.DISPATCH_PIN) : '';
    if (!expectedPin || !pinMatches(providedPin, expectedPin)) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Unauthorized. Provide the dispatch PIN.' }),
        { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    if (method === 'GET') {
      try {
        if (!db) throw new Error('D1 binding (DB) is not configured.');
        const bookings = await listBookings(db);
        return new Response(
          JSON.stringify({ ok: true, bookings }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Booking storage unavailable.', detail: String(err.message || err) }),
          { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }
    }

    // PATCH — update status
    try {
      const body = await readJson(request);
      const id = cleanText(body.id, 60);
      const status = cleanText(body.status, 20).toLowerCase();
      if (!id || !VALID_STATUSES.includes(status)) {
        return new Response(
          JSON.stringify({ ok: false, error: 'A booking id and a valid status (new, dispatched, completed) are required.' }),
          { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }
      if (!db) throw new Error('D1 binding (DB) is not configured.');
      const changed = await updateBooking(db, id, status);
      if (!changed) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Booking not found.' }),
          { status: 404, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }
      return new Response(
        JSON.stringify({ ok: true, id, status }),
        { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    } catch (err) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Could not update booking.', detail: String(err.message || err) }),
        { status: 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }
  }

  // ── POST — create booking / verify PIN ────────────────────────────────
  if (method === 'POST') {
    const body = await readJson(request);

    // Special route: dispatch PIN verification (used by the dashboard login).
    if (body.action === 'auth') {
      const expectedPin = env.DISPATCH_PIN ? String(env.DISPATCH_PIN) : '';
      if (pinMatches(cleanText(body.dispatch_pin, 100), expectedPin)) {
        return new Response(
          JSON.stringify({ ok: true, message: 'Dispatch access granted.' }),
          { status: 200, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
        );
      }
      return new Response(
        JSON.stringify({ ok: false, error: 'Incorrect dispatch PIN.' }),
        { status: 401, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    // Public booking creation.
    const name = cleanText(body.name, 120);
    const phone = cleanText(body.phone, 40);
    const serviceType = cleanText(body.service_type, 120);
    const location = cleanText(body.location, 200);
    if (!name || !phone || !serviceType || !location) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Name, phone, service type and location are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    const now = new Date().toISOString();
    const booking = {
      id: newBookingId(),
      created_at: now,
      updated_at: now,
      status: 'new',
      urgency: cleanText(body.urgency, 20),
      service_type: serviceType,
      vehicle_type: cleanText(body.vehicle_type, 120),
      vehicle_year_make_model: cleanText(body.vehicle_year_make_model, 120),
      preferred_date: cleanText(body.preferred_date, 20),
      preferred_time: cleanText(body.preferred_time, 60),
      location,
      name,
      phone,
      email: cleanText(body.email, 120),
      issue_description: cleanText(body.issue_description, 2000),
    };

    if (!db) {
      // Graceful fallback: keep collecting via Web3Forms until D1 is bound.
      const fallback = await forwardToWeb3Forms(booking, env);
      return new Response(
        JSON.stringify(fallback),
        { status: fallback.ok ? 200 : 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }

    try {
      await saveBooking(db, booking);
      return new Response(
        JSON.stringify({ ok: true, id: booking.id, status: booking.status }),
        { status: 201, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    } catch {
      // If D1 is misconfigured at query time, fall back gracefully without
      // exposing storage details or returning contradictory status fields.
      const fallback = await forwardToWeb3Forms(booking, env);
      const result = fallback.ok
        ? fallback
        : { ok: false, fallback: fallback.fallback, error: 'Booking could not be confirmed.' };
      return new Response(
        JSON.stringify(result),
        { status: fallback.ok ? 200 : 503, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
      );
    }
  }

  return new Response(
    JSON.stringify({ ok: false, error: 'Method not allowed.' }),
    { status: 405, headers: { 'Content-Type': 'application/json', ...corsHeaders } }
  );
}
