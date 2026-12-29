import Photo from '../components/Photo';
import LoginForm from './LoginForm';
import MessageList from './MessageList';
import useInbox from './useInbox';

// The page at /messages: the password first, then the messages
function InboxPage() {
  const inbox = useInbox();
  if (inbox.view !== 'login') return <MessageList inbox={inbox} />;

  return (
    <main className="page gate">
      <Photo home />
      <header className="intro">
        <h1>Messages</h1>
        <p>Only Piter can read these.</p>
      </header>
      <LoginForm onLogin={inbox.load} />
    </main>
  );
}

export default InboxPage;
