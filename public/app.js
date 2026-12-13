/* Panel Económico — lógica de la aplicación (sin dependencias) */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* =====================================================================
   Catálogo de activos
===================================================================== */
const IBEX = [
  ['SAN.MC', 'Banco Santander', 'Banca'], ['BBVA.MC', 'BBVA', 'Banca'], ['CABK.MC', 'CaixaBank', 'Banca'],
  ['SAB.MC', 'Banco Sabadell', 'Banca'], ['BKT.MC', 'Bankinter', 'Banca'], ['UNI.MC', 'Unicaja', 'Banca'],
  ['IBE.MC', 'Iberdrola', 'Energía'], ['NTGY.MC', 'Naturgy', 'Energía'], ['REP.MC', 'Repsol', 'Energía'],
  ['ELE.MC', 'Endesa', 'Energía'], ['ENG.MC', 'Enagás', 'Energía'], ['RED.MC', 'Redeia (Red Eléctrica)', 'Energía'],
  ['ANE.MC', 'Acciona Energía', 'Energía'], ['ANA.MC', 'Acciona', 'Infraestructuras'],
  ['ITX.MC', 'Inditex', 'Consumo'], ['PUIG.MC', 'Puig Brands', 'Consumo'],
  ['TEF.MC', 'Telefónica', 'Telecomunicaciones'], ['CLNX.MC', 'Cellnex', 'Telecomunicaciones'],
  ['AENA.MC', 'Aena', 'Infraestructuras'], ['FER.MC', 'Ferrovial', 'Infraestructuras'],
  ['ACS.MC', 'ACS', 'Infraestructuras'], ['LOG.MC', 'Logista', 'Logística'],
  ['MAP.MC', 'Mapfre', 'Seguros'], ['AMS.MC', 'Amadeus', 'Tecnología'],
  ['IDR.MC', 'Indra', 'Tecnología'], ['FDR.MC', 'Fluidra', 'Consumo'],
  ['COL.MC', 'Colonial', 'Inmobiliario'], ['MRL.MC', 'Merlin Properties', 'Inmobiliario'],
  ['ACX.MC', 'Acerinox', 'Industria'], ['MTS.MC', 'ArcelorMittal', 'Industria'],
  ['GRF.MC', 'Grifols', 'Salud'], ['ROVI.MC', 'Rovi', 'Salud'],
  ['SLR.MC', 'Solaria', 'Energía'], ['TRE.MC', 'Técnicas Reunidas', 'Industria'],
  ['ALM.MC', 'Almirall', 'Salud'],
].map(([symbol, name, sector]) => ({ symbol, name, sector }));

const INDEX_GROUPS = [
  { title: 'España y Europa', items: [
    ['^IBEX', 'IBEX 35', 'España'], ['^STOXX50E', 'Euro Stoxx 50', 'Zona euro'],
    ['^STOXX', 'Stoxx Europe 600', 'Europa'], ['^GDAXI', 'DAX 40', 'Alemania'],
    ['^FCHI', 'CAC 40', 'Francia'], ['^FTSE', 'FTSE 100', 'Reino Unido'],
    ['^SSMI', 'SMI', 'Suiza'], ['^AEX', 'AEX', 'Países Bajos'],
    ['^BFX', 'BEL 20', 'Bélgica'], ['^OMX', 'OMX Stockholm 30', 'Suecia'],
  ]},
  { title: 'América', items: [
    ['^GSPC', 'S&P 500', 'EE. UU.'], ['^IXIC', 'Nasdaq Composite', 'EE. UU.'],
    ['^DJI', 'Dow Jones', 'EE. UU.'], ['^RUT', 'Russell 2000', 'EE. UU. pequeña'],
    ['^GSPTSE', 'S&P/TSX', 'Canadá'], ['^MXX', 'IPC', 'México'], ['^BVSP', 'Bovespa', 'Brasil'],
  ]},
  { title: 'Asia-Pacífico', items: [
    ['^N225', 'Nikkei 225', 'Japón'], ['^HSI', 'Hang Seng', 'Hong Kong'],
    ['000001.SS', 'Shanghai Composite', 'China'], ['^KS11', 'KOSPI', 'Corea del Sur'],
    ['^TWII', 'TAIEX', 'Taiwán'], ['^AXJO', 'S&P/ASX 200', 'Australia'], ['^NSEI', 'Nifty 50', 'India'],
  ]},
  { title: 'Referencias globales y volatilidad', items: [
    ['ACWI', 'MSCI ACWI (mundo)', 'ETF global'], ['URTH', 'MSCI World', 'ETF países desarrollados'],
    ['EEM', 'MSCI Emerging Markets', 'ETF emergentes'], ['^VIX', 'VIX (volatilidad EE. UU.)', 'Índice de miedo'],
  ]},
];
const ALL_INDEX_SYMBOLS = INDEX_GROUPS.flatMap((g) => g.items.map((i) => i[0]));

const WORLD = [
  ['AAPL', 'Apple', 'Tecnología'], ['MSFT', 'Microsoft', 'Tecnología'], ['NVDA', 'Nvidia', 'Tecnología'],
  ['GOOGL', 'Alphabet (Google)', 'Tecnología'], ['META', 'Meta', 'Tecnología'], ['AVGO', 'Broadcom', 'Tecnología'],
  ['AMZN', 'Amazon', 'Consumo'], ['TSLA', 'Tesla', 'Consumo'], ['WMT', 'Walmart', 'Consumo'],
  ['BRK-B', 'Berkshire Hathaway', 'Finanzas'], ['JPM', 'JPMorgan', 'Finanzas'], ['V', 'Visa', 'Finanzas'], ['MA', 'Mastercard', 'Finanzas'],
  ['XOM', 'Exxon Mobil', 'Energía'], ['LLY', 'Eli Lilly', 'Salud'],
  ['MC.PA', 'LVMH', 'Europa/Asia'], ['ASML.AS', 'ASML', 'Europa/Asia'], ['SAP.DE', 'SAP', 'Europa/Asia'],
  ['AZN.L', 'AstraZeneca', 'Europa/Asia'], ['NESN.SW', 'Nestlé', 'Europa/Asia'], ['SHEL.L', 'Shell', 'Europa/Asia'],
  ['0700.HK', 'Tencent', 'Europa/Asia'], ['005930.KS', 'Samsung Electronics', 'Europa/Asia'],
  ['7203.T', 'Toyota', 'Europa/Asia'], ['9988.HK', 'Alibaba', 'Europa/Asia'], ['TSM', 'TSMC (ADR)', 'Europa/Asia'],
].map(([symbol, name, sector]) => ({ symbol, name, sector }));

