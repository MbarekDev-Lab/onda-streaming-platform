import { createReadStream } from 'node:fs';
import { mkdir, realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const configuredMediaDirectory = process.env.LOCAL_MEDIA_DIRECTORY ?? './media';
const mediaRoot = resolve(projectRoot, configuredMediaDirectory);
const port = Number(process.env.LOCAL_MEDIA_PORT ?? 8787);
const allowedOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
]);
const contentTypes = new Map([
  ['.mp4', 'video/mp4'],
  ['.m4v', 'video/mp4'],
  ['.webm', 'video/webm'],
]);

await mkdir(mediaRoot, { recursive: true });
const canonicalMediaRoot = await realpath(mediaRoot);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('LOCAL_MEDIA_PORT must be a valid TCP port.');
}

function respondError(response, status, message) {
  response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  response.end(message);
}

const server = createServer(async (request, response) => {
  const origin = request.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    response.setHeader('Access-Control-Allow-Origin', origin);
    response.setHeader('Vary', 'Origin');
  }

  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
      'Access-Control-Allow-Headers': 'Range',
    });
    response.end();
    return;
  }

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    respondError(response, 405, 'Method not allowed.');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  } catch {
    respondError(response, 400, 'Invalid media path.');
    return;
  }

  if (!pathname.startsWith('/media/')) {
    respondError(response, 404, 'Media not found.');
    return;
  }

  const relativePath = pathname.slice('/media/'.length);
  const filePath = resolve(mediaRoot, relativePath);
  if (filePath === mediaRoot || !filePath.startsWith(`${mediaRoot}${sep}`)) {
    respondError(response, 400, 'Invalid media path.');
    return;
  }

  let canonicalFilePath;
  try {
    canonicalFilePath = await realpath(filePath);
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') {
      respondError(response, 404, 'Media file not found.');
      return;
    }
    console.error('Unable to resolve requested media path:', error);
    respondError(response, 500, 'Unable to read media file.');
    return;
  }

  if (!canonicalFilePath.startsWith(`${canonicalMediaRoot}${sep}`)) {
    respondError(response, 400, 'Invalid media path.');
    return;
  }

  const contentType = contentTypes.get(extname(filePath).toLowerCase());
  if (!contentType) {
    respondError(response, 415, 'Unsupported media type.');
    return;
  }

  let fileInfo;
  try {
    fileInfo = await stat(canonicalFilePath);
  } catch (error) {
    if (error?.code === 'ENOENT' || error?.code === 'ENOTDIR') {
      respondError(response, 404, 'Media file not found.');
      return;
    }
    console.error('Unable to inspect requested media file:', error);
    respondError(response, 500, 'Unable to read media file.');
    return;
  }

  if (!fileInfo.isFile()) {
    respondError(response, 404, 'Media file not found.');
    return;
  }

  const range = request.headers.range;
  let start = 0;
  let end = fileInfo.size - 1;
  let statusCode = 200;

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!match || fileInfo.size === 0) {
      response.writeHead(416, { 'Content-Range': `bytes */${fileInfo.size}` });
      response.end();
      return;
    }

    if (match[1] === '') {
      const suffixLength = Number(match[2]);
      if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
        response.writeHead(416, { 'Content-Range': `bytes */${fileInfo.size}` });
        response.end();
        return;
      }
      start = Math.max(fileInfo.size - suffixLength, 0);
    } else {
      start = Number(match[1]);
      if (match[2] !== '') end = Number(match[2]);
    }

    if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) || start > end || start >= fileInfo.size) {
      response.writeHead(416, { 'Content-Range': `bytes */${fileInfo.size}` });
      response.end();
      return;
    }

    end = Math.min(end, fileInfo.size - 1);
    statusCode = 206;
  }

  response.writeHead(statusCode, {
    'Accept-Ranges': 'bytes',
    'Content-Length': end - start + 1,
    'Content-Type': contentType,
    ...(statusCode === 206 ? { 'Content-Range': `bytes ${start}-${end}/${fileInfo.size}` } : {}),
  });

  if (request.method === 'HEAD') {
    response.end();
    return;
  }

  const stream = createReadStream(canonicalFilePath, { start, end });
  stream.on('error', (error) => {
    console.error('Unable to stream requested media file:', error);
    if (!response.headersSent) respondError(response, 500, 'Unable to stream media file.');
    else response.destroy(error);
  });
  stream.pipe(response);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Local media server listening at http://localhost:${port}/media/`);
  console.log(`Serving media from ${mediaRoot}`);
});

server.on('error', (error) => {
  console.error('Local media server failed to start:', error);
  process.exitCode = 1;
});
