import photo from '../assets/photo-profile.webp';
import { Star } from './Icons';

// The photo with the pink star on it. With `home`, the star leads back to the links.
function Photo({ home = false }) {
  return (
    <div className="photo">
      <img
        src={photo}
        alt="Fitroya Nugraha in a black suit, drinking from a coupe glass"
        width="665"
        height="1182"
        fetchPriority="high"
      />
      {home ? (
        <a className="photo__star" href="/" aria-label="Back to the links">
          <Star />
        </a>
      ) : (
        <Star className="photo__star" />
      )}
    </div>
  );
}

export default Photo;
