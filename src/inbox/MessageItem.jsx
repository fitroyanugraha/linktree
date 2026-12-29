import { useEffect, useRef } from 'react';
import { Trash } from '../components/Icons';
import { formatTime } from './formatTime';

const READING_TIME = 1000; // a new message counts as read after this long on the screen

function MessageItem({ message, isDeleted, isRestored, onSeen, onDelete, onUndo }) {
  const { id, text, sentAt, isNew } = message;
  const itemRef = useRef(null);

  useEffect(() => {
    if (!isNew) return undefined;
    let timer;
    const observer = new IntersectionObserver(
      ([entry]) => {
        clearTimeout(timer);
        if (!entry.isIntersecting) return;
        timer = setTimeout(() => {
          observer.disconnect();
          onSeen(id);
        }, READING_TIME);
      },
      { threshold: 0.6 },
    );
    observer.observe(itemRef.current);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [id, isNew, onSeen]);

  // The button that was pressed is replaced each time, so the new one takes over the keyboard focus
  return (
    <li className={isDeleted ? 'message message--deleted' : 'message'} ref={itemRef}>
      {isDeleted ? (
        <>
          <span role="status">Deleted</span>
          <button type="button" className="text-button text-button--main" onClick={() => onUndo(message)} autoFocus>
            Undo
          </button>
        </>
      ) : (
        <>
          <p id={`message-${id}`} className="message__text" data-new={isNew ? '' : undefined}>
            {isNew && <span className="sr-only">New: </span>}
            {text}
          </p>
          <time dateTime={sentAt}>{formatTime(sentAt)}</time>
          <button
            type="button"
            className="message__delete"
            aria-label="Delete"
            aria-describedby={`message-${id}`}
            onClick={() => onDelete(message)}
            autoFocus={isRestored}
          >
            <Trash />
          </button>
        </>
      )}
    </li>
  );
}

export default MessageItem;
