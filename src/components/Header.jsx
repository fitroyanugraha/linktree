import Photo from './Photo';

// Photo, name and what Piter does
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
          Video editor, graphic designer, <br />
          and frontend developer
        </p>
      </header>
    </>
  );
}

export default Header;
