import { useState, type CSSProperties } from 'react';
import { useCatalog } from '../application/useCatalog';
import { useFavorites } from '../application/useFavorites';
import { staticCatalogRepository } from '../data/catalogRepository';
import { resolveLocalMediaUrl } from '../data/tmdbSeriesRepository';
import type { CatalogItem, SeriesEpisode } from '../domain/catalog';
import { VideoPlayerModal, type VideoSource } from './VideoPlayerModal';
import { VikingsSeriesView } from './VikingsSeriesView';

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
  onSelect,
}: {
  item: CatalogItem;
  index: number;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onSelect: () => void;
}) {
  return (
    <article className="media-card" style={{ '--card-delay': `${index * 45}ms` } as CSSProperties}>
      <button className="poster" type="button" onClick={onSelect} aria-label={`${item.mediaType === 'series' ? 'Browse' : 'Play'} ${item.title}`}>
        <span className="poster-art" style={{ background: item.posterGradient }}>
          {item.posterUrl && <img className="poster-image" src={item.posterUrl} alt="" loading="lazy" />}
          <span className="poster-grain" />
          <span className="poster-title">{item.title}</span>
        </span>
        <span className="poster-play">{item.mediaType === 'series' ? 'Browse' : <PlayIcon />}</span>
      </button>
      <div className="card-content">
        <div>
          <h3>{item.title}</h3>
          <p>{item.year} · {item.category}{item.durationMinutes ? ` · ${item.durationMinutes} min` : ''}</p>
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
  const [videoSource, setVideoSource] = useState<VideoSource | null>(null);
  const [isVikingsOpen, setIsVikingsOpen] = useState(false);
  const featured = items.find((item) => item.featured) ?? items[0];

  function selectItem(item: CatalogItem) {
    if (item.mediaType === 'series') {
      setIsVikingsOpen(true);
      return;
    }

    try {
      setVideoSource({
        title: item.title,
        subtitle: `${item.category} · ${item.year}`,
        description: item.description,
        url: resolveLocalMediaUrl(import.meta.env.VITE_LOCAL_MEDIA_BASE_URL ?? '', item.id),
      });
    } catch (error) {
      setVideoSource({
        title: item.title,
        subtitle: `${item.category} · ${item.year}`,
        description: item.description,
        url: null,
        configurationError: error instanceof Error ? error.message : 'Local playback is not configured.',
      });
    }
  }

  function playEpisode(episode: SeriesEpisode, seasonNumber: number) {
    try {
      setVideoSource({
        title: episode.name,
        subtitle: `Vikings · Season ${seasonNumber} · Episode ${episode.episodeNumber}`,
        description: episode.overview,
        url: resolveLocalMediaUrl(
          import.meta.env.VITE_LOCAL_MEDIA_BASE_URL ?? '',
          'vikings',
          seasonNumber,
          episode.episodeNumber,
        ),
      });
    } catch (error) {
      setVideoSource({
        title: episode.name,
        subtitle: `Vikings · Season ${seasonNumber} · Episode ${episode.episodeNumber}`,
        description: episode.overview,
        url: null,
        configurationError: error instanceof Error ? error.message : 'Local playback is not configured.',
      });
    }
  }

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
          <div
            className="hero-art"
            style={{
              background: featured.posterUrl
                ? `linear-gradient(90deg, transparent 55%, #151817 100%), url("${featured.posterUrl}") center 25% / cover, ${featured.posterGradient}`
                : featured.posterGradient,
            }}
          >
            <div className="hero-orb" />
          </div>
          <div className="hero-content">
            <p className="hero-kicker">FEATURED PRESENTATION</p>
            <h1>{featured.title}</h1>
            <p className="hero-meta">{featured.rating} · {featured.year}{featured.durationMinutes ? ` · ${featured.durationMinutes} min` : ''}</p>
            <p className="hero-description">{featured.description}</p>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={() => selectItem(featured)}>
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
                onSelect={() => selectItem(item)}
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

      {isVikingsOpen && (
        <VikingsSeriesView
          onClose={() => setIsVikingsOpen(false)}
          onPlayEpisode={playEpisode}
        />
      )}
      {videoSource && <VideoPlayerModal source={videoSource} onClose={() => setVideoSource(null)} />}
    </main>
  );
}
