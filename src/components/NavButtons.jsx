import navLinks from '../data/navLinks';
import { openInApp } from '../lib/openInApp';

// The list of links. Real <a> elements, so they work without delay, can be
// opened in a new tab or copied, and are readable for search engines.
function NavButtons() {
  return (
    <nav className="links" aria-label="Links">
      <ul>
        {navLinks.map((link) => (
          <li key={link.id}>
            <a className="link" href={link.href} onClick={(event) => openInApp(event, link)}>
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
