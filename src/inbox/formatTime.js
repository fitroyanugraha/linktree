const format = (options) => new Intl.DateTimeFormat('en-GB', options);

const time = format({ hour: '2-digit', minute: '2-digit' });
const day = format({ day: 'numeric', month: 'short' });
const dayAndYear = format({ day: 'numeric', month: 'short', year: 'numeric' });

// "Today, 14:05", "Yesterday, 21:17", "25 Dec, 19:52" or "25 Dec 2025, 19:52"
export function formatTime(iso, now = new Date()) {
  const date = new Date(iso);
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  let name = dayAndYear.format(date);
  if (date.toDateString() === now.toDateString()) name = 'Today';
  else if (date.toDateString() === yesterday.toDateString()) name = 'Yesterday';
  else if (date.getFullYear() === now.getFullYear()) name = day.format(date);

  return `${name}, ${time.format(date)}`;
}