const COMMODITIES = [
  ['BZ=F', 'Petróleo Brent', 'Energía'], ['CL=F', 'Petróleo WTI', 'Energía'],
  ['GC=F', 'Oro', 'Metal'], ['SI=F', 'Plata', 'Metal'], ['HG=F', 'Cobre', 'Metal industrial'],
  ['NG=F', 'Gas natural', 'Energía'], ['ZC=F', 'Maíz', 'Agrícola'], ['ZS=F', 'Soja', 'Agrícola'],
];
const FX = [
  ['EURUSD=X', 'Euro / Dólar', 'EURUSD'], ['EURGBP=X', 'Euro / Libra', 'EURGBP'],
  ['GBPUSD=X', 'Libra / Dólar', 'GBPUSD'], ['USDJPY=X', 'Dólar / Yen', 'USDJPY'],
  ['EURJPY=X', 'Euro / Yen', 'EURJPY'], ['USDCHF=X', 'Dólar / Franco', 'USDCHF'],
  ['AUDUSD=X', 'Dólar australiano', 'AUDUSD'], ['USDCAD=X', 'Dólar / Dólar canadiense', 'USDCAD'],
];
const RATES = [
  ['^TNX', 'Bono EE. UU. 10 años', 'Tipo 10a'], ['^FVX', 'Bono EE. UU. 5 años', 'Tipo 5a'],
  ['^TYX', 'Bono EE. UU. 30 años', 'Tipo 30a'], ['^IRX', 'Letras EE. UU. 3 meses', 'Tipo 3m'],
  ['^VIX', 'VIX', 'Volatilidad'], ['TLT', 'ETF bonos 20+ años', 'Refugio'],
];
const CRYPTO = [
  ['BTC-USD', 'Bitcoin', 'Cripto'], ['ETH-USD', 'Ethereum', 'Cripto'], ['SOL-USD', 'Solana', 'Cripto'],
  ['XRP-USD', 'XRP', 'Cripto'], ['DOGE-USD', 'Dogecoin', 'Cripto'], ['ADA-USD', 'Cardano', 'Cripto'],
];
const HERO_SYMBOLS = ['^IBEX', '^STOXX50E', '^GSPC', '^IXIC', '^DJI', '^N225'];
const COMPARE_CANDIDATES = [['^IBEX', 'IBEX 35'], ['^STOXX50E', 'Euro Stoxx 50'], ['^GSPC', 'S&P 500'], ['^IXIC', 'Nasdaq'], ['^GDAXI', 'DAX 40'], ['^N225', 'Nikkei 225'], ['^HSI', 'Hang Seng']];
const SERIES_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263'];
const RATE_SYMBOLS = new Set(['^TNX', '^FVX', '^TYX', '^IRX']);

/* Valores de referencia (demo) — solo si el servidor no está disponible */
const DEMO = {
  '^IBEX': [19042.40, -1.04, 'EUR'], '^STOXX50E': [6075.43, -0.62, 'EUR'], '^GSPC': [7066.17, 0.41, 'USD'],
  '^IXIC': [23852.10, 0.78, 'USD'], '^DJI': [46120.00, 0.22, 'USD'], '^N225': [57564.61, 1.12, 'JPY'],
  '^HSI': [22227.41, -0.85, 'HKD'], '^VIX': [23.40, 6.20, 'USD'],
  'SAN.MC': [10.342, -0.90, 'EUR'], 'IBE.MC': [23.02, 0.35, 'EUR'], 'ITX.MC': [58.64, -1.20, 'EUR'],
  'EURUSD=X': [1.0791, 0.06, 'USD'], 'BZ=F': [68.40, 1.30, 'USD'], 'GC=F': [4120.00, 0.55, 'USD'],
  'BTC-USD': [47672.22, -2.40, 'USD'], 'AAPL': [338.65, 1.05, 'USD'], 'MSFT': [512.30, 0.60, 'USD'],
};

/* =====================================================================
   Estado
===================================================================== */
const state = {
  quotes: new Map(),          // symbol -> quote normalizada
  demoMode: false,
  detail: { symbol: '^IBEX', name: 'IBEX 35', range: '1mo', points: [], quote: null },
  compare: { range: '1y', picks: ['^IBEX', '^GSPC', '^STOXX50E', '^N225'], data: new Map() },
  watch: JSON.parse(localStorage.getItem('panelEco.watch') || '["IBE.MC","SAN.MC","AAPL"]'),
  ibexSort: { key: 'changePct', dir: -1 },
  worldSector: 'all',
  lastFetch: 0,
  refreshing: false,
};
const saveWatch = () => localStorage.setItem('panelEco.watch', JSON.stringify(state.watch));

/* =====================================================================
   Formato
===================================================================== */
const nf2 = new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function fmtPrice(v, currency = '', symbol = '') {
  if (v == null || !Number.isFinite(v)) return '—';
  if (RATE_SYMBOLS.has(symbol)) return fmtYield(v) + ' %';
  const cur = (currency || '').toUpperCase();
  if (['JPY', 'KRW', 'HKD'].includes(cur) && v >= 100) return new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 }).format(v);
  if (Math.abs(v) < 1) return v.toFixed(4);
  if (Math.abs(v) < 10) return v.toFixed(3);
  return nf2.format(v);
}
function fmtYield(v) { return (v > 20 ? v / 10 : v).toFixed(2); }
function fmtPct(v, digits = 2) {
  if (v == null || !Number.isFinite(v)) return '—';
  return (v > 0 ? '+' : '') + v.toFixed(digits).replace('.', ',') + ' %';
}
function fmtDelta(q) {
  const arrow = q.changePct > 0.004 ? '▲ ' : q.changePct < -0.004 ? '▼ ' : '● ';
  return arrow + fmtPct(q.changePct);
}
function fmtVolume(v) {
  if (!v) return '—';
  if (v >= 1e9) return (v / 1e9).toFixed(2).replace('.', ',') + ' mil M';
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + ' M';
  if (v >= 1e3) return (v / 1e3).toFixed(0) + ' mil';
  return String(v);
}
function fmtDateTime(ts) {
  return new Date(ts).toLocaleString('es-ES', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function currencySymbol(cur) {
  return { EUR: '€', USD: '$', GBP: '£', JPY: '¥', CHF: 'CHF', HKD: 'HK$', KRW: '₩' }[(cur || '').toUpperCase()] || (cur || '');
}
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return Math.abs(h); }
function demoPoints(symbol, price, pct, n = 42) {
  let seed = hashStr(symbol); const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  let v = price / (1 + pct / 100); const pts = []; const now = Date.now();
  for (let i = 0; i < n; i++) { v *= 1 + (rnd() - 0.5) * 0.008 + pct / 100 / n; pts.push([now - (n - i) * 86400000, v]); }
  pts[n - 1][1] = price; return pts;
}
function demoQuote(symbol) {
  const d = DEMO[symbol]; if (!d) return null;
  const [price, pct, cur] = d;
  const prev = price / (1 + pct / 100);
  return { symbol, name: symbol, price, prevClose: prev, change: price - prev, changePct: pct, currency: cur,
    dayHigh: price * 1.008, dayLow: price * 0.992, week52High: price * 1.12, week52Low: price * 0.78,
    volume: 1200000, marketTime: Date.now(), points: demoPoints(symbol, price, pct) };
}

/* =====================================================================
   Red
===================================================================== */
async function fetchQuotes(symbols, { points = true } = {}) {
  const uniq = [...new Set(symbols)].filter(Boolean);
  const r = await fetch(`/api/quotes?symbols=${encodeURIComponent(uniq.join(','))}&points=${points ? 1 : 0}`);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const j = await r.json();
  let ok = 0;
  for (const q of j.quotes || []) {
    if (q && !q.error && q.price != null) { state.quotes.set(q.symbol, q); ok++; }
  }
  return ok;
}
async function fetchChart(symbol, range) {
  const intervalNote = range;
  const r = await fetch(`/api/chart?symbol=${encodeURIComponent(symbol)}&range=${range}`);
  if (!r.ok) throw new Error('HTTP ' + r.status);
  const d = await r.json();
  if (d && !d.error) {
    // No sobrescribir los puntos cortos (5 días) de las tablas con series largas
    const prev = state.quotes.get(d.symbol);
    state.quotes.set(d.symbol, { ...prev, ...d, points: prev?.points?.length ? prev.points : d.points });
    return d;
  }
  throw new Error(d.error || 'sin datos');
}

/* =====================================================================
   Gráficos (canvas, sin librerías)
===================================================================== */
function setupCanvas(canvas) {
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const W = Math.max(300, rect.width), H = rect.height || 320;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, W, H };
}
/**
 * series: [{name,color,points:[[ts,v]...]}]  opts: {hoverTs, fmtY, area}
 */
