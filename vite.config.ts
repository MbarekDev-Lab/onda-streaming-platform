import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { loadEnv, type Plugin } from 'vite';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const standalonePlayerPath = fileURLToPath(new URL('./stream.html', import.meta.url));

function standalonePlayer(mediaBaseUrl: string, emitBuildAsset: boolean): Plugin {
  async function getPlayerHtml() {
    const source = await readFile(standalonePlayerPath, 'utf8');
    const mediaBaseLiteral = JSON.stringify(mediaBaseUrl).replaceAll('<', '\\u003c');
    if (!source.includes('__LOCAL_MEDIA_BASE_URL__')) {
      throw new Error('The standalone player is missing its local media URL placeholder.');
    }
    return source.replaceAll('__LOCAL_MEDIA_BASE_URL__', mediaBaseLiteral);
  }

  return {
    name: 'standalone-local-player',
    configureServer(server) {
      server.middlewares.use('/stream.html', async (request, response, next) => {
        if (request.method !== 'GET' && request.method !== 'HEAD') {
          response.statusCode = 405;
          response.setHeader('Allow', 'GET, HEAD');
          response.end();
          return;
        }

        try {
          const html = await getPlayerHtml();
          response.statusCode = 200;
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(request.method === 'HEAD' ? undefined : html);
        } catch (error) {
          console.error('Unable to serve the standalone player:', error);
          next(error instanceof Error ? error : new Error(String(error)));
        }
      });
    },
    async buildStart() {
      if (!emitBuildAsset) return;
      this.emitFile({
        type: 'asset',
        fileName: 'stream.html',
        source: await getPlayerHtml(),
      });
    },
  };
}

function tmdbDevelopmentProxy(apiKey: string): Plugin {
  return {
    name: 'tmdb-development-proxy',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/tmdb', async (request, response, next) => {
        if (request.method !== 'GET') {
          response.statusCode = 405;
          response.setHeader('Allow', 'GET');
          response.end();
          return;
        }

        const requestUrl = new URL(request.url ?? '/', 'http://localhost');
        if (!/^\/tv\/\d+(?:\/season\/\d+)?$/.test(requestUrl.pathname)) {
          response.statusCode = 404;
          response.end();
          return;
        }

        if (!apiKey) {
          response.statusCode = 503;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify({
            error: 'TMDB is not configured. Add TMDB_API_KEY to .env and restart the dev server.',
          }));
          return;
        }

        const upstreamUrl = new URL(`https://api.themoviedb.org/3${requestUrl.pathname}`);
        const language = requestUrl.searchParams.get('language');
        if (language) upstreamUrl.searchParams.set('language', language);
        upstreamUrl.searchParams.set('api_key', apiKey);

        try {
          const upstream = await fetch(upstreamUrl);
          response.statusCode = upstream.status;
          response.setHeader('Content-Type', upstream.headers.get('content-type') ?? 'application/json');
          response.end(await upstream.text());
        } catch (error) {
          console.error('TMDB development proxy request failed:', error);
          response.statusCode = 502;
          response.setHeader('Content-Type', 'application/json');
          response.end(JSON.stringify({ error: 'Unable to reach TMDB. Check your connection and try again.' }));
        }
      });
    },
  };
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const mediaBaseUrl = env.VITE_LOCAL_MEDIA_BASE_URL?.trim() || 'http://localhost:8787/media/';
  return {
    plugins: [
      react(),
      tmdbDevelopmentProxy(env.TMDB_API_KEY?.trim() ?? ''),
      standalonePlayer(mediaBaseUrl, command === 'build'),
    ],
  };
});