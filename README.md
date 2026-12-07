# Onda Streaming Platform

![CI](https://github.com/MbarekDev-Lab/onda-streaming-platform/actions/workflows/ci.yml/badge.svg)

A responsive streaming catalog and HTML5 playback experience built with React, TypeScript, and Vite. The project demonstrates a clean frontend architecture, accessible interactions, automated testing, and CI/CD deployment to GitHub Pages.

**Live demo:** https://mbarekdev-lab.github.io/onda-streaming-platform/

## Features

- Responsive catalog and featured title experience
- Search and category filtering
- Favorites persisted in browser storage
- Accessible HTML5 video player with loading and playback failure states
- Open-media demo records (replace with media you have rights to distribute)
- Automated test, build, dependency audit, and GitHub Pages deployment

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```sh
npm ci
cp .env.example .env
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173). The standalone player also works from another local HTTP server; do not open it as a `file://` URL.

## Main app metadata and local playback

1. To load Vikings metadata in the main React app, create a valid TMDB API key and set `TMDB_API_KEY` in `frontend/.env`. The standalone `stream.html` episode browser uses TVmaze and does not need this key. This key is read by the Vite development server and is not included in the frontend bundle. Restart `npm run dev` after changing `.env`.
2. Put video files you are authorized to play under `media/` at the project root (this directory is ignored by Git). Relative `LOCAL_MEDIA_DIRECTORY` paths are resolved from the repository root, even though the media server command runs from `frontend/`. Start the local byte-range media server in another terminal:

   ```sh
   npm run media:serve
   ```

3. Use this file structure for Vikings:

   ```text
   media/
   └── vikings/
       ├── season-01/
       │   ├── episode-01.mp4
       │   └── episode-02.mp4
       └── season-02/
           └── episode-01.mp4
   ```

   The season and episode folders use two-digit numbers. `VITE_LOCAL_MEDIA_BASE_URL` in `.env` selects the local media server base URL. The media server supports MP4, M4V, and WebM, byte-range seeking, and localhost-only access. The files must use a browser-supported codec (H.264/AAC in MP4 is recommended); the player cannot play an episode that is not present in the local media folder.

TVmaze provides series, season, episode, and artwork metadata; it does not provide video streams. The player does not obtain or embed third-party episode streams. Local file playback still requires your own authorized video files and the local media server.

## Standalone player

The root `stream.html` page is served at `/stream.html`. It looks up show and episode metadata by the `title` query parameter using the public TVmaze API, then plays the matching file from `VITE_LOCAL_MEDIA_BASE_URL`. Episode listings do not require a TMDB API key. It includes season and episode selection, previous/next episode navigation, playback speed, seeking, fullscreen, and saved playback position.

If an episode is not present at the expected media-server path, choose **Choose a video file** in the player error message. The selected local video will play for that episode and remain linked to it for the current browser session. The video itself must be a file you have access to; episode metadata does not include video content.

Example URLs:

```text
http://localhost:5173/stream.html?id=44217&type=tv&title=Vikings
http://localhost:5173/stream.html?id=big-buck-bunny&type=movie&title=Big%20Buck%20Bunny
```

TV files are matched by the series title slug and two-digit season/episode numbers, for example `media/vikings/season-02/episode-04.mp4`. Movie files use the movie ID as the filename, for example `media/big-buck-bunny.mp4`. TVmaze episode metadata requires an internet connection; it does not provide video files or streams. The player does not retrieve video streams from third-party streaming sites.

## Quality checks

```sh
npm test
npm run build
npm audit --audit-level=high
```

## Architecture

```text
src/
├── application/   Application workflows and stateful hooks
├── data/          Catalog and TMDB repository implementations
├── domain/        Framework-independent media types
├── view/          React catalog, series guide, and playback UI
├── styles.css     Responsive design system
└── vite-env.d.ts  Client environment variable types

scripts/
└── local-media-server.mjs   Local byte-range media server
```

The view depends on the `CatalogRepository` contract rather than a concrete data source. Replace the static implementation with an API-backed repository without coupling the UI to transport details. Production streaming requires a backend/API, authorized media sources, and operational concerns such as identity, entitlements, observability, and content delivery; this repository is a frontend demo, not a complete commercial streaming service.

## CI/CD

GitHub Actions runs tests, a production build, and `npm audit` on pushes and pull requests to `main`. A successful push to `main` deploys the static site to GitHub Pages.

To configure deployment in a new fork, select **Settings → Pages → Build and deployment → GitHub Actions**. The project Pages build uses the repository path as its Vite base URL.