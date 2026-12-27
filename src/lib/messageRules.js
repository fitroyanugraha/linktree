// Message rules shared by the form (browser) and api/message.js (server),
// so both sides always agree on what counts as a valid message.
export const MIN_LENGTH = 20;
export const MAX_LENGTH = 115;

// Invisible characters that can hide or reverse text in the spreadsheet
const INVISIBLE = /[\u200B\u2060\uFEFF\u202A-\u202E\u2066-\u2069]/g;

// Plain text in, plain text out: "&" and "<3" stay exactly as typed
export function cleanMessage(input) {
  return String(input ?? '')
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\n]/gu, ' ') // control characters, except line breaks
    .replace(INVISIBLE, '')
    .replace(/[^\S\n]+/g, ' ') // repeated spaces and tabs
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Expects a cleaned message. An emoji counts as one character, not two.
export function checkMessage(message) {
  const length = Array.from(message).length;
  let error = null;
  if (length === 0) error = 'empty';
  else if (length < MIN_LENGTH) error = 'short';
  else if (length > MAX_LENGTH) error = 'long';
  return { length, error };
}
