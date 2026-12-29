import EmailLink from './EmailLink';
import Photo from './Photo';

// Photo, name, what Piter does and how to reach him
function Header() {
  return (
    <>
      <Photo />
      <header className="intro">
        <h1>
          Fitroya
          <br />
          Nugraha
        </h1>
        <p>
          Video editor, frontend developer,{' '}
          <span className="intro__last">
            and TikTok affiliate creator
            <EmailLink />
          </span>
        </p>
      </header>
    </>
  );
}

export default Header;
