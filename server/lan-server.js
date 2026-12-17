/*
  Tycoon LAN server — serves the game AND relays online-game messages between players
  over plain HTTP, so players on the same Wi-Fi/LAN can join without any WebRTC
  (WebRTC often fails between two devices on one network).

  Run:   node server/lan-server.js 8802
  Then:  everyone opens  http://<this-computer's-LAN-IP>:8802/
  No packages needed (Node 14+).
*/
const http = require('http'), fs = require('fs'), path = require('path');
const PORT = +process.argv[2] || 8802;
const ROOT = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(__dirname, '..');
const GRACE = 8000;
const clients = new Map();  // id -> {tk,res,buf,timer}
const pairs = new Map();    // cid -> {a,b}

const MIME = { '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.gif': 'image/gif', '.avif': 'image/avif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mjs': 'text/javascript; charset=utf-8', '.map': 'application/json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.webp': 'image/webp' };

function push(id, obj) {
  const c = clients.get(id); if (!c) return false;
  if (c.res) { try { c.res.write('data: ' + JSON.stringify(obj) + '\n\n'); } catch (_) { } }
  else { c.buf.push(obj); if (c.buf.length > 400) c.buf.shift(); }
  return true;
}
function dropPairs(id) {
  for (const [cid, p] of [...pairs]) {
    if (p.a === id || p.b === id) { pairs.delete(cid); push(p.a === id ? p.b : p.a, { k: 'close', cid }); }
  }
}
function readBody(req, cb) {
  let s = ''; req.on('data', d => { s += d; if (s.length > 262144) { req.destroy(); } }); req.on('end', () => { try { cb(JSON.parse(s || '{}')); } catch (_) { cb(null); } });
}

setInterval(() => { for (const c of clients.values()) if (c.res) { try { c.res.write(':\n\n'); } catch (_) { } } }, 10000);


