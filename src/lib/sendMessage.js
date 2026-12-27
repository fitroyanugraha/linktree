const TIMEOUT = 15_000;

// Sends a cleaned message to api/message.js.
// Resolves to 'sent', 'busy' (too many messages), 'offline' or 'failed'. Never throws.
export async function sendMessage(message) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT);

  try {
    const response = await fetch('/api/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
      signal: controller.signal,
    });
    if (response.status === 201) return 'sent';
    return response.status === 429 ? 'busy' : 'failed';
  } catch {
    return navigator.onLine ? 'failed' : 'offline';
  } finally {
    clearTimeout(timer);
  }
}