function drawChart(canvas, series, opts = {}) {
  const { ctx, W, H } = setupCanvas(canvas);
  const padL = 58, padR = 14, padT = 14, padB = 26;
  const iw = W - padL - padR, ih = H - padT - padB;
  let tMin = Infinity, tMax = -Infinity, vMin = Infinity, vMax = -Infinity;
  const clean = series.map((s) => {
    const pts = (s.points || []).filter((p) => p && Number.isFinite(p[1]));
    for (const [t, v] of pts) { if (t < tMin) tMin = t; if (t > tMax) tMax = t; if (v < vMin) vMin = v; if (v > vMax) vMax = v; }
    return { ...s, pts };
  }).filter((s) => s.pts.length);
  canvas._geom = null;
  if (!clean.length || !Number.isFinite(vMin)) {
    ctx.fillStyle = '#7d8b9b'; ctx.font = '13px system-ui';
    ctx.fillText('Sin datos suficientes para dibujar el gráfico.', padL + 8, padT + 26);
    return;
  }
  if (tMax === tMin) tMax = tMin + 86400000;
  const span = (vMax - vMin) || Math.abs(vMax) * 0.02 || 1;
  vMin -= span * 0.08; vMax += span * 0.10;
  const X = (t) => padL + ((t - tMin) / (tMax - tMin)) * iw;
  const Y = (v) => padT + ((vMax - v) / (vMax - vMin)) * ih;
  canvas._geom = { clean, X, Y, padL, padR, padT, iw, ih, tMin, tMax };

  ctx.clearRect(0, 0, W, H);
  ctx.font = '11px system-ui';
  // rejilla horizontal + etiquetas
  for (let i = 0; i <= 4; i++) {
    const v = vMin + ((vMax - vMin) * i) / 4, y = Y(v);
    ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(padL + iw, y); ctx.stroke();
    ctx.fillStyle = '#7d8b9b'; ctx.textAlign = 'right';
    ctx.fillText(opts.fmtY ? opts.fmtY(v) : ns(v), padL - 7, y + 3.5);
  }
  // etiquetas de tiempo (5)
  ctx.textAlign = 'center';
  for (let i = 0; i <= 4; i++) {
    const t = tMin + ((tMax - tMin) * i) / 4;
    ctx.fillText(fmtAxisDate(t, opts.intraday), padL + (iw * i) / 4, H - 8);
  }

  const hoverTs = opts.hoverTs;
  for (const s of clean) {
    const pts = s.pts;
    ctx.beginPath();
    pts.forEach(([t, v], i) => { i === 0 ? ctx.moveTo(X(t), Y(v)) : ctx.lineTo(X(t), Y(v)); });
    if (opts.area && clean.length === 1) {
      ctx.save(); ctx.lineTo(X(pts[pts.length - 1][0]), Y(vMin)); ctx.lineTo(X(pts[0][0]), Y(vMin)); ctx.closePath();
      const g = ctx.createLinearGradient(0, padT, 0, padT + ih);
      g.addColorStop(0, hexA(s.color, 0.30)); g.addColorStop(1, hexA(s.color, 0.02));
      ctx.fillStyle = g; ctx.fill(); ctx.restore();
      ctx.beginPath();
      pts.forEach(([t, v], i) => { i === 0 ? ctx.moveTo(X(t), Y(v)) : ctx.lineTo(X(t), Y(v)); });
    }
    ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
    // punto y etiqueta final
    const [lt, lv] = pts[pts.length - 1];
    ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(X(lt), Y(lv), 4, 0, 7); ctx.fill();
    ctx.strokeStyle = '#11181f'; ctx.lineWidth = 1.5; ctx.stroke();
    if (clean.length === 1) {
      ctx.fillStyle = '#efefef'; ctx.textAlign = 'right'; ctx.font = 'bold 12px system-ui';
      ctx.fillText(opts.fmtY ? opts.fmtY(lv) : ns(lv), padL + iw, Y(lv) - 9);
      ctx.font = '11px system-ui';
    }
  }
  if (hoverTs != null && hoverTs >= tMin && hoverTs <= tMax) {
    const x = X(hoverTs);
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + ih); ctx.stroke();
    for (const s of clean) {
      const p = nearestPoint(s.pts, hoverTs); if (!p) continue;
      ctx.fillStyle = s.color; ctx.beginPath(); ctx.arc(x, Y(p[1]), 5, 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
}
function nearestPoint(pts, t) {
  let best = null, bd = Infinity;
  for (const p of pts) { const d = Math.abs(p[0] - t); if (d < bd) { bd = d; best = p; } }
  return best;
}
function ns(v) { return Math.abs(v) >= 1000 ? nf2.format(v) : v >= 10 ? v.toFixed(2) : v.toFixed(3); }
function fmtAxisDate(t, intraday) {
  const d = new Date(t);
  if (intraday) return d.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}
function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
function attachHover(canvas, tooltip, buildHtml, redraw) {
  let raf = null;
  canvas.addEventListener('mousemove', (e) => {
    const g = canvas._geom; if (!g) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x < g.padL || x > g.padL + g.iw) { tooltip.hidden = true; redraw(null); return; }
    const t = g.tMin + ((x - g.padL) / g.iw) * (g.tMax - g.tMin);
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      redraw(t);
      tooltip.innerHTML = buildHtml(t);
      tooltip.hidden = false;
      const wrapRect = tooltip.parentElement.getBoundingClientRect();
      const tx = Math.min(Math.max(g.padL, x - 60), wrapRect.width - 170);
      tooltip.style.left = tx + 'px'; tooltip.style.top = '10px';
    });
  });
  canvas.addEventListener('mouseleave', () => { tooltip.hidden = true; redraw(null); });
}

/* sparkline SVG */
function sparklineSVG(quote, w = 96, h = 28) {
  const pts = (quote.points || []).filter((p) => Number.isFinite(p[1]));
  if (pts.length < 2) return '<span class="muted">—</span>';
  let mn = Infinity, mx = -Infinity;
  pts.forEach((p) => { if (p[1] < mn) mn = p[1]; if (p[1] > mx) mx = p[1]; });
  const rg = (mx - mn) || 1;
  const path = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${((i / (pts.length - 1)) * w).toFixed(1)},${(h - 3 - ((p[1] - mn) / rg) * (h - 6)).toFixed(1)}`).join(' ');
  const col = quote.changePct >= 0 ? '#53c556' : '#ff6b5e';
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${path}" fill="none" stroke="${col}" stroke-width="1.6"/></svg>`;
}

/* =====================================================================
   Componentes de render
===================================================================== */
const nameOf = (symbol, fallback) => (state.quotes.get(symbol)?.name) || fallback || symbol;
function deltaHTML(q) {
  if (!q) return '<span class="muted">—</span>';
  const cls = q.changePct > 0.004 ? 'up' : q.changePct < -0.004 ? 'down' : '';
  return `<span class="${cls}">${esc(fmtDelta(q))}</span>`;
}
function starBtn(symbol) {
  const on = state.watch.includes(symbol);
  return `<button type="button" class="fav-btn ${on ? 'on' : ''}" data-watch="${esc(symbol)}" title="${on ? 'Quitar de favoritos' : 'Añadir a favoritos'}" aria-label="Favorito ${esc(symbol)}">${on ? '★' : '☆'}</button>`;
}
function heatColor(p) {
  const t = Math.max(-1, Math.min(1, p / 4));
  const neutral = [37, 49, 66], green = [16, 110, 52], red = [158, 40, 34];
  const target = t >= 0 ? green : red, k = Math.abs(t);
  const c = neutral.map((n, i) => Math.round(n + (target[i] - n) * k));
  return `rgb(${c.join(',')})`;
}

