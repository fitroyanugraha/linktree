const TIMEOUT = 15_000;

// Asks api/session.js or api/inbox.js. Never throws: `status` is 0 when no answer came back.
async function ask(url, method = 'GET', body) {
  try {
    const response = await fetch(url, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      keepalive: Boolean(body), // still arrives when the page is closed right after
      signal: AbortSignal.timeout(TIMEOUT),
    });
    const answer = await response.json().catch(() => ({}));
    return { ...answer, status: response.status };
  } catch {
    return { status: 0 };
  }
}

export const logIn = (password) => ask('/api/session', 'POST', { password });
export const logOut = () => ask('/api/session', 'DELETE');

// The newest messages, or the ones before the message with this id
export const loadMessages = (before) => ask(before ? `/api/inbox?before=${before}` : '/api/inbox');

// `change` is 'read', 'delete' or 'restore'
export const changeMessages = (change, ids) => ask('/api/inbox', 'POST', { change, ids });

// The server sets this cookie together with the real one, which scripts can't see
export const isLoggedIn = () => document.cookie.split('; ').includes('inbox_open=1');
