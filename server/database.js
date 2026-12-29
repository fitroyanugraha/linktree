// The messages are kept in a Postgres database at Neon (https://neon.com).
// Vercel fills in DATABASE_URL when the database is connected to the project.
import { neon, neonConfig } from '@neondatabase/serverless';

// Give up after 10 seconds instead of letting a visitor wait forever
neonConfig.fetchFunction = (url, options) =>
  fetch(url, { ...options, signal: AbortSignal.timeout(10_000) });

// Creates the tables the first time. The lock keeps two visitors from doing that at once.
const SETUP = `
  do $$ begin
    perform pg_advisory_xact_lock(2026);

    create table if not exists messages (
      id integer generated always as identity primary key,
      body text not null,
      sent_at timestamptz not null default now(),
      read_at timestamptz,
      deleted_at timestamptz
    );

    create table if not exists sessions (
      token text primary key,
      expires_at timestamptz not null
    );

    create table if not exists login_attempts (
      visitor text primary key,
      tries integer not null,
      resets_at timestamptz not null
    );
  end $$
`;

async function open(url) {
  const sql = neon(url);
  await sql.query(SETUP);
  return sql;
}

let opened;

// Resolves to the function that runs queries, or to null when no database is connected yet
export async function openDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  opened ??= open(url);
  try {
    return await opened;
  } catch (problem) {
    opened = undefined; // try again on the next request
    throw problem;
  }
}
