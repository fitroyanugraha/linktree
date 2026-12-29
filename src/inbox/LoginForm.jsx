import { useRef, useState } from 'react';
import { Alert, Eye, Lock } from '../components/Icons';
import useMediaQuery, { TWO_COLUMNS } from '../lib/useMediaQuery';
import { logIn } from './inboxApi';

const MISSING = {
  DATABASE_URL: 'Not ready yet. Connect a database in Vercel first.',
  INBOX_PASSWORD: 'Not ready yet. Add INBOX_PASSWORD in Vercel, 12 characters or more.',
};

const count = (amount, one, many) => `${amount} ${amount === 1 ? one : many}`;

function explain({ status, triesLeft, minutes, missing }) {
  if (status === 401) return `That's not the password. ${count(triesLeft, 'try', 'tries')} left.`;
  if (status === 429) return `Too many tries. Wait ${count(minutes, 'minute', 'minutes')}, then try again.`;
  if (status === 503) return MISSING[missing];
  return navigator.onLine
    ? "That didn't work. Try again."
    : "You're offline. Try again when you're connected.";
}

function LoginForm({ onLogin }) {
  const fieldRef = useRef(null);
  const [password, setPassword] = useState('');
  const [isShown, setIsShown] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState('');
  const hasRoom = useMediaQuery(TWO_COLUMNS);

  const submit = async (event) => {
    event.preventDefault();
    if (isBusy) return;
    if (!password) {
      setError('Type your password first');
      fieldRef.current.focus();
      return;
    }

    setIsBusy(true);
    setError('');
    const answer = await logIn(password);
    // The form stays busy until the messages are there, and then it is gone
    if (answer.status === 200 && (await onLogin()) !== 401) return;
    setIsBusy(false);
    setError(explain(answer));
  };

  return (
    <form
      className="composer login"
      data-status={isBusy ? 'sending' : undefined}
      onSubmit={submit}
      noValidate
      aria-label="Log in"
    >
      {/* Lets a password manager save the password under a name */}
      <input
        className="sr-only"
        type="text"
        name="username"
        autoComplete="username"
        value="piter"
        readOnly
        tabIndex="-1"
        aria-hidden="true"
      />

      <label className="link__icon" htmlFor="password">
        <Lock />
      </label>
      <input
        ref={fieldRef}
        id="password"
        className="login__field"
        type={isShown ? 'text' : 'password'}
        name="password"
        placeholder="Password"
        aria-label="Password"
        autoComplete="current-password"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck="false"
        enterKeyHint="go"
        autoFocus={hasRoom} // on a phone this would open the keyboard over the page
        value={password}
        readOnly={isBusy}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby="login-hint"
        onChange={(event) => {
          setPassword(event.target.value);
          setError('');
        }}
      />
      <button
        type="button"
        className="login__eye"
        aria-label={isShown ? 'Hide the password' : 'Show the password'}
        onClick={() => setIsShown(!isShown)}
      >
        <Eye isCrossed={isShown} />
      </button>

      <div className="track" data-bad={error ? '' : undefined} />
      <div className="hint">
        <p id="login-hint" role="status" data-bad={error ? '' : undefined}>
          {error && <Alert />}
          {error || 'You stay logged in here for 30 days.'}
        </p>
      </div>

      <button
        type="submit"
        className={password ? 'button button--ready login__button' : 'button login__button'}
        aria-disabled={isBusy ? 'true' : undefined}
      >
        Log in
      </button>
    </form>
  );
}

export default LoginForm;
