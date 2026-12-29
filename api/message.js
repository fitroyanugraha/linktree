// Vercel Function: receives an anonymous message and saves it in the database.
// Only the text and the time are kept: no name, no address, nothing about the visitor.
import { openDatabase } from '../server/database.js';
import { addressOf, isSameSite, readJson, reply } from '../server/http.js';
import { checkMessage, cleanMessage } from '../src/lib/messageRules.js';

// Stops floods from one connection. Kept generous on purpose: many phones on
// the same mobile operator can share one IP address. The addresses only stay in
// memory for ten minutes and are never saved.
const WINDOW = 10 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const recent = new Map();

function isFlooding(address) {
  const now = Date.now();
  for (const [key, times] of recent) {
    const kept = times.filter((time) => now - time < WINDOW);
    if (kept.length) recent.set(key, kept);
    else recent.delete(key);
  }
  const times = recent.get(address) ?? [];
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(address, [...times, now]);
  return false;
}

export async function POST(request) {
  if (!isSameSite(request)) return reply(403, { error: 'wrong_site' });

  const body = await readJson(request);
  if (!body) return reply(400, { error: 'invalid_json' });

  const message = cleanMessage(body.message);
  const { error } = checkMessage(message);
  if (error) return reply(422, { error });

  if (isFlooding(addressOf(request))) return reply(429, { error: 'too_many' });

  try {
    const sql = await openDatabase();
    if (!sql) throw new Error('DATABASE_URL is not set');
    await sql`insert into messages (body) values (${message})`;
  } catch (problem) {
    console.error('Message not saved:', problem.message);
    return reply(502, { error: 'not_saved' });
  }

  return reply(201, { ok: true });
}
