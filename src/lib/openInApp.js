// A normal https link already opens the Instagram or TikTok app on Android and in Safari.
// The exception is the browser inside iOS apps (a link tapped in a TikTok or Instagram bio):
// it often keeps https links to itself, so there we try the app first and fall back to the web.
const IOS = /iPhone|iPad|iPod/;
const IN_APP = /Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok/i;
const FALLBACK_DELAY = 900;

export function openInApp(event, { href, appUrl }) {
  const agent = navigator.userAgent;
  if (!appUrl || !IOS.test(agent) || !IN_APP.test(agent)) return;

  event.preventDefault();
  const timer = setTimeout(() => window.location.assign(href), FALLBACK_DELAY);
  // The page goes to the background when the app opens, so the web version isn't needed
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) clearTimeout(timer);
    },
    { once: true },
  );
  window.location.assign(appUrl);
}
