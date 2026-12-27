import { Instagram, LinkedIn, SmallStar, TikTok } from '../components/Icons';

// The links on the page, in order. To add one, copy a block and change it.
// `appUrl` is optional: it opens the app from inside other iOS apps (see lib/openInApp.js).
const navLinks = [
  {
    id: 'instagram',
    label: 'Instagram',
    note: '@fitroyanugraha',
    icon: Instagram,
    href: 'https://www.instagram.com/fitroyanugraha/',
    appUrl: 'instagram://user?username=fitroyanugraha',
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    note: '@swadikap.kopikap',
    icon: TikTok,
    href: 'https://www.tiktok.com/@swadikap.kopikap',
    appUrl: 'tiktok://user/@swadikap.kopikap',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    note: 'Fitroya Nugraha',
    icon: LinkedIn,
    href: 'https://www.linkedin.com/in/fitroya-nugraha',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    note: 'See my projects',
    icon: SmallStar,
    href: 'https://fitroyanugraha.vercel.app/',
  },
];

export default navLinks;
