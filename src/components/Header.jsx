import photo from '../assets/photo-profile.webp';
import { Star } from './Icons';

// Photo, name and what Piter does
function Header() {
  return (
    <>
      <div className="photo">
        <img
          src={photo}
          alt="Fitroya Nugraha in a black suit, drinking from a coupe glass"
          width="665"
          height="1182"
          fetchPriority="high"
        />
        <Star className="photo__star" />
      </div>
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
