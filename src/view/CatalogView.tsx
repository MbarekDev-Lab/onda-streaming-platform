import { useEffect, useState, type CSSProperties } from 'react';
import { useCatalog } from '../application/useCatalog';
import { useFavorites } from '../application/useFavorites';
import { staticCatalogRepository } from '../data/catalogRepository';
import type { CatalogItem } from '../domain/catalog';

function PlayIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>;
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
        fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="m16 16 5 5" fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function MediaCard({
  item,
  index,
  isFavorite,
  onToggleFavorite,
  onPlay,
}: {
  item: CatalogItem;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onPlay: () => void;
}) {
  return (
    <article className="media-card" style={{ '--card-delay': `${index * 45}ms` } as CSSProperties}>
      <button className="poster" type="button" onClick={onPlay} aria-label={`Play ${item.title}`}>
        <span className="poster-art" style={{ background: item.posterGradient }}>
          <span className="poster-grain" />
          <span className="poster-title">{item.title}</span>
        </span>
        <span className="poster-play"><PlayIcon /></span>
      </button>
      <div className="card-content">
        <div>
          <h3>{item.title}</h3>
          <p>{item.year} · {item.category} · {item.durationMinutes} min</p>
        </div>
        <button
          className={`favorite-button${isFavorite ? ' is-favorite' : ''}`}
          type="button"
          aria-label={isFavorite ? `Remove ${item.title} from favorites` : `Add ${item.title} to favorites`}
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
        >
          <HeartIcon filled={isFavorite} />
        </button>
      </div>
    </article>
  );
}

function PlayerModal({ item, onClose }: { item: CatalogItem; onClose: () => void }) {
  const [playbackError, setPlaybackError] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <div className="player-backdrop" role="dialog" aria-modal="true" aria-label={`Now playing ${item.title}`}>
      <button className="player-close" type="button" onClick={onClose} aria-label="Close player">×</button>
      <div className="player-panel">
        <div className="player-stage">
          {item.streamUrl && !playbackError ? (
            <video controls autoPlay preload="metadata" playsInline onError={() => setPlaybackError(true)}>
              <source src={item.streamUrl} type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          ) : (
            <div className="player-error">
              <span>Playback unavailable</span>
              <p>The stream could not be loaded. Check your connection or try another title.</p>
              <button type="button" onClick={onClose}>Back to catalog</button>
            </div>
          )}
        </div>
        <div className="player-details">
          <p className="player-category">{item.category} · {item.year}</p>
          <h2>{item.title}</h2>
          <p>{item.description}</p>
        </div>
      </div>
    </div>
  );
}

export function CatalogView() {
  const {
    items,
    isLoading,
    error,
    categories,
    query,
    selectedCategory,
    visibleItems,
    setQuery,
    setSelectedCategory,
  } = useCatalog(staticCatalogRepository);
  const { favoriteIds, toggleFavorite } = useFavorites();
  const [activeItem, setActiveItem] = useState<CatalogItem | null>(null);
  const featured = items.find((item) => item.featured) ?? items[0];

  return (
    <main>
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setSelectedCategory('All')} aria-label="Onda home">
          ONDA<span>.</span>
        </button>
        <nav aria-label="Primary navigation">
          <button type="button" className="nav-active" onClick={() => setSelectedCategory('All')}>Browse</button>
          <button type="button" onClick={() => setSelectedCategory('Animation')}>Shorts</button>
        </nav>
        <div className="topbar-actions">
          <label className="search-box">
            <span className="sr-only">Search catalog</span>
            <SearchIcon />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" />
          </label>
        </div>
      </header>

      {featured && (
        <section className="hero" aria-label="Featured title">
          <div className="hero-art" style={{ background: featured.posterGradient }}>
            <div className="hero-orb" />
          </div>
          <div className="hero-content">
            <p className="hero-kicker">FEATURED PRESENTATION</p>
            <h1>{featured.title}</h1>
            <p className="hero-meta">{featured.rating} · {featured.year} · {featured.durationMinutes} min</p>
            <p className="hero-description">{featured.description}</p>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={() => setActiveItem(featured)}>
                <PlayIcon /> Play now
              </button>
              <button
                className="secondary-button"
                type="button"
                aria-pressed={favoriteIds.includes(featured.id)}
                onClick={() => toggleFavorite(featured.id)}
              >
                <HeartIcon filled={favoriteIds.includes(featured.id)} />
                {favoriteIds.includes(featured.id) ? 'Saved' : 'Save'}
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="catalog">
        <div className="catalog-heading">
          <div>
            <p className="section-kicker">EXPLORE THE COLLECTION</p>
            <h2>All titles</h2>
          </div>
          <div className="category-filter" role="group" aria-label="Filter by category">
            {categories.map((category) => (
              <button
                type="button"
                key={category}
                className={selectedCategory === category ? 'is-active' : ''}
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="loading-grid" aria-label="Loading catalog">
            {[0, 1, 2, 3].map((item) => <div className="loading-card" key={item} />)}
          </div>
        ) : error ? (
          <div className="catalog-error" role="alert">
            <h3>We couldn't load the catalog</h3>
            <p>{error}</p>
            <button type="button" onClick={() => window.location.reload()}>Try again</button>
          </div>
        ) : visibleItems.length > 0 ? (
          <div className="media-grid">
            {visibleItems.map((item, index) => (
              <MediaCard
                item={item}
                index={index}
                key={item.id}
                isFavorite={favoriteIds.includes(item.id)}
                onToggleFavorite={() => toggleFavorite(item.id)}
                onPlay={() => setActiveItem(item)}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No titles found</h3>
            <p>Try another title or clear the category filter.</p>
            <button type="button" onClick={() => { setQuery(''); setSelectedCategory('All'); }}>Clear filters</button>
          </div>
        )}
      </section>

      {activeItem && <PlayerModal item={activeItem} onClose={() => setActiveItem(null)} />}
    </main>
  );
}
