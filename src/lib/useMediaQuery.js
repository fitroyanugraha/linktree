import { useCallback, useSyncExternalStore } from 'react';

// Same query as the two-column layout in style.css
export const TWO_COLUMNS = '(min-width: 900px), (min-width: 560px) and (orientation: landscape)';

// True while the media query matches. Updates when the window is resized or the phone is turned.
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
