# Linktree - Personal Linktree Web App

A personal Linktree-style page for Fitroya Nugraha, built with React and Vite: social media links, an anonymous message form, and a private inbox to read the messages.

Live at https://piter-linktree.vercel.app

## Features

- **Links** to TikTok, Instagram, LinkedIn and the portfolio. Plain `https` links, so on a phone they open the app when it is installed. Inside other iOS apps (a link in a TikTok or Instagram bio), the page tries the app first and falls back to the website. On a laptop, the link under the cursor shows the name of the account.
- **Email me!** for brands and clients. It opens an email and copies the address at the same time, because an email app doesn't open everywhere. The browser inside TikTok refuses it, so there the address is only copied.
- **Anonymous messages** from 20 to 115 characters, two per visitor per day.
- **Inbox** at [/messages](https://piter-linktree.vercel.app/messages), behind a password: newest first, new messages stand out, and a deleted message can be brought back.
- **Inline validation** instead of popups: empty, too short, too long, sending, sent, not sent, offline and daily limit each have their own state.
- **One-screen layout** on phones, two columns on laptops and on phones held sideways. On a phone the message form opens in a sheet, on a laptop it is a line on the page, right under the links.
- **Accessible**: works with a keyboard and a screen reader, respects reduced motion, and can be zoomed.
- **Link preview** for WhatsApp, Instagram, LinkedIn and X, plus structured data for Google.
- **Small**: about 170 KB in total, with no requests to other sites. The code of the inbox is only loaded on the inbox.

## Project Structure

```
linktree/
├── api/                      # Vercel Functions
│   ├── message.js            # Checks an anonymous message and saves it
│   ├── session.js            # Logs in to and out of the inbox
│   └── inbox.js              # Lists the messages, marks them as read, deletes them
├── server/                   # Shared by the functions above
│   ├── database.js           # Connects to the database and creates the tables
│   ├── session.js            # Password, login cookie and the limit on wrong passwords
│   └── http.js               # Answers and origin check
├── public/
│   ├── favicon/              # Star icon, app icons and web manifest
│   ├── og-image.jpg          # Picture shown when the link is shared
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── assets/
│   │   └── photo-profile.webp
│   ├── components/
│   │   ├── Header.jsx        # Photo, name and roles
│   │   ├── Photo.jsx         # The photo with the star, used on both pages
│   │   ├── EmailLink.jsx     # "Email me!": opens an email and copies the address
│   │   ├── NavButtons.jsx    # List of links
│   │   ├── ContactForm.jsx   # Picks the message form that fits the screen
│   │   ├── MessageLine.jsx   # Laptop: the form is a line on the page
│   │   ├── MessageSheet.jsx  # Phone: a button that opens the form in a sheet
│   │   └── Icons.jsx         # Inline SVG icons
│   ├── data/
│   │   └── navLinks.js       # The links and the email address: edit this file to change them
│   ├── inbox/                # The page at /messages
│   │   ├── InboxPage.jsx     # The password first, then the messages
│   │   ├── LoginForm.jsx
│   │   ├── MessageList.jsx
│   │   ├── MessageItem.jsx
│   │   ├── useInbox.js       # Loading, reading, deleting and logging out
│   │   ├── inboxApi.js       # Talks to api/session.js and api/inbox.js
│   │   ├── formatTime.js     # "Today, 14:05"
│   │   ├── inbox.css
│   │   └── main.jsx
│   ├── lib/
│   │   ├── messageRules.js   # Length limits and clean-up, shared with api/message.js
│   │   ├── sendMessage.js    # Sends a message to /api/message
│   │   ├── dailyLimit.js     # Messages left today, kept in the browser
│   │   ├── openInApp.js      # Opens the app from inside other iOS apps
│   │   ├── copyText.js       # Copies text, also in browsers inside apps
│   │   ├── useMessageForm.js # Validation, sending and the text of every state
│   │   ├── useMediaQuery.js  # Follows the size of the window
│   │   └── useKeyboardInset.js  # Keeps the sheet above the phone keyboard
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
├── index.html                # The links: meta tags, link preview and structured data
├── messages.html             # The inbox
├── vercel.json               # Region, clean URLs, security and cache headers
└── vite.config.js            # Builds both pages, and runs the api folder locally
```

## Getting Started

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
cp .env.example .env   # then fill in your values
npm run dev
```

| Command           | What it does                         |
| ----------------- | ------------------------------------ |
| `npm run dev`     | Start the site and the API locally   |
| `npm run build`   | Build for production into `dist`     |
| `npm run preview` | Try the production build             |
| `npm run lint`    | Check the code                       |

## Environment Variables

| Name                         | Secret | What it is                                                     |
| ---------------------------- | ------ | -------------------------------------------------------------- |
| `DATABASE_URL`               | Yes    | Connection string of the Neon database. Vercel fills this in.  |
| `INBOX_PASSWORD`             | Yes    | The password for `/messages`, at least 12 characters           |
| `VITE_MAX_MESSAGES_PER_DAY`  | No     | Messages per visitor per day, 2 when left empty                |

⚠️ **Never put a secret in a variable that starts with `VITE_`.** Vite copies those values into the public JavaScript, where anyone can read them.

## Messages

### Saving

1. The form checks the message with `src/lib/messageRules.js`.
2. The browser sends `{ "message": "..." }` to `/api/message` on the same site.
3. The function checks the message again with the same rules, refuses other sites, and stops floods (10 messages per 10 minutes per connection).
4. It saves the text, exactly as typed, and the time. Nothing about the visitor is saved.

The messages are in a Postgres database at [Neon](https://neon.com). The tables are created by themselves the first time the database is used.

### Reading

- `/messages` asks for the password in `INBOX_PASSWORD`. A browser stays logged in for 30 days.
- After 5 wrong passwords, that connection has to wait 15 minutes.
- The browser gets a random key in a cookie that scripts can't read. The database only has a fingerprint of it, made with the password. **Changing `INBOX_PASSWORD` logs out every browser at once.**
- To change the password, edit `INBOX_PASSWORD` in Vercel under **Environment Variables**, then redeploy the latest deployment.
- A message counts as read after it has been on the screen for a second.
- A deleted message can be brought back with Undo. The first time the inbox is opened a day later, it is erased from the database for good.
- Search engines are asked to leave the page out, and nothing on the site links to it.

## Deployment

The site runs on Vercel, which picks up the `api` folder by itself. Do this once, before the first deploy:

1. Install [Neon](https://vercel.com/marketplace/neon) from the Vercel Marketplace. Choose the region **Singapore**, the same as `regions` in `vercel.json`, and the **Free** plan.
2. Connect the database to this project. Vercel then adds `DATABASE_URL`.
3. In the project, open **Environment Variables** and add `INBOX_PASSWORD`.
4. Deploy. New values only reach deployments that are made after the change.

Other hosts, including Netlify, need their own version of the functions before messages work there.

## License

MIT, see [LICENSE](LICENSE). Brand icons are from [Boxicons](https://boxicons.com) (MIT), the font is [Manrope](https://github.com/sharanda/manrope) (OFL).