/* ---------- Hero + resumen ---------- */
function renderHero() {
  const wrap = $('#heroIndexes');
  wrap.innerHTML = HERO_SYMBOLS.map((s, i) => {
    const q = state.quotes.get(s); if (!q) return '';
    const label = { '^IBEX': 'IBEX 35 · España', '^STOXX50E': 'Euro Stoxx 50', '^GSPC': 'S&P 500 · EE. UU.', '^IXIC': 'Nasdaq · Tecno EE. UU.', '^DJI': 'Dow Jones', '^N225': 'Nikkei · Japón' }[s] || q.name;
    return `<button type="button" class="hero-card" data-select="${esc(s)}" style="border-top:3px solid ${SERIES_COLORS[i % 8]}">
      <span class="hc-name">${esc(label)}</span>
      <span class="hc-price" style="display:block">${fmtPrice(q.price, q.currency, s)}</span>
      <span class="hc-chg ${q.changePct >= 0 ? 'up' : 'down'}">${esc(fmtDelta(q))} hoy</span>
    </button>`;
  }).join('');
  buildTodaySummary();
  buildGaugeAndBreadth();
}
function pctOf(sym) { return state.quotes.get(sym)?.changePct; }
function buildTodaySummary() {
  const el = $('#todaySummary');
  const ibex = state.quotes.get('^IBEX'), eu = state.quotes.get('^STOXX50E'), us = state.quotes.get('^GSPC'),
    nas = state.quotes.get('^IXIC'), vix = state.quotes.get('^VIX'), brent = state.quotes.get('BZ=F'),
    gold = state.quotes.get('GC=F'), eur = state.quotes.get('EURUSD=X'), tnx = state.quotes.get('^TNX');
  const allQ = [...state.quotes.values()].filter((q) => q.symbol.startsWith('^') || q.symbol.includes('.MC'));
  const upN = allQ.filter((q) => q.changePct > 0.05).length;
  const parts = [];
  const dir = (p) => p > 0.05 ? 'sube' : p < -0.05 ? 'baja' : 'apenas se mueve';
  if (ibex) parts.push(`<p><span class="ts-title">El IBEX 35 ${dir(ibex.changePct)}</span> un <b>${esc(fmtPct(ibex.changePct))}</b> hasta ${fmtPrice(ibex.price, ibex.currency)} puntos${ibex.changePct < -0.05 ? ', en una sesión de corrección en Europa' : ibex.changePct > 0.05 ? ', con tono positivo en el selectivo español' : ''}.</p>`);
  if (eu && us) parts.push(`<p>Europa (Euro Stoxx 50: <b>${esc(fmtPct(eu.changePct))}</b>) y EE. UU. (S&P 500: <b>${esc(fmtPct(us.changePct))}</b>${nas ? `, Nasdaq ${esc(fmtPct(nas.changePct))}` : ''}) marcan el pulso global ${eu.changePct * us.changePct > 0 ? '— bolsas alineadas a ambos lados del Atlántico' : '— con divergencia entre Europa y EE. UU.'}.</p>`);
  if (upN || allQ.length) parts.push(`<p>La amplitud es de <b>${upN} de ${allQ.length}</b> referencias en positivo${vix ? `, y el VIX cotiza en <b>${fmtPrice(vix.price, '', '^VIX')}</b> (${vix.price >= 25 ? 'nerviosismo elevado: el mercado busca protección' : vix.price >= 18 ? 'volatilidad moderada, dentro de lo normal' : 'calma en los mercados'})` : ''}.</p>`);
  const bits = [];
  if (brent) bits.push(`el Brent ${dir(brent.changePct)} (${fmtPct(brent.changePct)}, ${fmtPrice(brent.price, brent.currency, 'BZ=F')} $)`);
  if (gold) bits.push(`el oro ${dir(gold.changePct)} (${fmtPct(gold.changePct)})`);
  if (eur) bits.push(`el euro está en ${fmtPrice(eur.price, '', 'EURUSD=X')} frente al dólar (${fmtPct(eur.changePct)})`);
  if (tnx) bits.push(`el bono a 10 años de EE. UU. rinde el ${fmtYield(tnx.price)} %`);
  if (bits.length) parts.push(`<p>En los demás mercados: ${bits.join(', ')}.</p>`);
  el.innerHTML = parts.join('') || '<p class="muted">Cargando la panorámica del día…</p>';
}
function buildGaugeAndBreadth() {
  const core = ['^IBEX', '^STOXX50E', '^GSPC', '^IXIC', '^DJI', '^N225', '^HSI', '^GDAXI'].map(pctOf).filter((v) => v != null);
  const avg = core.length ? core.reduce((a, b) => a + b, 0) / core.length : 0;
  const ixScore = Math.max(2, Math.min(98, 50 + avg * 22));
  const vix = state.quotes.get('^VIX')?.price;
  const vixScore = vix == null ? 50 : Math.max(2, Math.min(98, 50 - (vix - 19) * 1.6));
  const allQ = [...state.quotes.values()];
  const up = allQ.filter((q) => q.changePct > 0.05).length, down = allQ.filter((q) => q.changePct < -0.05).length;
  const brScore = (up + down) ? (up / (up + down)) * 100 : 50;
  const score = Math.round(0.42 * ixScore + 0.30 * brScore + 0.28 * vixScore);
  $('#gaugeFill') && ($('#gaugeNeedle').style.left = `calc(${score}% - 1px)`);
  $('#gaugeScore').textContent = score + ' / 100';
  const [word, cls] = score < 25 ? ['Miedo', 'down'] : score < 45 ? ['Prudencia', 'down'] : score < 60 ? ['Neutral', ''] : score < 78 ? ['Optimismo', 'up'] : ['Euforia', 'up'];
  const gw = $('#gaugeWord'); gw.textContent = word; gw.className = 'badge ' + cls;
  const tot = up + down || 1;
  $('#breadthUp').style.width = (up / tot * 100) + '%';
  $('#breadthDown').style.width = (down / tot * 100) + '%';
  $('#breadthUpN').textContent = up; $('#breadthDownN').textContent = down;
  const ibexQs = IBEX.map((i) => state.quotes.get(i.symbol)).filter(Boolean);
  const ibexUp = ibexQs.filter((q) => q.changePct > 0).length;
  const best = [...allQ].sort((a, b) => b.changePct - a.changePct)[0];
  const worst = [...allQ].sort((a, b) => a.changePct - b.changePct)[0];
  $('#miniStats').innerHTML = `
    <span>Índice medio hoy <b>${esc(fmtPct(avg))}</b></span><span>En verde: <b>${up} / ${tot}</b></span>
    <span>IBEX en positivo <b>${ibexUp} de ${ibexQs.length}</b></span><span>VIX <b>${vix != null ? fmtPrice(vix) : '—'}</b></span>
    ${best ? `<span>Mayor subida <b class="up">${esc(best.symbol.replace('.MC', ''))} ${fmtPct(best.changePct)}</b></span>` : ''}
    ${worst ? `<span>Mayor caída <b class="down">${esc(worst.symbol.replace('.MC', ''))} ${fmtPct(worst.changePct)}</b></span>` : ''}`;
}

