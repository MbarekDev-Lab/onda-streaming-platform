import { useEffect, useState } from 'react';
import { useVikingsSeries } from '../application/useVikingsSeries';
import { tmdbSeriesRepository } from '../data/tmdbSeriesRepository';
import type { SeriesEpisode } from '../domain/catalog';

const WATCHED_STORAGE_KEY = 'onda:vikings:watched';

function readWatchedEpisodes(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(WATCHED_STORAGE_KEY) ?? '[]');
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function episodeKey(seasonNumber: number, episodeNumber: number) {
  return `s${seasonNumber}e${episodeNumber}`;
}

export function VikingsSeriesView({
  onClose,
  onPlayEpisode,
}: {
  onClose: () => void;
  onPlayEpisode: (episode: SeriesEpisode, seasonNumber: number) => void;
}) {
  const { details, isLoading, error } = useVikingsSeries(tmdbSeriesRepository, true);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number | null>(null);
  const [watchedEpisodes, setWatchedEpisodes] = useState<string[]>(readWatchedEpisodes);
  const selectedSeason = details?.seasons.find(
    (season) => season.seasonNumber === selectedSeasonNumber,
  ) ?? details?.seasons[0];

  useEffect(() => {
    try {
      localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(watchedEpisodes));
    } catch {
      // Watched state remains available in memory if browser storage is blocked.
    }
  }, [watchedEpisodes]);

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

  function toggleWatched(key: string) {
    setWatchedEpisodes((current) =>
      current.includes(key) ? current.filter((entry) => entry !== key) : [...current, key],
    );
  }

  return (
    <div className="series-backdrop" role="dialog" aria-modal="true" aria-label="Vikings series details">
      <button className="player-close" type="button" onClick={onClose} aria-label="Close series details">×</button>
      <section className="series-panel">
        <header className="series-header" style={details?.backdropUrl ? { backgroundImage: `linear-gradient(90deg, #121513 8%, rgba(18,21,19,.78) 58%, #121513 100%), url("${details.backdropUrl}")` } : undefined}>
          {details?.posterUrl && <img className="series-poster" src={details.posterUrl} alt={`${details.name} poster`} />}
          <div className="series-header-copy">
            <p className="section-kicker">SERIES GUIDE · TMDB</p>
            <h1>{details?.name ?? 'Vikings'}</h1>
            {isLoading ? (
              <p className="series-status" role="status">Loading series details, seasons, and episodes…</p>
            ) : error ? (
              <div className="series-error" role="alert">
                <p>{error}</p>
                <p>Check that TMDB_API_KEY is set in .env, then restart the dev server.</p>
                <p>Vikings metadata requires the local Vite dev server and is not available on the static GitHub Pages demo.</p>
              </div>
            ) : details ? (
              <>
                <p className="series-year">{details.firstAirYear ?? 'TV Series'} · {details.seasons.length} seasons</p>
                <p className="series-overview">{details.overview}</p>
                <p className="tmdb-credit">Metadata and images provided by TMDB.</p>
              </>
            ) : null}
          </div>
        </header>

        {details && (
          <div className="series-content">
            <div className="season-tabs" role="tablist" aria-label="Vikings seasons">
              {details.seasons.map((season) => (
                <button
                  type="button"
                  role="tab"
                  key={season.id}
                  aria-selected={selectedSeason?.id === season.id}
                  className={selectedSeason?.id === season.id ? 'is-active' : ''}
                  onClick={() => setSelectedSeasonNumber(season.seasonNumber)}
                >
                  {season.seasonNumber === 0 ? 'Specials' : `Season ${season.seasonNumber}`}
                </button>
              ))}
            </div>

            {selectedSeason && (
              <>
                <div className="season-heading">
                  <div>
                    <p className="section-kicker">{selectedSeason.episodes.length} EPISODES</p>
                    <h2>{selectedSeason.name}</h2>
                  </div>
                  <p>{selectedSeason.overview}</p>
                </div>
                <div className="episode-list">
                  {selectedSeason.episodes.map((episode) => {
                    const key = episodeKey(selectedSeason.seasonNumber, episode.episodeNumber);
                    const isWatched = watchedEpisodes.includes(key);
                    return (
                      <article className="episode-row" key={episode.id}>
                        {episode.stillUrl ? (
                          <img src={episode.stillUrl} alt="" loading="lazy" />
                        ) : (
                          <div className="episode-placeholder" aria-hidden="true">VIKINGS</div>
                        )}
                        <div className="episode-info">
                          <p className="episode-number">
                            S{String(selectedSeason.seasonNumber).padStart(2, '0')} · E{String(episode.episodeNumber).padStart(2, '0')}
                            {episode.runtimeMinutes ? ` · ${episode.runtimeMinutes} min` : ''}
                          </p>
                          <h3>{episode.name}</h3>
                          <p>{episode.overview}</p>
                        </div>
                        <div className="episode-actions">
                          <button
                            className="episode-play"
                            type="button"
                            onClick={() => onPlayEpisode(episode, selectedSeason.seasonNumber)}
                          >
                            Play
                          </button>
                          <button
                            className={`watched-button${isWatched ? ' is-watched' : ''}`}
                            type="button"
                            aria-pressed={isWatched}
                            onClick={() => toggleWatched(key)}
                          >
                            {isWatched ? 'Watched' : 'Mark watched'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
