/**
 * Panel Económico — lógica de mercado compartida
 * ------------------------------------------------
 * Proxy hacia Yahoo Finance (sin claves API).
 * Lo usan tanto el servidor local (server.js) como las
 * funciones serverless de Vercel (api/*.js).
 *
 * En Vercel cada función es efímera: la caché en memoria
 * ayuda dentro de una misma instancia, pero puede empezar
 * vacía en cada arranque. Sin problema: solo afecta a la
 * velocidad de la primera petición.
 */
'use strict';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const CACHE_TTL = 45000;

const cache = new Map(); // key -> {at, data}

function cacheGet(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < CACHE_TTL) return hit.data;
  return null;
}
function cacheSet(key, data) {
  cache.set(key, { at: Date.now(), data });
  if (cache.size > 600) cache.clear();
}

/* ---------- Yahoo Finance ---------- */
async function yahooChart(symbol, range = '5d', interval = '1d') {
  const key = `chart:${symbol}:${range}:${interval}`;
  const hit = cacheGet(key);
  if (hit) return hit;

  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?interval=${interval}&range=${range}&includePrePost=false`;
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Yahoo ${res.status} para ${symbol}`);
  const json = await res.json();
  const result = json.chart && json.chart.result && json.chart.result[0];
  if (!result || !result.meta) throw new Error(`Sin datos para ${symbol}`);

  const m = result.meta;
  const closes = (result.indicators.quote[0] || {}).close || [];
  const ts = result.timestamp || [];
  const points = [];
  for (let i = 0; i < ts.length; i++) {
    if (closes[i] != null && Number.isFinite(closes[i])) points.push([ts[i] * 1000, closes[i]]);
  }
  const price = m.regularMarketPrice;
  // Yahoo: chartPreviousClose es el cierre ANTERIOR AL INICIO del rango pedido
  // (5 días, 1 mes…), así que NO sirve para la variación de hoy.
  // La variación de la sesión es regularMarketChangePercent (o previousClose, solo en rango 1d).
  let prevClose, changePct;
  if (Number.isFinite(m.regularMarketChangePercent) && price != null && m.regularMarketChangePercent !== -100) {
    changePct = m.regularMarketChangePercent;
    prevClose = price / (1 + changePct / 100);
  } else if (m.previousClose ?? m.chartPreviousClose) {
    prevClose = m.previousClose ?? m.chartPreviousClose;
    changePct = prevClose ? ((price - prevClose) / prevClose) * 100 : 0;
  } else if (points.length > 1) {
    prevClose = points[points.length - 2][1];
    changePct = prevClose ? ((price - prevClose) / prevClose) * 100 : 0;
  } else {
    prevClose = price; changePct = 0;
  }
  const change = price - prevClose;

  const data = {
    symbol: m.symbol,
    name: m.longName || m.shortName || symbol,
    shortName: m.shortName || symbol,
    exchange: m.exchangeName || '',
    currency: m.currency || '',
    price, prevClose, change, changePct,
    dayHigh: m.regularMarketDayHigh ?? null,
    dayLow: m.regularMarketDayLow ?? null,
    week52High: m.fiftyTwoWeekHigh ?? null,
    week52Low: m.fiftyTwoWeekLow ?? null,
    volume: m.regularMarketVolume ?? null,
    marketTime: m.regularMarketTime ? m.regularMarketTime * 1000 : null,
    timezone: m.exchangeTimezoneName || '',
    points,
  };
  cacheSet(key, data);
  return data;
}

async function yahooSearch(q) {
  const key = `search:${q.toLowerCase()}`;
  const hit = cacheGet(key);
  if (hit) return hit;
  const url = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=10&newsCount=0`;
  const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`Buscador Yahoo ${res.status}`);
  const json = await res.json();
  const out = (json.quotes || [])
    .filter((x) => x && x.symbol)
    .slice(0, 10)
    .map((x) => ({
      symbol: x.symbol,
      name: x.longname || x.shortname || x.symbol,
      exchange: x.exchDisp || x.exchange || '',
      type: x.typeDisp || x.quoteType || '',
      sector: x.sectorDisp || '',
    }))
    .filter((x) => /^[\w.\-^=]+$/.test(x.symbol));
  cacheSet(key, out);
  return out;
}

/* Concurrencia limitada para no disparar el rate-limit de Yahoo */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  async function worker() {
    while (i < items.length) {
      const idx = i++;
      try { out[idx] = await fn(items[idx]); }
      catch (e) { out[idx] = { symbol: items[idx], error: e.message }; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return out;
}

/* ---------- Handlers HTTP (local + Vercel) ---------- */
function sendJson(res, obj, status = 200) {
  const body = JSON.stringify(obj);
  if (typeof res.status === 'function') { // compatibilidad Vercel (res.status().json())
    return res.status(status).json(obj);
  }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

function parseQuery(req) {
  try {
    return new URL(req.url, 'http://localhost').searchParams;
  } catch (_) {
    return new URLSearchParams();
  }
}

function fail(res, e) {
  console.error('Error:', e && e.message);
  return sendJson(res, { error: (e && e.message) || 'Error interno' }, 502);
}

async function handleHealth(req, res) {
  return sendJson(res, { ok: true, time: Date.now() });
}

async function handleQuotes(req, res) {
  try {
    const u = parseQuery(req);
    const raw = u.get('symbols') || (req.query && req.query.symbols) || '';
    const symbols = String(raw).split(',').map((s) => s.trim()).filter((s) => /^[\w.\-^=]{1,20}$/.test(s)).slice(0, 120);
    if (!symbols.length) return sendJson(res, { error: 'Faltan symbols' }, 400);
    const withPoints = u.get('points') === '1';
    const results = await mapLimit(symbols, 8, async (s) => {
      const d = await yahooChart(s, '5d', '1d');
      // Copia: NO mutar el objeto cacheado (perdería los puntos para el resto)
      const copy = { ...d };
      copy.points = withPoints ? d.points.slice(-40) : undefined;
      return copy;
    });
    return sendJson(res, { quotes: results, fetchedAt: Date.now() });
  } catch (e) { return fail(res, e); }
}

async function handleChart(req, res) {
  try {
    const u = parseQuery(req);
    const symbol = u.get('symbol') || (req.query && req.query.symbol) || '';
    const range = u.get('range') || (req.query && req.query.range) || '1mo';
    if (!/^[\w.\-^=]{1,20}$/.test(symbol)) return sendJson(res, { error: 'Símbolo inválido' }, 400);
    if (!/^(1d|5d|1mo|3mo|6mo|1y|2y|5y|ytd|max)$/.test(range)) return sendJson(res, { error: 'Rango inválido' }, 400);
    const interval = range === '1d' ? '5m' : range === '5d' ? '30m' : '1d';
    const d = await yahooChart(symbol, range, interval);
    return sendJson(res, d);
  } catch (e) { return fail(res, e); }
}

async function handleSearch(req, res) {
  try {
    const u = parseQuery(req);
    const q = (u.get('q') || (req.query && req.query.q) || '').toString().trim();
    if (q.length < 2) return sendJson(res, { results: [] });
    return sendJson(res, { results: await yahooSearch(q) });
  } catch (e) { return fail(res, e); }
}

module.exports = {
  yahooChart,
  yahooSearch,
  mapLimit,
  sendJson,
  handleHealth,
  handleQuotes,
  handleChart,
  handleSearch,
};