/* ---------- Detalle ---------- */
function renderDetailQuote() {
  const q = state.quotes.get(state.detail.symbol) || state.detail.quote;
  $('#detailTitle').textContent = nameOf(state.detail.symbol, state.detail.name);
  $('#detailExchange').textContent = q ? `${q.name} · ${q.exchange || ''} · ${esc(q.symbol)}` : state.detail.symbol;
  $('#detailPrice').textContent = q ? fmtPrice(q.price, q.currency, q.symbol) + (q.currency && !RATE_SYMBOLS.has(q.symbol) ? ' ' + currencySymbol(q.currency) : '') : '—';
  const dc = $('#detailChange');
  dc.innerHTML = q ? esc(fmtDelta(q)) + `<small style="font-weight:500"> (${q.change >= 0 ? '+' : ''}${fmtPrice(Math.abs(q.change), q.currency, q.symbol)})</small>` : '—';
  dc.className = 'delta ' + (q && q.changePct >= 0 ? 'up' : 'down');
  const on = state.watch.includes(state.detail.symbol);
  const wb = $('#watchBtn'); wb.textContent = on ? '★ Favorito' : '☆ Favorito'; wb.classList.toggle('on', on);
  if (!q) { $('#quoteFacts').innerHTML = ''; return; }
  const pos52 = (q.week52High != null && q.week52Low != null && q.week52High > q.week52Low)
    ? Math.max(0, Math.min(100, ((q.price - q.week52Low) / (q.week52High - q.week52Low)) * 100)) : null;
  $('#quoteFacts').innerHTML = `
    <div><dt>Cierre anterior</dt><dd>${fmtPrice(q.prevClose, q.currency, q.symbol)}</dd></div>
    <div><dt>Máx. / Mín. día</dt><dd>${fmtPrice(q.dayHigh, q.currency, q.symbol)} / ${fmtPrice(q.dayLow, q.currency, q.symbol)}</dd></div>
    <div style="display:block"><dt style="float:none">Rango 52 semanas</dt>
      <div class="range52"><i style="left:calc(${pos52 ?? 50}% - 1px)"></i></div>
      <div style="display:flex;justify-content:space-between;border:0;padding:2px 0"><span>${fmtPrice(q.week52Low, q.currency, q.symbol)}</span><span>${fmtPrice(q.week52High, q.currency, q.symbol)}</span></div></div>
    <div><dt>Volumen</dt><dd>${fmtVolume(q.volume)}</dd></div>
    <div><dt>Moneda / Bolsa</dt><dd>${esc(q.currency || '—')} · ${esc(q.exchange || '')}</dd></div>
    <div><dt>Dato de</dt><dd>${q.marketTime ? fmtDateTime(q.marketTime) : '—'} ${state.demoMode ? '(demo)' : ''}</dd></div>`;
}
function drawMainChart(hoverTs = null) {
  const s = state.detail;
  const q = state.quotes.get(s.symbol);
  const color = q && q.changePct < 0 ? '#eb6263' : '#338ced';
  drawChart($('#mainChart'), [{ name: s.symbol, color, points: s.points }], {
    hoverTs, area: true, intraday: s.range === '1d',
    fmtY: (v) => fmtPrice(v, q?.currency, s.symbol),
  });
  $('#chartCaption').textContent = s.points.length
    ? `${s.points.length} puntos · ${s.rangeLabel || ''} · Pasa el cursor para ver valores exactos${state.demoMode ? ' · Datos de demostración: arranca el servidor para datos reales' : ''}`
    : '';
}
const RANGE_LABELS = { '1d': 'intradía (5 min)', '5d': 'últimos 5 días', '1mo': 'último mes', '3mo': 'últimos 3 meses', '6mo': 'últimos 6 meses', '1y': 'último año', '5y': 'últimos 5 años' };
async function selectSymbol(symbol, nameHint) {
  state.detail.symbol = symbol;
  if (nameHint) state.detail.name = nameHint;
  const known = state.quotes.get(symbol);
  if (known) state.detail.name = known.name || state.detail.name;
  $$('#rangeRow button').forEach((b) => b.classList.toggle('active', b.dataset.range === state.detail.range));
  renderDetailQuote();
  await loadDetailChart();
}
async function loadDetailChart() {
  const { symbol, range } = state.detail;
  state.detail.rangeLabel = RANGE_LABELS[range];
  try {
    const d = await fetchChart(symbol, range);
    state.detail.points = d.points || [];
    state.detail.quote = d;
  } catch (e) {
    if (state.demoMode) {
      const dq = demoQuote(symbol) || state.quotes.get(symbol);
      state.detail.points = dq ? demoPoints(symbol, dq.price, dq.changePct, range === '1d' ? 60 : 60) : [];
      if (dq) state.detail.quote = dq;
    } else {
      const q = state.quotes.get(symbol);
      state.detail.points = q?.points || [];
      state.detail.quote = q || null;
    }
  }
  renderDetailQuote(); drawMainChart();
}

/* ---------- IBEX ---------- */
function renderIbex() {
  const hm = $('#ibexHeatmap');
  const items = IBEX.map((i) => ({ ...i, q: state.quotes.get(i.symbol) })).filter((i) => i.q);
  hm.innerHTML = items.map((i) => `
    <button type="button" class="heat-cell" data-select="${esc(i.symbol)}" style="background:${heatColor(i.q.changePct)}"
      title="${esc(i.q.name)} — ${esc(i.sector)}">
      <span class="hn">${esc(i.symbol.replace('.MC', ''))}</span>
      <span class="hv">${esc(fmtPct(i.q.changePct))}</span>
      <span class="hp">${fmtPrice(i.q.price, i.q.currency)} €</span>
    </button>`).join('') || '<p class="loading">Cargando cotizaciones del IBEX…</p>';

  const { key, dir } = state.ibexSort;
  const val = (i) => key === 'name' ? i.q.name : (i.q[key] ?? -Infinity);
  const sorted = [...items].sort((a, b) => (val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0) * (key === 'name' ? -dir : dir));
  $('#ibexTable tbody').innerHTML = sorted.map((i) => {
    const q = i.q;
    const pos = (q.week52High != null && q.week52Low != null && q.week52High > q.week52Low)
      ? Math.max(0, Math.min(100, ((q.price - q.week52Low) / (q.week52High - q.week52Low)) * 100)) : null;
    return `<tr data-select="${esc(i.symbol)}">
      <td><span class="td-name">${esc(shortName(q.name, i.name))}</span><br><span class="td-sym">${esc(i.symbol)} · ${esc(i.sector)}</span></td>
      <td class="num"><b>${fmtPrice(q.price, q.currency)}</b></td>
      <td class="num">${deltaHTML(q)}</td>
      <td>${sparklineSVG(q)}</td>
      <td>${pos != null ? `<div class="pos-bar"><i style="left:calc(${pos}% - 1px)"></i></div><small class="muted">${pos.toFixed(0)} % del rango</small>` : '—'}</td>
      <td class="num">${fmtPrice(q.week52High, q.currency)}</td>
      <td class="num">${fmtPrice(q.week52Low, q.currency)}</td>
      <td>${starBtn(i.symbol)}</td></tr>`;
  }).join('');
}
function shortName(full, fallback) {
  if (!full) return fallback;
  let n = full.replace(/,?\s*(S\.?A\.?|SOCIMI.*|SA)$/i, '').trim();
  if (n.length > 34) n = n.slice(0, 34).trim() + '…';
  return n || fallback;
}

