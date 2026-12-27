import { useEffect, useRef, useState } from 'react';
import { MAX_LENGTH } from '../lib/messageRules';
import { Alert, Bubble, SmallStar } from './Icons';

const PLACEHOLDER = 'Send me an anonymous message';

// Laptop: one more line under the links, to write on. It grows while someone types.
function MessageLine({ form }) {
  const { status, hint, length, error, field } = form;
  const doneRef = useRef(null);
  const [isAnother, setIsAnother] = useState(false);
  const isSent = status === 'sent';
  const isSending = status === 'sending';
  const isUntouched = status === 'idle' && length === 0 && !hint.bad;

  // The text box is gone now, so move the keyboard focus to what replaced it
  useEffect(() => {
    if (isSent) doneRef.current.focus();
  }, [isSent]);

  return (
    <form
      className="composer"
      data-status={status}
      data-ready={form.isReady || isSending ? '' : undefined}
      onSubmit={form.submit}
      noValidate
      aria-label="Anonymous message"
    >
      {isSent || status === 'limit' ? (
        <div className="composer__row">
          <SmallStar className={isSent ? 'link__icon composer__star' : 'link__icon'} />
          <p className="composer__done" ref={doneRef} tabIndex="-1">
            {isSent ? 'Sent. Thanks for writing.' : "That's all for today."}
          </p>
          {form.canWriteAnother && (
            <button
              type="button"
              className="composer__button"
              onClick={() => {
                setIsAnother(true); // the new text box gets the focus
                form.startOver();
              }}
            >
              Write another
            </button>
          )}
        </div>
      ) : (
        <div className="composer__row">
          <label className="link__icon" htmlFor={field.id}>
            <Bubble />
          </label>
          <div className="composer__text" data-text={field.value || PLACEHOLDER}>
            <textarea
              {...field}
              rows="1"
              placeholder={PLACEHOLDER}
              autoFocus={isAnother}
              aria-label="Anonymous message"
              aria-invalid={hint.bad ? 'true' : undefined}
              aria-describedby="message-hint"
            />
          </div>
          <button
            type="submit"
            className="composer__button composer__send"
            aria-disabled={isSending ? 'true' : undefined}
          >
            {isSending ? 'Sending' : form.hasFailed ? 'Retry' : 'Send'}
          </button>
        </div>
      )}

      <div className="meter" {...form.meter} data-bad={hint.bad ? '' : undefined} />

      <div className="hint">
        <p
          id="message-hint"
          role="status"
          className={isSending ? 'sr-only' : undefined} // the button already says so
          data-bad={hint.bad ? '' : undefined}
        >
          {hint.bad && <Alert />}
          {isUntouched ? 'I see the text and the time, never your name.' : hint.text}
        </p>
        {(status === 'idle' || form.hasFailed) && !isUntouched && (
          <span data-bad={error === 'long' ? '' : undefined}>
            {length}/{MAX_LENGTH}
          </span>
        )}
      </div>
    </form>
  );
}

export default MessageLine;
