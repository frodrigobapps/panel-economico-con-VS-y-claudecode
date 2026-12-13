/**
 * Panel Económico — servidor LOCAL (sin dependencias)
 * -----------------------------------------------------
 * Sirve la web estática y hace de proxy hacia Yahoo Finance
 * (evita el bloqueo CORS del navegador).
 *
 * En producción (Vercel) NO se usa este archivo: la web se
 * sirve desde public/ y los endpoints /api/* son funciones
 * serverless en api/ que reutilizan lib/market.js.
 *
 * Uso local:  node server.js     →  http://localhost:4317
 */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const market = require('./lib/market');

const PORT = process.env.PORT || 4317;
const PUBLIC = path.join(__dirname, 'public');

const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const p = u.pathname;

    if (p === '/api/quotes') return market.handleQuotes(req, res);
    if (p === '/api/chart') return market.handleChart(req, res);
    if (p === '/api/search') return market.handleSearch(req, res);
    if (p === '/api/health') return market.handleHealth(req, res);

    /* Estáticos */
    const file = p === '/' ? 'index.html' : p.replace(/^\//, '');
    if (file.includes('..')) { res.writeHead(400); return res.end('Bad request'); }
    const full = path.join(PUBLIC, file);
    if (!full.startsWith(PUBLIC) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('No encontrado. Arranca el servidor con: node server.js');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  } catch (e) {
    console.error('Error:', e.message);
    market.sendJson(res, { error: e.message }, 502);
  }
});

server.listen(PORT, () => {
  console.log(`\n  Panel Económico listo en  http://localhost:${PORT}\n  (deja esta ventana abierta mientras uses la app)\n`);
});