/* ---------- Índices por región ---------- */
function renderIndexGroups() {
  $('#indexGroups').innerHTML = INDEX_GROUPS.map((g) => {
    const rows = g.items.map(([sym, label]) => {
      const q = state.quotes.get(sym);
      if (!q) return '';
      const isRate = RATE_SYMBOLS.has(sym);
      return `<button type="button" class="index-row" data-select="${esc(sym)}">
        <span><span class="ir-name">${esc(label)}</span><span class="ir-sym">${esc(sym)}</span></span>
        <span class="ir-right"><span class="ir-price">${fmtPrice(q.price, q.currency, sym)}</span><br>${deltaHTML(q)}</span>
      </button>`;
    }).join('');
    return rows ? `<div class="index-group"><h3>${esc(g.title)}</h3>${rows}</div>` : '';
  }).join('') || '<p class="loading">Cargando índices…</p>';
}

/* ---------- Grandes empresas ---------- */
function renderWorld() {
  const list = WORLD.filter((w) => state.worldSector === 'all' || w.sector === state.worldSector);
  $('#worldCards').innerHTML = list.map((w) => {
    const q = state.quotes.get(w.symbol);
    if (!q) return '';
    return `<button type="button" class="stock-card" data-select="${esc(w.symbol)}">
      <span class="sc-top"><span><span class="sc-name">${esc(shortName(w.name, q.name))}</span><br><span class="sc-sym">${esc(w.symbol)} · ${esc(q.exchange || '')}</span></span><span class="sector-tag">${esc(w.sector)}</span></span>
      <span class="sc-price" style="display:block">${fmtPrice(q.price, q.currency)} <small style="font-size:12px;color:var(--ink-3)">${currencySymbol(q.currency)}</small></span>
      <span class="sc-sub">${deltaHTML(q)} · 52s: ${fmtPrice(q.week52Low, q.currency)}–${fmtPrice(q.week52High, q.currency)}</span>
      <span style="display:block;margin-top:7px">${sparklineSVG(q, 180, 34)}</span>
    </button>`;
  }).join('') || '<p class="loading">Cargando empresas…</p>';
}

/* ---------- Cuadrantes: commodities / FX / tipos / cripto ---------- */
function quadRows(items) {
  return items.map(([sym, label]) => {
    const q = state.quotes.get(sym); if (!q) return '';
    const isRate = RATE_SYMBOLS.has(sym);
    const priceTxt = isRate ? fmtPrice(q.price, '', sym) : fmtPrice(q.price, q.currency, sym) + (q.currency ? ' ' + currencySymbol(q.currency) : '');
    return `<button type="button" class="quad-row" data-select="${esc(sym)}">
      <span><span class="q-name">${esc(label)}</span><br><span class="q-sym">${esc(sym)}</span></span>
      <span class="q-right"><b>${priceTxt}</b><br>${deltaHTML(q)}</span></button>`;
  }).join('');
}
function renderQuads() {
  const quads = [
    ['🛢 Materias primas', COMMODITIES], ['💱 Divisas', FX],
    ['🏦 Tipos y volatilidad', RATES], ['₿ Criptomonedas', CRYPTO],
  ];
  $('#marketQuads').innerHTML = quads.map(([t, items]) =>
    `<div class="index-group"><h3>${t}</h3>${quadRows(items) || '<p class="loading">Cargando…</p>'}</div>`).join('');
  buildMacroStrip();
}
function buildMacroStrip() {
  const vix = state.quotes.get('^VIX')?.price;
  const tnxQ = state.quotes.get('^TNX'), irxQ = state.quotes.get('^IRX');
  const brent = state.quotes.get('BZ=F'), gold = state.quotes.get('GC=F'), eur = state.quotes.get('EURUSD=X');
  const cards = [];
  if (vix != null) cards.push(['🌡 Volatilidad (VIX)', vix >= 28 ? 'Estrés' : vix >= 20 ? 'Moderada' : 'Calma',
    `El índice de miedo está en ${vix.toFixed(1)}: ${vix >= 28 ? 'los inversores pagan caro protegerse; suelen verse rebote o más caídas.' : vix >= 20 ? 'hay nerviosismo, pero sin pánico.' : 'los mercados cotizan tranquilos.'}`, vix >= 28 ? 'down' : 'up']);
  if (tnxQ && irxQ) {
    const curve = fmtYield(tnxQ.price) - fmtYield(irxQ.price);
    cards.push(['🏦 Curva de tipos EE. UU.', curve < 0 ? 'Invertida' : 'Normal',
      `10 años al ${fmtYield(tnxQ.price)} % vs 3 meses al ${fmtYield(irxQ.price)} % (diferencia ${curve.toFixed(2).replace('.', ',')} pp). ${curve < 0 ? 'Históricamente anticipa debilidad económica meses después.' : 'La curva ya no está invertida: el mercado descuenta un aterrizaje suave.'}`, curve < 0 ? 'down' : 'up']);
  }
  if (brent) cards.push(['🛢 Petróleo Brent', brent.changePct > 1 ? 'Tensión alcista' : brent.changePct < -1 ? 'Enfriándose' : 'Estable',
    `${fmtPrice(brent.price, brent.currency)} $ (${fmtPct(brent.changePct)} hoy). Un Brent caro presiona la inflación europea y recorta el margen del BCE para bajar tipos.`, brent.changePct < -1 ? 'up' : '']);
  if (gold) cards.push(['🥇 Oro refugio', gold.changePct > 0.8 ? 'Refugio activo' : 'Sin euforia',
    `${fmtPrice(gold.price, gold.currency)} $ (${fmtPct(gold.changePct)}). El oro suele subir cuando bajan los tipos reales o crece el riesgo geopolítico.`, gold.changePct > 0.8 ? '' : 'up']);
  if (eur) cards.push(['💶 Euro / dólar', eur.price > 1.10 ? 'Euro fuerte' : eur.price < 1.03 ? 'Euro débil' : 'Equilibrado',
    `El euro cotiza a ${fmtPrice(eur.price)} (${fmtPct(eur.changePct)} hoy). Un euro débil encarece las compras de Europa en dólares (energía) pero ayuda a exportar.`, eur.price > 1.10 ? 'up' : eur.price < 1.03 ? 'down' : '']);
  const acwiQ = state.quotes.get('ACWI'), eemQ = state.quotes.get('EEM');
  if (acwiQ && eemQ) cards.push(['🌍 Mundo vs Emergentes', eemQ.changePct >= acwiQ.changePct ? 'Apetito emergente' : 'Preferencias seguras',
    `MSCI Mundo ${fmtPct(acwiQ.changePct)} vs Emergentes ${fmtPct(eemQ.changePct)} hoy. Cuando los emergentes ganan al mundo desarrollado, el capital busca crecimiento.`, eemQ.changePct >= acwiQ.changePct ? 'up' : '']);
  $('#macroStrip').innerHTML = cards.map(([t, stateTxt, txt, cls]) =>
    `<div class="macro-card"><h4>${t} <span class="mc-state ${cls}">${esc(stateTxt)}</span></h4><p>${esc(txt)}</p></div>`).join('');
}

