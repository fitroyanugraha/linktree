import { useRef } from 'react';
import { MAX_LENGTH } from '../lib/messageRules';
import useKeyboardInset from '../lib/useKeyboardInset';
import { Alert, Bubble, Close, Star } from './Icons';

// Phone: a button that opens the form in a sheet from the bottom of the screen
function MessageSheet({ form, onToggle }) {
  const { status, hint, length, error, field } = form;
  const isSending = status === 'sending';
  const sheetRef = useRef(null);
  const pressStartedOutside = useRef(false);

  useKeyboardInset(sheetRef);

  const open = () => {
    form.startOver(); // not on closing, so "Sent" stays on the sheet while it goes down
    onToggle(true);
    sheetRef.current.showModal();
    // On a phone, let people see the whole sheet before the keyboard covers half of it
    if (window.matchMedia('(pointer: fine)').matches) field.ref.current?.focus();
  };

  // The sheet goes down first. With reduced motion there is nothing to wait for.
  const close = async () => {
    const sheet = sheetRef.current;
    sheet.dataset.closing = '';
    await Promise.allSettled(sheet.getAnimations().map((animation) => animation.finished));
    sheet.close();
  };

  return (
    <>
      <button type="button" className="button ask" aria-haspopup="dialog" onClick={open}>
        Send me an anonymous message
        <Bubble />
      </button>

      <dialog
        ref={sheetRef}
        className="sheet"
        aria-labelledby="sheet-title"
        onCancel={(event) => {
          event.preventDefault(); // Escape, or the back button on Android
          close();
        }}
        onClose={() => {
          delete sheetRef.current.dataset.closing;
          onToggle(false);
        }}
        onPointerDown={(event) => {
          pressStartedOutside.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget && pressStartedOutside.current) close();
        }}
      >
        <div className="sheet__body">
          {status === 'sent' || status === 'limit' ? (
            <>
              <Star className={status === 'sent' ? 'sheet__star sheet__star--sent' : 'sheet__star'} />
              <h2 id="sheet-title">
                {status === 'sent' ? 'Sent.' : "That's all"}
                <br />
                {status === 'sent' ? 'Thanks for writing.' : 'for today.'}
              </h2>
              <p className="sheet__text">{hint.text}</p>
              <button type="button" className="button button--ink" onClick={close} autoFocus>
                Back to links
              </button>
            </>
          ) : (
            <form data-status={status} onSubmit={form.submit} noValidate>
              <div className="sheet__top">
                <h2 id="sheet-title">
                  Send me an
                  <br />
                  anonymous message
                </h2>
                <button type="button" className="close" aria-label="Close" onClick={close}>
                  <Close />
                </button>
              </div>

              <label className="sheet__text" htmlFor={field.id}>
                I see the text and the time, never your name.
              </label>
              <textarea
                {...field}
                className="field"
                rows="4"
                placeholder="Write something"
                aria-invalid={hint.bad ? 'true' : undefined}
                aria-describedby="message-hint"
              />

              <div className="track" data-bad={hint.bad ? '' : undefined} />
              <div className="hint">
                <p
                  id="message-hint"
                  role="status"
                  className={isSending ? 'sr-only' : undefined} // the button already says so
                  data-bad={hint.bad ? '' : undefined}
                >
                  {hint.bad && <Alert />}
                  {hint.text}
                </p>
                {length > 0 && !isSending && (
                  <span data-bad={error === 'long' ? '' : undefined}>
                    {length}/{MAX_LENGTH}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className={form.isReady ? 'button button--ready' : 'button button--ink'}
                aria-disabled={isSending ? 'true' : undefined}
              >
                {form.sendLabel}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}

export default MessageSheet;
