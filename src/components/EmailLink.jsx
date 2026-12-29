import { useEffect, useRef, useState } from 'react';
import { EMAIL } from '../data/navLinks';
import { copyText } from '../lib/copyText';

// The browser inside TikTok refuses links that open an email app
const INSIDE_TIKTOK = /musical_ly|trill_|BytedanceWebview|TikTok/i;

// Opens an email to Piter. The address is copied as well, because an email app
// doesn't open everywhere: not on every laptop, and never from inside TikTok.
function EmailLink() {
  const [answer, setAnswer] = useState('');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const press = async (event) => {
    const canOnlyCopy = INSIDE_TIKTOK.test(navigator.userAgent);
    if (canOnlyCopy) event.preventDefault();

    clearTimeout(timer.current);
    if (await copyText(EMAIL)) {
      setAnswer('Email copied');
      timer.current = setTimeout(() => setAnswer(''), 2500);
    } else if (canOnlyCopy) {
      setAnswer(EMAIL); // nothing else works here, so at least show the address
    }
  };

  return (
    <>
      <a
        className="email"
        href={`mailto:${EMAIL}`}
        data-answer={answer ? '' : undefined}
        onClick={press}
      >
        {answer || 'Email me!'}
      </a>
      <span className="sr-only" role="status">
        {answer}
      </span>
    </>
  );
}

export default EmailLink;