/* ---------- Cinta ---------- */
function renderTape() {
  const syms = [...HERO_SYMBOLS, '^STOXX', '^GDAXI', '^FTSE', '^N225', '^HSI', 'EURUSD=X', 'BZ=F', 'GC=F', '^VIX', 'BTC-USD', 'SAN.MC', 'IBE.MC', 'ITX.MC', 'BBVA.MC'];
  const items = syms.map((s) => state.quotes.get(s)).filter(Boolean);
  const html = items.map((q) => `<span><span class="t-sym">${esc(q.symbol.replace('=X', '').replace('=F', ''))}</span>${fmtPrice(q.price, q.currency, q.symbol)} <span class="${q.changePct >= 0 ? 'up' : 'down'}">${esc(fmtPct(q.changePct))}</span></span>`).join('');
  $('#tape').innerHTML = html + html; // duplicado para bucle continuo
}

/* ---------- Comparador ---------- */
function renderCompareControls() {
  $('#comparePick').innerHTML = COMPARE_CANDIDATES.map(([s, label]) =>
    `<button type="button" data-compare="${esc(s)}" class="${state.compare.picks.includes(s) ? 'active' : ''}">${esc(label)}</button>`).join('');
}
async function loadCompare() {
  renderCompareControls();
  $('#compareLegend').innerHTML = state.compare.picks.map((s, i) => {
    const label = COMPARE_CANDIDATES.find((c) => c[0] === s)?.[1] || s;
    return `<button type="button" class="legend-item" data-compare="${esc(s)}"><span class="swatch" style="background:${SERIES_COLORS[i % 8]}"></span>${esc(label)}</button>`;
  }).join('');
  const range = state.compare.range;
  const results = await Promise.allSettled(state.compare.picks.map(async (s) => {
    const key = s + '|' + range;
    if (!state.compare.data.has(key)) {
      try { state.compare.data.set(key, await fetchChart(s, range)); }
      catch { const q = state.quotes.get(s); if (q) state.compare.data.set(key, { ...q }); }
    }
    return s;
  }));
  const series = state.compare.picks.map((s, i) => {
    const d = state.compare.data.get(s + '|' + range);
    const pts = (d?.points || []).map(([t, v]) => [t, v]);
    if (!pts.length) return null;
    const base = pts[0][1];
    return { symbol: s, name: COMPARE_CANDIDATES.find((c) => c[0] === s)?.[1] || s, color: SERIES_COLORS[i % 8],
      pts100: pts.map(([t, v]) => [t, (v / base) * 100]), raw: pts };
  }).filter(Boolean);
  drawChart($('#compareChart'), series.map((s) => ({ name: s.name, color: s.color, points: s.pts100 })),
    { fmtY: (v) => v.toFixed(0) });
  $('#compareChart')._series100 = series;
  $('#compareTable tbody').innerHTML = series.map((s) => {
    const q = state.quotes.get(s.symbol);
    const first = s.raw[0][1], last = s.raw[s.raw.length - 1][1];
    const varP = ((last - first) / first) * 100;
    return `<tr data-select="${esc(s.symbol)}"><td><span class="td-name"><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${s.color};margin-right:7px"></span>${esc(s.name)}</span> <span class="td-sym">${esc(s.symbol)}</span></td>
      <td class="num"><b>${q ? fmtPrice(q.price, q.currency, s.symbol) : '—'}</b></td>
      <td class="num">${deltaHTML({ changePct: varP })}</td><td class="num">${q ? deltaHTML(q) : '—'}</td></tr>`;
  }).join('');
}

/* ---------- Favoritos ---------- */
function renderWatchlist() {
  const wrap = $('#watchlistWrap');
  wrap.hidden = !state.watch.length;
  $('#watchlistChips').innerHTML = state.watch.map((s) => {
    const q = state.quotes.get(s);
    return `<span class="chip" data-select="${esc(s)}" title="${esc(q?.name || s)}">${esc(s.replace('.MC', ''))} ${q ? deltaHTML(q) : ''}
      <button type="button" class="x" data-unwatch="${esc(s)}" aria-label="Quitar ${esc(s)}">×</button></span>`;
  }).join('');
}
function toggleWatch(symbol) {
  state.watch = state.watch.includes(symbol) ? state.watch.filter((s) => s !== symbol) : [...state.watch, symbol];
  saveWatch(); renderWatchlist(); renderDetailQuote(); renderIbex();
}

