// Vercel Function: the messages on /messages. Only answers a browser that is logged in.
import { isSameSite, readJson, reply } from '../server/http.js';
import { noCookies, openForOwner } from '../server/session.js';

const PAGE = 50;

// Runs `answer` for the owner. Everyone else gets 401 and nothing more.
async function forOwner(request, answer) {
  try {
    const sql = await openForOwner(request);
    if (!sql) return reply(401, { error: 'logged_out' }, noCookies(request));
    return await answer(sql);
  } catch (problem) {
    console.error('Inbox failed:', problem.message);
    return reply(502, { error: 'failed' });
  }
}

const isId = (value) => Number.isInteger(value) && value > 0 && value < 2 ** 31;

// The newest messages, or with ?before=<id> the ones before that message
export function GET(request) {
  return forOwner(request, async (sql) => {
    const before = Number(new URL(request.url).searchParams.get('before'));
    const [, rows, [{ unread }]] = await sql.transaction([
      // A deleted message can come back for a day, then it is erased for good
      sql`delete from messages where deleted_at < now() - interval '1 day'`,
      sql`
        select id, body as text, sent_at as "sentAt", read_at is null as "isNew"
        from messages
        where deleted_at is null and id < ${isId(before) ? before : 2 ** 31 - 1}
        order by id desc
        limit ${PAGE + 1}
      `,
      sql`
        select count(*)::integer as unread
        from messages
        where deleted_at is null and read_at is null
      `,
    ]);
    return reply(200, { messages: rows.slice(0, PAGE), hasMore: rows.length > PAGE, unread });
  });
}

const CHANGES = {
  read: (sql, ids) => sql`
    update messages set read_at = now() where id = any(${ids}) and read_at is null
  `,
  delete: (sql, ids) => sql`update messages set deleted_at = now() where id = any(${ids})`,
  restore: (sql, ids) => sql`update messages set deleted_at = null where id = any(${ids})`,
};

// { "change": "read", "ids": [3, 4] }. The other changes are "delete" and "restore".
export function POST(request) {
  if (!isSameSite(request)) return reply(403, { error: 'wrong_site' });

  return forOwner(request, async (sql) => {
    const { change, ids } = (await readJson(request)) ?? {};
    const isKnown = Object.hasOwn(CHANGES, change ?? '');
    if (!isKnown || !Array.isArray(ids) || ids.length > 500 || !ids.every(isId)) {
      return reply(400, { error: 'invalid' });
    }
    await CHANGES[change](sql, ids);
    return reply(200, { ok: true });
  });
}