/* ---------- static file serving: caching, compression, security ---------- */
const zlib = require('zlib');
const ROOT_SEP = ROOT.endsWith(path.sep) ? ROOT : ROOT + path.sep;
const COMPRESSIBLE = /^(text\/|application\/(javascript|json|xml|manifest\+json)|image\/svg\+xml)/;
const BLOCKED_TOP = new Set(['server', 'android-app', 'play-store', 'node_modules']);
const SEC = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' };
const fcache = new Map(); // file -> {mtimeMs,size,etag,raw,gz,br}
function cacheControl(ext, f) {
  if (ext === '.html') return 'public, max-age=300, must-revalidate';
  if (ext === '.png' || ext === '.jpg' || ext === '.webp' || ext === '.avif' || ext === '.gif' || ext === '.ico' || ext === '.woff2' || ext === '.woff') return 'public, max-age=2592000';
  if (ext === '.js' || ext === '.css') return 'public, max-age=3600, must-revalidate';
  if (ext === '.txt' || ext === '.xml' || ext === '.webmanifest') return 'public, max-age=3600, must-revalidate';
  return 'public, max-age=3600, must-revalidate';
}
function sendStatic(req, res, f, st, status) {
  const ext = path.extname(f).toLowerCase();
  const type = MIME[ext] || 'application/octet-stream';
  let ent = fcache.get(f);
  const send = (ent) => {
    const h = Object.assign({ 'Content-Type': type, 'Vary': 'Accept-Encoding', 'Cache-Control': status === 200 ? cacheControl(ext, f) : 'no-cache' }, SEC);
    if (status === 200) { h['ETag'] = ent.etag; h['Last-Modified'] = new Date(ent.mtimeMs).toUTCString(); }
    if (status === 200) {
      const inm = req.headers['if-none-match'], ims = req.headers['if-modified-since'];
      let fresh = false;
      if (inm) fresh = inm.split(',').some(t => { t = t.trim().replace(/^W\//, ''); return t === '*' || t === ent.etag; });
      else if (ims) { const t = Date.parse(ims); fresh = !isNaN(t) && Math.floor(ent.mtimeMs / 1000) * 1000 <= t; }
      if (fresh) { res.writeHead(304, h); return res.end(); }
    }
    let body = ent.raw;
    if (COMPRESSIBLE.test(type) && body.length > 512) {
      const ae = String(req.headers['accept-encoding'] || '');
      if (/\bbr\b/.test(ae)) { h['Content-Encoding'] = 'br'; body = ent.br || (ent.br = zlib.brotliCompressSync(ent.raw, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 10, [zlib.constants.BROTLI_PARAM_SIZE_HINT]: ent.raw.length } })); }
      else if (/\bgzip\b/.test(ae)) { h['Content-Encoding'] = 'gzip'; body = ent.gz || (ent.gz = zlib.gzipSync(ent.raw, { level: 9 })); }
    }
    h['Content-Length'] = body.length;
    res.writeHead(status, h);
    res.end(req.method === 'HEAD' ? undefined : body);
  };
  if (ent && ent.mtimeMs === st.mtimeMs && ent.size === st.size) return send(ent);
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain' }, SEC)); return res.end('not found'); }
    ent = { mtimeMs: st.mtimeMs, size: st.size, raw: d, etag: '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"' };
    if (d.length < 2e6) fcache.set(f, ent); // keep memo for modest files only
    send(ent);
  });
}
function notFound(req, res) {
  const f = path.join(ROOT, '404.html');
  fs.stat(f, (e, st) => { if (e || !st.isFile()) { res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-cache' }, SEC)); return res.end(req.method === 'HEAD' ? undefined : 'not found'); } sendStatic(req, res, f, st, 404); });
}
function serveStatic(req, res, u) {
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405, { Allow: 'GET, HEAD, OPTIONS' }); return res.end(); }
  let p;
  try { p = decodeURIComponent(u.pathname); } catch (_) { res.writeHead(400); return res.end(); }
  if (p.indexOf('\0') >= 0) { res.writeHead(400); return res.end(); }
  const segs = p.split('/').filter(Boolean);
  const wk = segs[0] === '.well-known' && segs.length === 2 && /^[a-z0-9._-]+$/i.test(segs[1]) && !segs[1].startsWith('.');   // only /.well-known/<file> (e.g. assetlinks.json)
  if ((!wk && segs.some(s => s.startsWith('.'))) || BLOCKED_TOP.has(segs[0])) return notFound(req, res);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.resolve(ROOT, '.' + path.sep + p);
  if (f !== ROOT && !f.startsWith(ROOT_SEP)) return notFound(req, res);
  const tryFile = (file, cb) => fs.stat(file, (e, st) => cb(!e && st.isFile() ? st : null));
  tryFile(f, st => {
    if (st) {
      const ext = path.extname(f).toLowerCase();
      if (!MIME[ext]) return notFound(req, res); // whitelist: only known web types (hides .py, .md, etc.)
      // canonicalize /index.html -> / and /x.html -> /x (single URL per page)
      if (ext === '.html' && /\.html$/.test(u.pathname) && !req.headers['x-no-canon']) {
        const clean = u.pathname.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
        res.writeHead(301, Object.assign({ Location: (clean || '/') + u.search, 'Cache-Control': 'public, max-age=3600' }, SEC)); return res.end();
      }
      return sendStatic(req, res, f, st, 200);
    }
    if (!path.extname(f)) { // clean URL: /how-to-play -> how-to-play.html
      const g = f.replace(/\/+$/, '') + '.html';
      return tryFile(g, st2 => st2 ? sendStatic(req, res, g, st2, 200) : notFound(req, res));
    }
    notFound(req, res);
  });
}


/* ---- abuse protection for the public relay (/r/*) ---- */
const ALLOW_ORIGINS = new Set(['https://tycoongame.website', 'https://www.tycoongame.website', 'https://localhost', 'http://localhost', 'capacitor://localhost', 'ionic://localhost', 'https://appassets.androidplatform.net']);
const LIM = { send: [40, 80], mm: [4, 12], sse: [1, 10], ping: [10, 30] };   // [refill per second, burst] per IP
const MAX_SSE_PER_IP = 25, MAX_CLIENTS = 4000, MAX_MM = 1500, MAX_MSGS = 200, MAX_MSG_BYTES = 120000;
const buckets = new Map(), sseCount = new Map();
function clientIp(req) {
  const a = req.socket.remoteAddress || '';
  if (a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1') return String(req.headers['x-forwarded-for'] || a).split(',')[0].trim();
  return a;
}
function allow(ip, cls) {
  const [rate, burst] = LIM[cls], now = Date.now(), k = ip + '|' + cls;
  let b = buckets.get(k); if (!b) { b = { t: burst, ts: now }; buckets.set(k, b); }
  b.t = Math.min(burst, b.t + (now - b.ts) / 1000 * rate); b.ts = now;
  if (b.t < 1) return false; b.t -= 1; return true;
}
setInterval(() => { const now = Date.now(); for (const [k, b] of buckets) if (now - b.ts > 120000) buckets.delete(k); }, 60000).unref();
function originOk(req) {
  const o = req.headers.origin; if (!o) return true;                 // native/non-browser clients send none; rate limits cover them
  if (ALLOW_ORIGINS.has(o)) return true;
  try { return new URL(o).host === req.headers.host; } catch (_) { return false; }   // same-origin (LAN use)
}
function deny(res, code, msg) { res.writeHead(code, { 'Content-Type': 'text/plain', 'Retry-After': '5' }); res.end(msg); }

const MM = new Map();
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  // CORS: lets the Android app (https://localhost) and other origins use this relay
  const isRelay = u.pathname.startsWith('/r/'), ip = clientIp(req);
  if (isRelay && !originOk(req)) return deny(res, 403, 'forbidden origin');
  res.setHeader('Access-Control-Allow-Origin', isRelay && req.headers.origin ? req.headers.origin : '*');
  if (isRelay) res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (isRelay) {
    const cls = u.pathname === '/r/ping' ? 'ping' : u.pathname === '/r/send' ? 'send' : u.pathname === '/r/sse' ? 'sse' : 'mm';
    if (!allow(ip, cls)) return deny(res, 429, 'slow down');
  }
  if (u.pathname === '/r/ping') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('tycoon-relay'); }

  /* matchmaking board: a host announces an open public room, a player looking for a match is handed one */
  if (u.pathname.startsWith('/r/mm/')) {
    const now = Date.now();
    for (const [c, e] of MM) if (now - e.t > 16000 || e.free <= 0) MM.delete(c);
    const out = o => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/r/mm/find') {
      let pick = null; for (const [c, e] of MM) if (!pick || e.t < pick[1].t) pick = [c, e];
      if (pick) { pick[1].free--; return out({ code: pick[0] }); }
      return out({ code: null });
    }
    if (req.method === 'POST') {
      let b = ''; req.on('data', d => { b += d; if (b.length > 2000) req.destroy(); });
      return req.on('end', () => { let j = {}; try { j = JSON.parse(b); } catch (_) {}
        const code = String(j.code || '').slice(0, 8).toUpperCase();
        if (u.pathname === '/r/mm/open' && code && (MM.size < MAX_MM || MM.has(code))) MM.set(code, { t: Date.now(), free: Math.min(5, Math.max(1, +j.free || 3)) });
        if (u.pathname === '/r/mm/close') MM.delete(code);
        out({ ok: 1 }); });
    }
    return out({});
  }

  if (u.pathname === '/r/sse') {
    const id = (u.searchParams.get('id') || '').slice(0, 80), tk = (u.searchParams.get('tk') || '').slice(0, 40);
    if ((sseCount.get(ip) || 0) >= MAX_SSE_PER_IP || (clients.size >= MAX_CLIENTS && !clients.has(id))) return deny(res, 429, 'busy');
    sseCount.set(ip, (sseCount.get(ip) || 0) + 1);
    let counted = true; const uncount = () => { if (counted) { counted = false; const n = (sseCount.get(ip) || 1) - 1; if (n > 0) sseCount.set(ip, n); else sseCount.delete(ip); } };
    res.on('close', uncount);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 600000\n\n');
    const old = clients.get(id);
    if (!id || (old && old.tk !== tk && old.res)) { res.write('data: {"k":"taken"}\n\n'); return res.end(); }
    let c = old;
    if (c && c.tk === tk) { clearTimeout(c.timer); if (c.res) { try { c.res.end(); } catch (_) { } } }
    else { if (old) { clearTimeout(old.timer); dropPairs(id); } c = { tk, res: null, buf: [], timer: null }; clients.set(id, c); }
    c.res = res;
    res.write('data: {"k":"ready"}\n\n');
    const b = c.buf.splice(0); b.forEach(o => res.write('data: ' + JSON.stringify(o) + '\n\n'));
    req.on('close', () => {
      if (c.res !== res) return;
      c.res = null;
      c.timer = setTimeout(() => { if (clients.get(id) === c && !c.res) { clients.delete(id); dropPairs(id); } }, GRACE);
    });
    return;
  }

  if (u.pathname === '/r/send' && req.method === 'POST') {
    return readBody(req, b => {
      const fail = [];
      if (b && Array.isArray(b.msgs) && b.msgs.length <= MAX_MSGS) {
        const me = clients.get(b.from);
        if (!me || me.tk !== b.tk) { res.writeHead(410, { 'Content-Type': 'application/json' }); return res.end('{"gone":1}'); }
        for (const m of b.msgs) {
          if (!m || typeof m.to !== 'string' || m.to.length > 80) continue;
          if (m.k === 'msg' && JSON.stringify(m.data || '').length > MAX_MSG_BYTES) continue;
          if (m.k === 'open') {
            const t = clients.get(m.to);
            if (!t || !t.res) { fail.push(m.cid); continue; }
            pairs.set(m.cid, { a: b.from, b: m.to }); push(m.to, { k: 'open', from: b.from, cid: m.cid });
          } else if (m.k === 'ack') push(m.to, { k: 'ack', cid: m.cid });
          else if (m.k === 'msg') push(m.to, { k: 'msg', cid: m.cid, data: m.data });
          else if (m.k === 'close') { pairs.delete(m.cid); push(m.to, { k: 'close', cid: m.cid }); }
        }
      }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ fail }));
    });
  }

  // static files
  return serveStatic(req, res, u);
}).listen(PORT, '0.0.0.0', () => console.log('Tycoon LAN server on port ' + PORT + ' — serving ' + ROOT));
