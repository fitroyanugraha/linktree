// Vercel Function: receives an anonymous message and saves it to Google Sheets through SheetDB.
// The SheetDB token is only read here, on the server, so it never reaches the visitor's browser.
import { checkMessage, cleanMessage } from '../src/lib/messageRules.js';

// Stops floods from one connection. Kept generous on purpose: many phones on
// the same mobile operator can share one IP address.
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const recent = new Map();

function isFlooding(ip) {
  const now = Date.now();
  for (const [key, times] of recent) {
    const kept = times.filter((time) => now - time < WINDOW);
    if (kept.length) recent.set(key, kept);
    else recent.delete(key);
  }
  const times = recent.get(ip) ?? [];
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

function isSameSite(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

const reply = (status, body) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

const inJakarta = (locale, options) =>
  new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Jakarta', ...options });

const dateFormat = inJakarta('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const timeFormat = inJakarta('en-GB', { hour: '2-digit', minute: '2-digit' });

export async function POST(request) {
  // The VITE_ names are the old ones. They still work so that nothing breaks
  // on the first deploy, but the new names should replace them (see README).
  const url = process.env.SHEETDB_URL || process.env.VITE_API_URL;
  const token = process.env.SHEETDB_TOKEN || process.env.VITE_BEARER_TOKEN;
  if (!url || !token) {
    console.error('SHEETDB_URL and SHEETDB_TOKEN are not set');
    return reply(503, { error: 'not_configured' });
  }

  if (!isSameSite(request)) return reply(403, { error: 'wrong_site' });

  let body;
  try {
    body = await request.json();
  } catch {
    return reply(400, { error: 'invalid_json' });
  }

  const message = cleanMessage(body?.message);
  const { error } = checkMessage(message);
  if (error) return reply(422, { error });

  const ip = request.headers.get('x-real-ip') ?? 'unknown';
  if (isFlooding(ip)) return reply(429, { error: 'too_many' });

  const now = new Date();
  const target = new URL(url);
  // RAW saves the text as is. Without it, a message starting with "=" would run as a formula.
  target.searchParams.set('mode', 'RAW');

  try {
    const saved = await fetch(target, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        data: { tanggal: dateFormat.format(now), waktu: timeFormat.format(now), message },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!saved.ok) throw new Error(`SheetDB answered ${saved.status}`);
  } catch (problem) {
    console.error('Message not saved:', problem.message);
    return reply(502, { error: 'not_saved' });
  }

  return reply(201, { ok: true });
}
