// Small helpers shared by the functions in api/

export function reply(status, body, cookies = []) {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return Response.json(body, { status, headers });
}

// Only accept requests that come from a page on this site
export function isSameSite(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// The JSON a browser sent, or null when it isn't valid JSON
export const readJson = (request) => request.json().catch(() => null);

// Vercel sets this header itself, so a visitor can't fake it
export const addressOf = (request) => request.headers.get('x-real-ip') ?? 'unknown';
