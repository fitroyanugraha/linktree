import { useEffect, useRef } from 'react';
import { Star } from '../components/Icons';
import Photo from '../components/Photo';
import useMediaQuery, { TWO_COLUMNS } from '../lib/useMediaQuery';
import MessageItem from './MessageItem';

function describe({ view, messages, unread }) {
  if (view === 'loading') return 'Loading';
  if (view === 'failed') return "Couldn't load your messages";
  if (messages.length === 0) return 'No messages yet';
  return unread > 0 ? `${unread} new` : 'Nothing new';
}

// The messages, newest first. New ones are white, the ones Piter has seen before are grey.
function MessageList({ inbox }) {
  const { view, messages, problem } = inbox;
  const hasRoom = useMediaQuery(TWO_COLUMNS);
  const titleRef = useRef(null);

  // The login form is gone now, so move the keyboard focus to what replaced it
  useEffect(() => titleRef.current.focus(), []);

  return (
    <main className="inbox">
      {hasRoom && <Photo home />}

      <div className="inbox__main">
        {!hasRoom && (
          <a className="inbox__star" href="/" aria-label="Back to the links">
            <Star />
          </a>
        )}
        <h1 ref={titleRef} tabIndex="-1">
          Messages
        </h1>
        <p className="inbox__status" role="status" data-bad={problem ? '' : undefined}>
          {problem || describe(inbox)}
        </p>
        <button type="button" className="text-button inbox__leave" onClick={inbox.leave}>
          Log out
        </button>

        <div className="inbox__messages" data-loading={view === 'loading' ? '' : undefined}>
          {view === 'failed' && (
            <button type="button" className="text-button text-button--main" onClick={inbox.load}>
              Try again
            </button>
          )}
          {view === 'list' && messages.length === 0 && (
            <p className="inbox__empty">When someone writes to you, it shows up here.</p>
          )}
          <ul>
            {messages.map((message) => (
              <MessageItem
                key={message.id}
                message={message}
                isDeleted={message.id === inbox.deletedId}
                isRestored={message.id === inbox.restoredId}
                onSeen={inbox.markRead}
                onDelete={inbox.remove}
                onUndo={inbox.undo}
              />
            ))}
          </ul>
          {view === 'list' && inbox.hasMore && (
            <button type="button" className="text-button text-button--main" onClick={inbox.loadOlder}>
              Show older messages
            </button>
          )}
        </div>
      </div>
    </main>
  );
}

export default MessageList;
