import navLinks from '../data/navLinks';

// The list of links. Plain https on purpose: trying the app first (tiktok://) left a
// blank page in the browser inside Instagram, and a warning in the one inside TikTok.
function NavButtons() {
  return (
    <nav className="links" aria-label="Links">
      <ul>
        {navLinks.map((link) => (
          <li key={link.id}>
            <a className="link" href={link.href}>
              <link.icon className="link__icon" />
              <span className="link__label">{link.label}</span>
              <span className="link__note">{link.note}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default NavButtons;
