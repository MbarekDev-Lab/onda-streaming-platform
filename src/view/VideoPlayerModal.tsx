import { useEffect, useState } from 'react';

export type VideoSource = {
  title: string;
  subtitle: string;
  description: string;
  url: string | null;
  configurationError?: string | null;
};

export function VideoPlayerModal({
  source,
  onClose,
}: {
  source: VideoSource;
  onClose: () => void;
}) {
  const [playbackError, setPlaybackError] = useState<string | null>(source.configurationError ?? null);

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
    <div className="player-backdrop" role="dialog" aria-modal="true" aria-label={`Now playing ${source.title}`}>
      <button className="player-close" type="button" onClick={onClose} aria-label="Close player">×</button>
      <div className="player-panel">
        <div className="player-stage">
          {source.url && !playbackError ? (
            <video
              controls
              autoPlay
              preload="metadata"
              playsInline
              onError={() => setPlaybackError('The local media server could not serve this file. Check its URL, file mapping, CORS, and byte-range support.')}
            >
              <source src={source.url} type="video/mp4" />
              Your browser does not support HTML5 video.
            </video>
          ) : (
            <div className="player-error">
              <span>Playback unavailable</span>
              <p>{playbackError ?? 'Configure your local media server to play this title.'}</p>
              <button type="button" onClick={onClose}>Back to catalog</button>
            </div>
          )}
        </div>
        <div className="player-details">
          <p className="player-category">{source.subtitle}</p>
          <h2>{source.title}</h2>
          <p>{source.description}</p>
        </div>
      </div>
    </div>
  );
}
