// Диспетчер заявок — HTTP-сервер (этап 0: каркас).
// Стек: Node.js без внешних зависимостей — node:http + node:sqlite.
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const { healthCheck } = require('./lib/db');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};

function send(res, code, type, body) {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

function sendJson(res, code, data) {
  send(res, code, 'application/json; charset=utf-8', JSON.stringify(data));
}

// --- API-маршруты (расширяются по этапам ТЗ) ---
const routes = [
  {
    method: 'GET',
    pattern: /^\/api\/health\/?$/,
    handler: async (_req, res) => {
      sendJson(res, 200, {
        status: 'ok',
        service: 'dispatcher',
        time: new Date().toISOString(),
        ...healthCheck(),
      });
    },
  },
];

function serveStatic(res, pathname) {
  const rel = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(PUBLIC_DIR, rel));
  // Защита от выхода за пределы каталога статики (path traversal).
  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    send(res, 403, 'text/plain; charset=utf-8', 'Forbidden');
    return;
  }
  fs.readFile(filePath, (err, data) => {
    if (err) send(res, 404, 'text/plain; charset=utf-8', 'Not found');
    else send(res, 200, MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream', data);
  });
}

const server = http.createServer(async (req, res) => {
  const started = Date.now();
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    send(res, 400, 'text/plain; charset=utf-8', 'Bad request');
    return;
  }

  if (pathname === '/api' || pathname.startsWith('/api/')) {
    for (const route of routes) {
      if (route.method === req.method && route.pattern.test(pathname)) {
        try {
          await route.handler(req, res);
        } catch (err) {
          const status = err.status || 500;
          if (status >= 500) console.error(`[api] ${req.method} ${pathname}:`, err);
          if (!res.headersSent) sendJson(res, status, { error: err.message || 'internal_error' });
        }
        console.log(`[api] ${req.method} ${pathname} -> ${res.statusCode} (${Date.now() - started}ms)`);
        return;
      }
    }
    sendJson(res, 404, { error: 'not_found' });
    return;
  }

  serveStatic(res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`[server] Диспетчер заявок запущен: http://${HOST}:${PORT}`);
});
server.on('error', (err) => {
  console.error('[server] Не удалось запустить сервер:', err.message);
  process.exit(1);
});
