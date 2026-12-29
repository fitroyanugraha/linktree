// Vercel Function: logs in to and out of /messages
import { openDatabase } from '../server/database.js';
import { isSameSite, readJson, reply } from '../server/http.js';
import { hasPassword, logIn, logOut, noCookies } from '../server/session.js';

export async function POST(request) {
  if (!isSameSite(request)) return reply(403, { error: 'wrong_site' });

  try {
    const sql = await openDatabase();
    if (!sql) return reply(503, { error: 'not_ready', missing: 'DATABASE_URL' });
    if (!hasPassword()) return reply(503, { error: 'not_ready', missing: 'INBOX_PASSWORD' });

    const body = await readJson(request);
    const result = await logIn(request, sql, body?.password);
    if (result.cookies) return reply(200, { ok: true }, result.cookies);
    if (result.minutes) return reply(429, { error: 'locked', minutes: result.minutes });
    return reply(401, { error: 'wrong', triesLeft: result.triesLeft });
  } catch (problem) {
    console.error('Not logged in:', problem.message);
    return reply(502, { error: 'failed' });
  }
}

export async function DELETE(request) {
  if (!isSameSite(request)) return reply(403, { error: 'wrong_site' });

  try {
    const sql = await openDatabase();
    if (sql) await logOut(request, sql);
    return reply(200, { ok: true }, noCookies(request));
  } catch (problem) {
    console.error('Not logged out:', problem.message);
    return reply(502, { error: 'failed' });
  }
}
