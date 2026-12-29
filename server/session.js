// Who may read the messages. There is one password, INBOX_PASSWORD in Vercel. After logging in,
// a browser keeps a random key in a cookie. The database only has a fingerprint of that key,
// made with the password, so a new password logs out every browser at once.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { openDatabase } from './database.js';
import { addressOf } from './http.js';

const MIN_PASSWORD = 12;
const MAX_TRIES = 5;
const DAYS = 30;

// Spaces around it are easy to add by accident, in Vercel or on a phone, so they don't count
const password = () => (process.env.INBOX_PASSWORD ?? '').trim();
const fingerprint = (value) => createHmac('sha256', password()).update(value).digest('base64url');

export const hasPassword = () => password().length >= MIN_PASSWORD;

function isPassword(typed) {
  if (typeof typed !== 'string') return false;
  const key = randomBytes(32); // equal lengths and equal time, whatever was typed
  const digest = (value) => createHmac('sha256', key).update(value).digest();
  return timingSafeEqual(digest(typed.trim()), digest(password()));
}

/* ---------- Cookies ---------- */

// Browsers only accept a __Host- cookie over https, which Vercel always uses. Locally there is none.
const isSecure = (request) => request.headers.get('x-forwarded-proto') === 'https';
const keyCookie = (request) => (isSecure(request) ? '__Host-inbox' : 'inbox');

function cookies(request, key, seconds) {
  const rest = `Max-Age=${seconds}; SameSite=Strict${isSecure(request) ? '; Secure' : ''}`;
  return [
    `${keyCookie(request)}=${key}; Path=/; HttpOnly; ${rest}`,
    // Tells the page that this browser is logged in. It has no value to anyone else.
    `inbox_open=${key ? 1 : ''}; Path=/messages; ${rest}`,
  ];
}

function readKey(request) {
  const name = `${keyCookie(request)}=`;
  const found = (request.headers.get('cookie') ?? '').split('; ').find((part) => part.startsWith(name));
  return found?.slice(name.length);
}

export const noCookies = (request) => cookies(request, '', 0);

/* ---------- Logging in and out ---------- */

// Counts this try first and checks the password after that, so many tries at once don't help
export async function logIn(request, sql, typed) {
  const visitor = fingerprint(addressOf(request));
  const [{ tries, minutes }] = await sql`
    insert into login_attempts as earlier (visitor, tries, resets_at)
    values (${visitor}, 1, now() + interval '15 minutes')
    on conflict (visitor) do update set
      tries = case when earlier.resets_at < now() then 1 else earlier.tries + 1 end,
      resets_at = case
        when earlier.resets_at < now() or earlier.tries < ${MAX_TRIES} then now() + interval '15 minutes'
        else earlier.resets_at
      end
    returning tries, ceil(extract(epoch from resets_at - now()) / 60)::integer as minutes
  `;
  if (tries > MAX_TRIES) return { minutes };
  if (!isPassword(typed)) return tries === MAX_TRIES ? { minutes } : { triesLeft: MAX_TRIES - tries };

  const key = randomBytes(32).toString('base64url');
  await sql.transaction([
    sql`delete from login_attempts where visitor = ${visitor} or resets_at < now()`,
    sql`delete from sessions where expires_at < now()`,
    sql`
      insert into sessions (token, expires_at)
      values (${fingerprint(key)}, now() + make_interval(days => ${DAYS}))
    `,
  ]);
  return { cookies: cookies(request, key, DAYS * 24 * 60 * 60) };
}

// Resolves to the database when this browser is logged in, otherwise to null
export async function openForOwner(request) {
  const key = readKey(request);
  if (!key || !hasPassword()) return null; // a stranger doesn't even wake up the database
  const sql = await openDatabase();
  if (!sql) return null;
  const found = await sql`
    select 1 from sessions where token = ${fingerprint(key)} and expires_at > now()
  `;
  return found.length > 0 ? sql : null;
}

export async function logOut(request, sql) {
  const key = readKey(request);
  if (key) await sql`delete from sessions where token = ${fingerprint(key)}`;
}
