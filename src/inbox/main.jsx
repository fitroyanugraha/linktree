import React from 'react';
import ReactDOM from 'react-dom/client';
import '../style.css';
import './inbox.css';
import InboxPage from './InboxPage';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <InboxPage />
  </React.StrictMode>,
);
