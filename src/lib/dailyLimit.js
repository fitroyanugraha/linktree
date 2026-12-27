// How many messages this visitor can still send today, remembered in their browser
const KEY = 'linktree:sent';
const configured = Number.parseInt(import.meta.env.VITE_MAX_MESSAGES_PER_DAY, 10);

export const DAILY_LIMIT = configured > 0 ? configured : 2;

// Some in-app browsers block localStorage, so a copy is kept in memory too
let sent = { date: '', count: 0 };

const today = () => new Date().toDateString();

function sentToday() {
  try {
    sent = JSON.parse(localStorage.getItem(KEY)) ?? sent;
  } catch {
    // Keep using the copy in memory
  }
  return sent.date === today() ? sent.count : 0;
}

export const messagesLeft = () => Math.max(0, DAILY_LIMIT - sentToday());

export function countMessage() {
  sent = { date: today(), count: sentToday() + 1 };
  try {
    localStorage.setItem(KEY, JSON.stringify(sent));
  } catch {
    // The copy in memory still counts until the page closes
  }
}
