/**
 * Server-side checks for the public "Missing an event?" form.
 *
 * - Honeypot: a hidden field people never see. Submissions that fill it get a
 *   fake success; nothing is saved or emailed.
 * - Type, format and length limits on every field.
 * - A best-effort per-IP limit. It lives in the memory of one server instance,
 *   so it slows a simple flood down but is not a guaranteed rate limit.
 */

/** Name of the hidden spam-trap field in the submission form. */
export const HONEYPOT_FIELD = 'company_url';

/** Maximum length per text field. */
const LIMITS: Record<string, number> = {
  submitter_name: 100,
  submitter_email: 200,
  event_name: 200,
  start_date: 10,
  end_date: 10,
  location: 200,
  country: 100,
  venue: 200,
  website_url: 500,
  description: 3000,
  tags: 1000,
  segment: 50,
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export type GuardResult =
  | { ok: true }
  | { ok: false; fakeSuccess: true }
  | { ok: false; fakeSuccess?: false; status: number; error: string };

/** Client IP as reported by the Vercel proxy (first x-forwarded-for entry). */
function clientIp(request: Request): string {
  const fwd = request.headers.get('x-forwarded-for');
  return (fwd ? fwd.split(',')[0] : request.headers.get('x-real-ip') || 'unknown').trim();
}

/** Record a hit for this IP; true if it is over the limit for the window. */
function overLimit(ip: string, now: number): boolean {
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > MAX_PER_WINDOW;
}

/**
 * Validate a parsed submission body before it is saved.
 * @param request the incoming request (used for the client IP)
 * @param body the parsed JSON body
 * @returns ok, a fake success for bots, or an error with HTTP status
 */
export function checkSubmission(request: Request, body: unknown): GuardResult {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'Invalid request' };
  }
  const fields = body as Record<string, unknown>;

  const trap = fields[HONEYPOT_FIELD];
  if (typeof trap === 'string' && trap.trim() !== '') {
    return { ok: false, fakeSuccess: true };
  }

  for (const [key, max] of Object.entries(LIMITS)) {
    const value = fields[key];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'string') {
      return { ok: false, status: 400, error: `Invalid value for ${key}` };
    }
    if (value.length > max) {
      return { ok: false, status: 400, error: `${key} is too long (max ${max} characters)` };
    }
  }

  for (const key of ['start_date', 'end_date']) {
    const value = fields[key];
    if (typeof value === 'string' && value !== '' && !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return { ok: false, status: 400, error: `Invalid date for ${key}` };
    }
  }

  const url = fields.website_url;
  if (typeof url === 'string' && url.trim() !== '' && !/^https?:\/\//i.test(url.trim())) {
    return { ok: false, status: 400, error: 'Website must start with http:// or https://' };
  }

  if (overLimit(clientIp(request), Date.now())) {
    return { ok: false, status: 429, error: 'Too many submissions, please try again later' };
  }

  return { ok: true };
}
