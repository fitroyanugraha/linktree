import { useEffect, useRef, useState } from 'react';
import { EMAIL } from '../data/navLinks';
import { copyText } from '../lib/copyText';
import { isInsideTikTok } from '../lib/openInApp';

// Opens an email to Piter. The address is copied as well, because an email app
// doesn't open everywhere: not on every laptop, and never from inside TikTok.
function EmailLink() {
  const [answer, setAnswer] = useState('');
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const press = async (event) => {
    const canOnlyCopy = isInsideTikTok();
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
