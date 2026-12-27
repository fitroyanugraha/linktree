import { useRef, useState } from 'react';
import { DAILY_LIMIT, countMessage, messagesLeft } from './dailyLimit';
import { MAX_LENGTH, MIN_LENGTH, checkMessage, cleanMessage } from './messageRules';
import { sendMessage } from './sendMessage';

const NEARLY_FULL = 15; // from here on, show how many characters are left
const MIN_SENDING = 700; // milliseconds, so a fast answer doesn't make the form flash

const pause = (time) => new Promise((resolve) => setTimeout(resolve, time));

const count = (amount, word) => `${amount} ${word}${amount === 1 ? '' : 's'}`;

const PROBLEMS = {
  failed: "It didn't send, but your message is still here.",
  offline: "You're offline. Your message is still here, so try again when you're connected.",
  busy: 'Too many messages right now. Try again in a few minutes.',
};

// The line under the text box, and whether it is a problem (shown in red).
// `pressed` is true once Send was pressed on an invalid message: until then,
// an empty or short message only gets a hint, not an error.
function describe({ status, pressed, length, error, left }) {
  if (status === 'sending') return { text: 'Sending your message' };
  if (status === 'sent') {
    return { text: left > 0 ? `You can send ${left} more today.` : 'That was your last one for today.' };
  }
  if (status === 'limit') {
    return { text: `You've sent ${count(DAILY_LIMIT, 'message')}. Come back tomorrow to write another one.` };
  }
  if (PROBLEMS[status]) return { text: PROBLEMS[status], bad: true };
  if (error === 'long') {
    return { text: `${count(length - MAX_LENGTH, 'character')} too long`, bad: true };
  }
  if (error === 'empty') {
    return pressed
      ? { text: 'Write something first', bad: true }
      : { text: `At least ${MIN_LENGTH} characters` };
  }
  if (error === 'short') {
    const more = `${MIN_LENGTH - length} more to go`;
    return pressed ? { text: `Too short, ${more}`, bad: true } : { text: more };
  }
  const room = MAX_LENGTH - length;
  return { text: room <= NEARLY_FULL ? `${count(room, 'character')} left` : 'Ready to send' };
}

// Everything the message form knows and does. MessageLine (laptop) and
// MessageSheet (phone) only decide what it looks like.
export default function useMessageForm() {
  const fieldRef = useRef(null);
  const isSending = useRef(false);
  const [text, setText] = useState('');
  const [result, setResult] = useState('idle'); // idle, sending, sent, or one of PROBLEMS
  const [pressed, setPressed] = useState(false);

  const left = messagesLeft();
  const status = result === 'idle' && left === 0 ? 'limit' : result;
  const { length, error } = checkMessage(cleanMessage(text));

  const submit = async (event) => {
    event.preventDefault();
    if (isSending.current) return; // one message, however often Send or Enter is pressed
    if (error) {
      setPressed(true);
      fieldRef.current.focus();
      return;
    }
    if (messagesLeft() === 0) {
      setResult('idle'); // shows the daily limit
      return;
    }

    isSending.current = true;
    setResult('sending');
    const [outcome] = await Promise.all([sendMessage(cleanMessage(text)), pause(MIN_SENDING)]);
    isSending.current = false;

    if (outcome === 'sent') {
      countMessage();
      setText('');
    }
    setPressed(false);
    setResult(outcome);
  };

  return {
    status,
    length,
    error,
    hint: describe({ status, pressed, length, error, left }),
    canWriteAnother: status === 'sent' && left > 0,
    isReady: !error, // the Send button is pink, also while sending
    sendLabel: status === 'sending' ? 'Sending' : status in PROBLEMS ? 'Retry' : 'Send',
    submit,

    // Back to an empty form after a message was sent. Keeps the text in every other case.
    startOver: () => {
      setPressed(false);
      if (result === 'sent') setResult('idle');
    },

    // How long the message is, for the line under it (--fill and --min in style.css)
    meter: {
      'data-state': error === 'long' ? 'long' : error ? 'short' : 'ready',
      style: {
        '--fill': `${Math.min(100, (length / MAX_LENGTH) * 100)}%`,
        '--min': `${(MIN_LENGTH / MAX_LENGTH) * 100}%`,
      },
    },

    // Props for the <textarea>
    field: {
      ref: fieldRef,
      id: 'message',
      value: text,
      readOnly: status === 'sending',
      enterKeyHint: 'send',
      onChange: (event) => {
        setText(event.target.value);
        setPressed(false);
        setResult('idle');
      },
      onKeyDown: (event) => {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) submit(event);
      },
    },
  };
}
