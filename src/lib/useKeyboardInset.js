import { useEffect } from 'react';

// iOS draws the keyboard on top of the page. This lifts the message sheet by the height
// the keyboard covers (--keyboard in style.css) and keeps the Send button in view.
export default function useKeyboardInset(sheetRef) {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return undefined;

    const update = () => {
      const sheet = sheetRef.current;
      if (!sheet?.open) return;
      const zoomed = viewport.scale > 1.01;
      const covered = zoomed ? 0 : window.innerHeight - viewport.height - viewport.offsetTop;
      sheet.style.setProperty('--keyboard', `${Math.max(0, Math.round(covered))}px`);
      if (!zoomed && document.activeElement?.tagName === 'TEXTAREA') {
        sheet.scrollTop = sheet.scrollHeight;
      }
    };

    viewport.addEventListener('resize', update);
    viewport.addEventListener('scroll', update);
    return () => {
      viewport.removeEventListener('resize', update);
      viewport.removeEventListener('scroll', update);
    };
  }, [sheetRef]);
}