/* ---------- Relojes de mercado ---------- */
const CLOCKS = [
  ['Madrid', 'Europe/Madrid', 9 * 60, 17 * 60 + 30], ['Londres', 'Europe/London', 8 * 60, 16 * 60 + 30],
  ['Nueva York', 'America/New_York', 9 * 60 + 30, 16 * 60], ['Tokio', 'Asia/Tokyo', 9 * 60, 15 * 60],
];
function marketOpen(tz, openMin, closeMin) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
  const get = (t) => parts.find((p) => p.type === t)?.value;
  const wd = get('weekday'); if (['Sat', 'Sun'].includes(wd)) return false;
  const mins = (+get('hour') % 24) * 60 + (+get('minute'));
  return mins >= openMin && mins < closeMin;
}
function renderClocks() {
  $('#worldClocks').innerHTML = CLOCKS.map(([city, tz, o, c]) => {
    const t = new Date().toLocaleTimeString('es-ES', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
    const open = marketOpen(tz, o, c);
    return `<span class="clock">${city}<b><span class="mkt-dot ${open ? 'mkt-open' : 'mkt-closed'}"></span>${t}</b>${open ? 'abierto' : 'cerrado'}</span>`;
  }).join('');
  $('#footerTime').textContent = 'Hora local: ' + new Date().toLocaleString('es-ES');
}

/* =====================================================================
   Carga de datos
===================================================================== */
async function refreshAll() {
  if (state.refreshing) return;
  state.refreshing = true;
  const btn = $('#refreshBtn'); btn.textContent = '↻ …'; btn.disabled = true;
  try {
    // 1) Índices + otros mercados (rápido, primera pintura)
    const first = [...ALL_INDEX_SYMBOLS, ...COMMODITIES.map((c) => c[0]), ...FX.map((c) => c[0]),
      ...RATES.map((c) => c[0]), ...CRYPTO.map((c) => c[0])];
    await fetchQuotes(first);
    renderAll();
    // 2) IBEX y grandes empresas con sparkline
    await fetchQuotes([...IBEX.map((i) => i.symbol), ...WORLD.map((w) => w.symbol)]);
    state.lastFetch = Date.now();
    renderAll();
    setModeBadge(false);
  } catch (e) {
    console.warn('Fallo de conexión con el servidor de datos:', e);
    activateDemoMode();
  } finally {
    state.refreshing = false;
    btn.textContent = '↻ Actualizar'; btn.disabled = false;
    $('#countdown').textContent = '60';
    $('#lastUpdate').textContent = 'Actualizado ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}
function setModeBadge(demo) {
  const b = $('#dataMode');
  b.textContent = demo ? '● datos de demostración' : '● datos en directo (Yahoo Finance)';
  b.className = 'badge ' + (demo ? 'demo' : 'live');
}
function activateDemoMode() {
  state.demoMode = true;
  $('#offlineBanner').hidden = false;
  const all = [...Object.keys(DEMO), ...ALL_INDEX_SYMBOLS, ...IBEX.map((i) => i.symbol)];
  for (const s of all) { const dq = demoQuote(s); if (dq) state.quotes.set(s, dq); }
  // Relleno determinista para el resto (solo demo)
  for (const s of ALL_INDEX_SYMBOLS) {
    if (!state.quotes.has(s)) {
      const seed = hashStr(s); const price = 1000 + (seed % 20000); const pct = ((seed % 200) - 100) / 50;
      state.quotes.set(s, { symbol: s, name: s, price, prevClose: price / (1 + pct / 100), change: pct, changePct: pct, currency: 'USD', points: demoPoints(s, price, pct) });
    }
  }
  setModeBadge(true);
  renderAll();
  loadDetailChart();
  loadCompare();
}
function renderAll() {
  renderHero(); renderIbex(); renderIndexGroups(); renderWorld(); renderQuads(); renderTape(); renderWatchlist();
  renderDetailQuote();
}

/* =====================================================================
   Buscador
===================================================================== */
let searchTimer = null, searchActive = -1, searchItems = [];
function renderSearchResults(items) {
  const box = $('#searchResults');
  searchItems = items; searchActive = -1;
  if (!items.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.innerHTML = items.map((r, i) =>
    `<button type="button" data-search="${esc(r.symbol)}" data-name="${esc(r.name)}">
      <span class="sym">${esc(r.symbol)}</span><span>${esc(r.name)}</span>
      <span class="exch">${esc(r.type || '')} · ${esc(r.exchange || '')}</span></button>`).join('');
  box.hidden = false;
}
async function doSearch(q) {
  if (q.trim().length < 2) { renderSearchResults([]); return; }
  try {
    const r = await fetch(`/api/search?q=${encodeURIComponent(q.trim())}`);
    const j = await r.json();
    renderSearchResults(j.results || []);
  } catch { renderSearchResults([]); }
}

/* =====================================================================
   Eventos
===================================================================== */
function bindEvents() {
  // Delegación: selección de activos y favoritos en toda la página
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-watch]');
    if (w) { e.stopPropagation(); toggleWatch(w.dataset.watch); return; }
    const uw = e.target.closest('[data-unwatch]');
    if (uw) { e.stopPropagation(); toggleWatch(uw.dataset.unwatch); return; }
    const cmp = e.target.closest('[data-compare]');
    if (cmp) {
      const s = cmp.dataset.compare;
      state.compare.picks = state.compare.picks.includes(s)
        ? state.compare.picks.filter((x) => x !== s)
        : (state.compare.picks.length >= 4 ? [...state.compare.picks.slice(1), s] : [...state.compare.picks, s]);
      loadCompare(); return;
    }
    const sr = e.target.closest('[data-search]');
    if (sr) {
      $('#searchResults').hidden = true; $('#searchInput').value = '';
      const sym = sr.dataset.search;
      if (!state.quotes.has(sym)) { fetchQuotes([sym]).then(renderAll).catch(() => {}); }
      selectSymbol(sym, sr.dataset.name);
      document.getElementById('detalle').scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const sel = e.target.closest('[data-select]');
    if (sel) {
      selectSymbol(sel.dataset.select);
      if (window.innerWidth < 760) document.getElementById('detalle').scrollIntoView({ behavior: 'smooth' });
      return;
    }
  });

  // Buscador
  const input = $('#searchInput');
  input.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => doSearch(input.value), 260);
  });
  input.addEventListener('keydown', (e) => {
    const btns = $$('#searchResults button');
    if (!btns.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      searchActive = (searchActive + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
      btns.forEach((b, i) => b.classList.toggle('active', i === searchActive));
    } else if (e.key === 'Enter' && searchActive >= 0) {
      btns[searchActive].click();
    } else if (e.key === 'Escape') {
      $('#searchResults').hidden = true;
    }
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.searchbox')) $('#searchResults').hidden = true;
  });

  // Detalle: plazo, favorito, refresco
  $('#rangeRow').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-range]'); if (!b) return;
    state.detail.range = b.dataset.range;
    $$('#rangeRow button').forEach((x) => x.classList.toggle('active', x === b));
    loadDetailChart();
  });
  $('#watchBtn').addEventListener('click', () => toggleWatch(state.detail.symbol));
  $('#refreshBtn').addEventListener('click', refreshAll);

  // Tabla IBEX: ordenar
  $$('#ibexTable th button').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.sort;
    if (state.ibexSort.key === k) state.ibexSort.dir *= -1;
    else state.ibexSort = { key: k, dir: -1 };
    renderIbex();
  }));

  // CSV
  $('#csvBtn').addEventListener('click', () => {
    const rows = [['Ticker', 'Empresa', 'Sector', 'Precio', 'Moneda', 'Cambio_hr', 'Var_%', 'Max_52s', 'Min_52s']];
    for (const i of IBEX) {
      const q = state.quotes.get(i.symbol); if (!q) continue;
      rows.push([i.symbol, q.name, i.sector, q.price, q.currency, q.change.toFixed(4), q.changePct.toFixed(3), q.week52High ?? '', q.week52Low ?? '']);
    }
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = 'ibex35_' + new Date().toISOString().slice(0, 10) + '.csv'; a.click();
    URL.revokeObjectURL(a.href);
  });

  // Filtro grandes empresas
  $('#worldFilter').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-sector]'); if (!b) return;
    state.worldSector = b.dataset.sector;
    $$('#worldFilter button').forEach((x) => x.classList.toggle('active', x === b));
    renderWorld();
  });

  // Comparador
  $('#compareRange').addEventListener('change', (e) => { state.compare.range = e.target.value; state.compare.data.clear(); loadCompare(); });

  // Hover gráficos
  attachHover($('#mainChart'), $('#mainTooltip'), (t) => {
    const g = $('#mainChart')._geom; if (!g) return '';
    const s = g.clean[0]; const p = s && nearestPoint(s.pts, t); if (!p) return '';
    const q = state.quotes.get(state.detail.symbol);
    return `<b>${esc(fmtAxisDate(p[0], state.detail.range === '1d'))}</b><br>${fmtPrice(p[1], q?.currency, state.detail.symbol)} ${currencySymbol(q?.currency || '')}`;
  }, (t) => drawMainChart(t));

  attachHover($('#compareChart'), $('#compareTooltip'), (t) => {
    const series = $('#compareChart')._series100 || [];
    const rows = series.map((s) => {
      const p = nearestPoint(s.pts100, t); if (!p) return '';
      const first = s.pts100[0][1]; const varP = ((p[1] - first) / first) * 100;
      return `<span style="color:${s.color}">●</span> ${esc(s.name)}: <b>${p[1].toFixed(1)}</b> (${varP >= 0 ? '+' : ''}${varP.toFixed(1)} %)`;
    }).join('<br>');
    const d = series[0] ? fmtAxisDate(nearestPoint(series[0].pts100, t)[0]) : '';
    return `<b>${esc(d)}</b><br>${rows}`;
  }, (t) => {
    const series = $('#compareChart')._series100 || [];
    drawChart($('#compareChart'), series.map((s) => ({ name: s.name, color: s.color, points: s.pts100 })), { hoverTs: t, fmtY: (v) => v.toFixed(0) });
  });

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(() => { drawMainChart(); loadCompare(); }, 220);
  });
}

/* Cuenta atrás + refresco automático */
function startAutoRefresh() {
  let left = 60;
  setInterval(() => {
    renderClocks();
    if (document.hidden || state.demoMode) return;
    left--;
    $('#countdown').textContent = String(left);
    if (left <= 0) { left = 60; refreshAll(); }
  }, 1000);
}

/* =====================================================================
   Arranque
===================================================================== */
(async function init() {
  bindEvents();
  renderClocks();
  renderCompareControls();
  setModeBadge(false);
  await refreshAll();
  if (!state.demoMode) {
    await loadDetailChart();
    await loadCompare();
  }
  startAutoRefresh();
})();
