# Linktree - Personal Linktree Web App

A personal Linktree-style page for Fitroya Nugraha, built with React and Vite: social media links and an anonymous message form.

Live at https://piter-linktree.vercel.app

## Features

- **Links** to Instagram, TikTok, LinkedIn and the portfolio. Plain `https` links, so on a phone they open the app when it is installed. Inside other iOS apps (a link in a TikTok or Instagram bio), the page tries the app first and falls back to the website.
- **Anonymous messages** from 20 to 115 characters, two per visitor per day.
- **Inline validation** instead of popups: empty, too short, too long, sending, sent, not sent, offline and daily limit each have their own state.
- **One-screen layout** on phones, two columns on laptops and on phones held sideways. On a phone the message form opens in a sheet, on a laptop it is a line on the page, right under the links.
- **Accessible**: works with a keyboard and a screen reader, respects reduced motion, and can be zoomed.
- **Link preview** for WhatsApp, Instagram, LinkedIn and X, plus structured data for Google.
- **Small**: about 170 KB in total, with no requests to other sites.

## Project Structure

```
linktree/
├── api/
│   └── message.js            # Vercel Function: checks a message and saves it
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
│   │   ├── NavButtons.jsx    # List of links
│   │   ├── ContactForm.jsx   # Picks the message form that fits the screen
│   │   ├── MessageLine.jsx   # Laptop: the form is a line on the page
│   │   ├── MessageSheet.jsx  # Phone: a button that opens the form in a sheet
│   │   └── Icons.jsx         # Inline SVG icons
│   ├── data/
│   │   └── navLinks.js       # The links: edit this file to change them
│   ├── lib/
│   │   ├── messageRules.js   # Length limits and clean-up, shared with api/message.js
│   │   ├── sendMessage.js    # Sends a message to /api/message
│   │   ├── dailyLimit.js     # Messages left today, kept in the browser
│   │   ├── openInApp.js      # Opens the app from inside other iOS apps
│   │   ├── useMessageForm.js # Validation, sending and the text of every state
│   │   ├── useMediaQuery.js  # Follows the size of the window
│   │   └── useKeyboardInset.js  # Keeps the sheet above the phone keyboard
│   ├── App.jsx
│   ├── main.jsx
│   └── style.css
├── index.html                # Meta tags, link preview and structured data
├── vercel.json               # Security and cache headers
└── vite.config.js            # Also runs api/message.js locally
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

| Name                         | Secret | What it is                                       |
| ---------------------------- | ------ | ------------------------------------------------ |
| `SHEETDB_URL`                | Yes    | SheetDB API address                              |
| `SHEETDB_TOKEN`              | Yes    | SheetDB Bearer token                             |
| `VITE_MAX_MESSAGES_PER_DAY`  | No     | Messages per visitor per day, 2 when left empty  |

⚠️ **Never put a secret in a variable that starts with `VITE_`.** Vite copies those values into the public JavaScript, where anyone can read them.

The old names `VITE_API_URL` and `VITE_BEARER_TOKEN` still work on the server, so the form keeps running right after the first deploy. Because the old token was public, replace it: create a new token, save it in Vercel as `SHEETDB_TOKEN`, then delete the two old variables and redeploy.

## How a Message Is Saved

1. The form checks the message with `src/lib/messageRules.js`.
2. The browser sends `{ "message": "..." }` to `/api/message` on the same site.
3. The function checks the message again with the same rules, refuses other sites, and stops floods (10 messages per 10 minutes per connection).
4. It saves the date and time in Jakarta time together with the text:

```json
{
  "data": {
    "tanggal": "Minggu, 27 Desember 2026",
    "waktu": "10:06",
    "message": "how do you get your transitions that smooth?"
  }
}
```

Text is saved exactly as typed. SheetDB is called with `mode=RAW`, so a message that starts with `=` stays text and can't run as a formula.

## Deployment

The site runs on Vercel, which picks up `api/message.js` by itself. Other hosts, including Netlify, need their own version of that function before the message form works there.

## License

MIT, see [LICENSE](LICENSE). Brand icons are from [Boxicons](https://boxicons.com) (MIT), the font is [Manrope](https://github.com/sharanda/manrope) (OFL).
