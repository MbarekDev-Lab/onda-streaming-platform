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

Requirements: Node.js 20+ and npm.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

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
├── data/          Catalog repository contract and static implementation
├── domain/        Framework-independent media types
├── view/          React UI and playback experience
└── styles.css     Responsive design system
```

The view depends on the `CatalogRepository` contract rather than a concrete data source. Replace the static implementation with an API-backed repository without coupling the UI to transport details. Production streaming requires a backend/API, authorized media sources, and operational concerns such as identity, entitlements, observability, and content delivery; this repository is a frontend demo, not a complete commercial streaming service.

## CI/CD

GitHub Actions runs tests, a production build, and `npm audit` on pushes and pull requests to `main`. A successful push to `main` deploys the static site to GitHub Pages.

To configure deployment in a new fork, select **Settings → Pages → Build and deployment → GitHub Actions**. The project Pages build uses the repository path as its Vite base URL.