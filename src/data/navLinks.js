import { Instagram, LinkedIn, SmallStar, TikTok } from '../components/Icons';

// The address behind "Email me!"
export const EMAIL = 'fitroyanugrahasaleh@gmail.com';

// The links on the page, in order. To add one, copy a block and change it.
// `note` is the small text on the right.
const navLinks = [
  {
    id: 'tiktok',
    label: 'TikTok',
    note: '@swadikap.kopikap',
    icon: TikTok,
    href: 'https://www.tiktok.com/@swadikap.kopikap',
  },
  {
    id: 'instagram',
    label: 'Instagram',
    note: '@fitroyanugraha',
    icon: Instagram,
    href: 'https://www.instagram.com/fitroyanugraha/',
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
