import { useCallback, useEffect, useRef, useState } from 'react';
import { changeMessages, isLoggedIn, loadMessages, logOut } from './inboxApi';

const STALE = 60_000; // after this long, coming back to the page loads the messages again
const TOGETHER = 400; // messages read within this time are reported to the server in one go

// Everything /messages knows and does. The components only decide what it looks like.
export default function useInbox() {
  const [view, setView] = useState(() => (isLoggedIn() ? 'loading' : 'login')); // or 'list', 'failed'
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [deletedId, setDeletedId] = useState(null); // shown as "Deleted" with an Undo button
  const [restoredId, setRestoredId] = useState(null);
  const [problem, setProblem] = useState('');
  const loadedAt = useRef(0);
  const seen = useRef([]);
  const lastChange = useRef(Promise.resolve());

  const load = useCallback(async () => {
    setProblem('');
    setView((now) => (now === 'failed' ? 'loading' : now));
    const answer = await loadMessages();
    if (answer.status === 200) {
      loadedAt.current = Date.now();
      setMessages(answer.messages);
      setUnread(answer.unread);
      setHasMore(answer.hasMore);
      setDeletedId(null);
      setView('list');
    } else {
      setView(answer.status === 401 ? 'login' : 'failed');
    }
    return answer.status;
  }, []);

  useEffect(() => {
    if (isLoggedIn()) load();
  }, [load]);

  useEffect(() => {
    if (view !== 'list') return undefined;
    const refresh = () => {
      if (!document.hidden && Date.now() - loadedAt.current > STALE) load();
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [view, load]);

  useEffect(() => {
    document.title = unread > 0 && view === 'list' ? `(${unread}) Messages` : 'Messages';
  }, [unread, view]);

  // It stays marked as new on the page, so nothing changes under the reader's eyes
  const markRead = useCallback((id) => {
    seen.current.push(id);
    if (seen.current.length > 1) return;
    setTimeout(() => changeMessages('read', seen.current.splice(0)), TOGETHER);
  }, []);

  // One at a time, so a quick Undo never overtakes the delete it belongs to
  const change = (name, message) => {
    lastChange.current = lastChange.current.then(() => changeMessages(name, [message.id]));
    return lastChange.current;
  };

  const showDeleted = (message) => {
    setDeletedId(message.id);
    if (message.isNew) setUnread((count) => count - 1);
  };

  const showRestored = (message) => {
    setDeletedId(null);
    setRestoredId(message.id);
    if (message.isNew) setUnread((count) => count + 1);
  };

  const remove = async (message) => {
    setProblem('');
    // Only the last deleted message can come back. The row of the one before it goes away.
    setMessages((list) => list.filter(({ id }) => id !== deletedId));
    showDeleted(message);
    const { status } = await change('delete', message);
    if (status !== 200) {
      showRestored(message);
      setProblem("That didn't delete. Try again.");
    }
  };

  const undo = async (message) => {
    setProblem('');
    showRestored(message);
    const { status } = await change('restore', message);
    if (status !== 200) {
      showDeleted(message);
      setProblem("That didn't come back. Try again.");
    }
  };

  const loadOlder = async () => {
    setProblem('');
    const last = messages.at(-1).id;
    const answer = await loadMessages(last);
    if (answer.status !== 200) {
      setProblem("Couldn't load older messages. Try again.");
      return;
    }
    // After a double click the second answer brings the same messages, so it is ignored
    setMessages((list) => (list.at(-1)?.id === last ? [...list, ...answer.messages] : list));
    setHasMore(answer.hasMore);
  };

  const leave = async () => {
    setProblem('');
    const { status } = await logOut();
    if (status !== 200) {
      setProblem("Couldn't log you out. Try again.");
      return;
    }
    setMessages([]);
    setView('login');
  };

  return {
    view,
    messages,
    unread,
    hasMore,
    deletedId,
    restoredId,
    problem,
    load,
    loadOlder,
    markRead,
    remove,
    undo,
    leave,
  };
}
