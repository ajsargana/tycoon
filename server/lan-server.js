/*
  Tycoon LAN server — serves the game AND relays online-game messages between players
  over plain HTTP, so players on the same Wi-Fi/LAN can join without any WebRTC
  (WebRTC often fails between two devices on one network).

  Run:   node server/lan-server.js 8802
  Then:  everyone opens  http://<this-computer's-LAN-IP>:8802/
  No packages needed (Node 14+).
*/
const http = require('http'), fs = require('fs'), path = require('path');
const crypto = require('crypto');
const { Worker } = require('worker_threads');
const PORT = +process.argv[2] || 8802;
const ROOT = process.argv[3] ? path.resolve(process.argv[3]) : path.resolve(__dirname, '..');
const GRACE = 45000, HOST_GRACE = 60000;   // a room host (id tycoon-*) gets longer to come back: its room dies with it
const graceOf = id => String(id).startsWith('tycoon-') ? HOST_GRACE : GRACE;
const clients = new Map();  // id -> {tk,res,buf,timer}
const pairs = new Map();    // cid -> {a,b}

/* connection log (pm2 logs tycoon): one line per connect / drop / reconnect / refused open */
const lg = (...a) => console.log(new Date().toISOString().slice(0, 19).replace('T', ' '), ...a);
const MIME = { '.xml': 'application/xml; charset=utf-8', '.webmanifest': 'application/manifest+json; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.gif': 'image/gif', '.avif': 'image/avif', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.mjs': 'text/javascript; charset=utf-8', '.map': 'application/json', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml; charset=utf-8', '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.webp': 'image/webp' };

function push(id, obj) {
  const c = clients.get(id); if (!c) return false;
  obj.n = c.n = (c.n || 0) + 1;                       // sequence number: a client that reconnects says the last one it saw and gets the rest replayed
  (c.ring || (c.ring = [])).push(obj); if (c.ring.length > 400) c.ring.shift();
  if (c.res) { try { c.res.write('data: ' + JSON.stringify(obj) + '\n\n'); } catch (_) { } }
  else { c.buf.push(obj); if (c.buf.length > 400) c.buf.shift(); }
  return true;
}
function dropPairs(id) {
  for (const [cid, p] of [...pairs]) {
    if (p.a === id || p.b === id) { lg('pair-drop', cid, p.a, '<->', p.b, '(' + id + ' left)'); pairs.delete(cid); push(p.a === id ? p.b : p.a, { k: 'close', cid }); }
  }
}
function readBody(req, cb) {
  let s = ''; req.on('data', d => { s += d; if (s.length > 262144) { req.destroy(); } }); req.on('end', () => { try { cb(JSON.parse(s || '{}')); } catch (_) { cb(null); } });
}

/* a phone that lost its network leaves a half-open stream the server cannot see: no sign of life for 60 s means gone */
setInterval(() => {
  const now = Date.now();
  for (const [id, c] of clients) if (c.res && now - (c.seen || now) > 120000) {
    lg('stale', id, 'silent', Math.round((now - c.seen) / 1000) + 's, closing stream');
    try { c.res.end(); } catch (_) { }
    c.res = null; clearTimeout(c.timer);
    c.timer = setTimeout(() => { if (clients.get(id) === c && !c.res) { lg('gone', id, '(no reconnect within grace)'); clients.delete(id); dropPairs(id); } }, graceOf(id));
  }
}, 5000);
setInterval(() => { for (const c of clients.values()) if (c.res) { try { c.res.write('data: {"k":"ka"}\n\n'); } catch (_) { } } }, 10000);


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
const LIM = { send: [40, 80], mm: [4, 12], sse: [1, 10], ping: [10, 30], room: [0.05, 3] };   // [refill per second, burst] per IP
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

/* ---------- server-run games ----------
   The lobby host hands a finished lobby to the server (POST /r/room/new). The server then runs the game's own host code in an
   isolated worker thread, as the room host `tycoon-CODE`. No phone holds the game, so nobody dropping or sleeping can freeze it. */
const INTERNAL = crypto.randomBytes(16).toString('hex');           // proves a request comes from our own worker threads
const HOSTED = new Map();                                           // code -> {w, t0, lastHuman, overAt, st}
const MAX_HOSTED = +process.env.TYCOON_MAX_HOSTED || 600;
const HOST_IDLE_MS = +process.env.TYCOON_IDLE_MS || 10 * 60000, HOST_OVER_MS = +process.env.TYCOON_OVER_MS || 2 * 60000, HOST_MAX_MS = 8 * 3600000;
const R_LIMITS = { cash: [100, 20000], go: [0, 2000], jailFine: [0, 1000], auction: [0, 1], doubleSet: [0, 1], even: [0, 1], vacationTax: [0, 1000], noJailRent: [0, 1], timer: [0, 600], room: [0, 1] };
const isInternal = req => { const h = req.headers['x-tycoon-internal']; return typeof h === 'string' && h.length === INTERNAL.length && crypto.timingSafeEqual(Buffer.from(h), Buffer.from(INTERNAL)); };
function cleanRoom(b) {
  if (!b || typeof b !== 'object') return null;
  const code = String(b.code || '').toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code) || typeof b.tk !== 'string') return null;
  if (!Array.isArray(b.players) || b.players.length < 2 || b.players.length > 6) return null;
  const seen = new Set(); let owners = 0, humans = 0;
  const players = b.players.map(p => {
    if (!p || typeof p !== 'object') return null;
    const ai = !!p.ai, tok = ai ? null : String(p.tok || '').slice(0, 32);
    if (!ai) { if (tok.length < 6 || seen.has(tok)) return null; seen.add(tok); humans++; }
    const owner = !ai && !!p.owner; if (owner) owners++;
    const name = String(p.name == null ? 'Player' : p.name).replace(/[\u0000-\u001f\u007f<>]/g, '').trim().slice(0, 14) || 'Player';
    return { name, ai, tok, owner, color: /^#[0-9a-fA-F]{6}$/.test(String(p.color)) ? String(p.color) : '#888888' };
  });
  if (players.some(p => !p) || owners !== 1 || humans < 2) return null;
  const R = {}; const rr = b.R && typeof b.R === 'object' ? b.R : {};
  for (const k of Object.keys(R_LIMITS)) { const v = +rr[k]; if (Number.isFinite(v)) R[k] = Math.min(R_LIMITS[k][1], Math.max(R_LIMITS[k][0], Math.round(v))); }
  R.room = 1;
  const world = /^[a-z0-9_-]{1,24}$/i.test(String(b.world || '')) ? String(b.world) : 'world';
  return { code, tk: b.tk, players, R, world };
}
/* take the lobby host's relay registration away and tell everyone still connected to it to walk over to the server-run room */
function takePairs(id) {          // the old host's connections: removed now, announced to their other ends once the server-run room is up
  const out = [];
  for (const [cid, p] of [...pairs]) if (p.a === id || p.b === id) { out.push({ cid, other: p.a === id ? p.b : p.a }); pairs.delete(cid); }
  return out;
}
function handoffAll(list) {
  for (const x of list) { push(x.other, { k: 'msg', cid: x.cid, data: { t: 'handoff' } }); push(x.other, { k: 'close', cid: x.cid }); }
}
function evictId(id) {
  const c = clients.get(id); if (!c) return;
  clearTimeout(c.timer); if (c.res) { try { c.res.end(); } catch (_) { } }
  clients.delete(id);
}
/* worker pool: each worker thread hosts several rooms (a V8 thread costs ~35 MB, an extra room inside one only ~5 MB) */
const ROOMS_PER_WORKER = +process.env.TYCOON_ROOMS_PER_WORKER || 12;
const MAX_WORKERS = +process.env.TYCOON_MAX_WORKERS || Math.max(1, require('os').cpus().length - 1);
const MAX_RSS_MB = +process.env.TYCOON_MAX_RSS_MB || 3000;       // above this the server stops taking new rooms (players host in their own browser instead)
const POOL = [];                                                  // {w, rooms:Set, ready, idleSince}
function spawnWorker() {
  const rec = { w: null, rooms: new Set(), idleSince: Date.now() };
  rec.w = new Worker(path.join(__dirname, 'hosted-worker.js'), { workerData: { port: PORT, secret: INTERNAL }, resourceLimits: { maxOldGenerationSizeMb: 1024, maxYoungGenerationSizeMb: 64 } });
  rec.w.on('message', m => onWorkerMsg(rec, m));
  const dead = why => { const i = POOL.indexOf(rec); if (i < 0) return; POOL.splice(i, 1); lg('worker-down', why, 'rooms=' + rec.rooms.size); for (const code of [...rec.rooms]) stopRoom(code, 'worker ' + why, true); };
  rec.w.on('error', e => dead('crash: ' + String(e && e.message).slice(0, 120)));
  rec.w.on('exit', () => dead('exit'));
  POOL.push(rec); lg('worker-up', 'workers=' + POOL.length);
  return rec;
}
function pickWorker() {
  let best = null;
  for (const r of POOL) if (r.rooms.size < ROOMS_PER_WORKER && (!best || r.rooms.size < best.rooms.size)) best = r;   // spread rooms: less to lose if one worker dies
  if (best) return best;
  if (POOL.length < MAX_WORKERS) { try { return spawnWorker(); } catch (e) { lg('worker-fail', e.message); } }
  return null;
}
function onWorkerMsg(wrec, m) {
  if (!m) return;
  if (m.k === 'worker-error') return lg('worker-error', m.e);
  if (m.k === 'ready') return;
  const rec = HOSTED.get(m.code);
  if (!rec || rec.worker !== wrec) { if (m.k === 'warn') lg('room-warn', m.code, m.e); return; }
  const code = m.code;
  if (m.k === 'loaded') {
    rec.old = takePairs('tycoon-' + code); evictId('tycoon-' + code);      // frees the room id for the server's own host
    wrec.w.postMessage({ k: 'go', code });
  } else if (m.k === 'started') {
    lg('room-started', code, 'players=' + rec.room.players.length);
    rec.finish(true);
  } else if (m.k === 'status') {
    if (process.env.TYCOON_DEBUG && JSON.stringify(m.s) !== JSON.stringify(rec.st)) lg('room-status', code, JSON.stringify(m.s));
    rec.seen = Date.now(); rec.st = m.s; if (m.s.h > 0) rec.lastHuman = Date.now();
    if (m.s.o && !rec.overAt) rec.overAt = Date.now();
  } else if (m.k === 'error') { lg('room-error', code, m.e); rec.finish(false, m.e); stopRoom(code, 'error'); }
  else if (m.k === 'warn') lg('room-warn', code, m.e);
}
function createRoom(room, ip, cb) {
  const code = room.code;
  const wrec = pickWorker();
  if (!wrec) return cb(false, 'no worker');
  let done = false;
  const rec = { worker: wrec, room, ip, t0: Date.now(), lastHuman: Date.now(), overAt: 0, st: null, old: [], seen: 0 };
  rec.finish = (ok, why) => { if (done) return; done = true; clearTimeout(timer); if (!ok) stopRoom(code, 'start failed', true); cb(ok, why); };
  const timer = setTimeout(() => rec.finish(false, 'timeout'), 15000);
  HOSTED.set(code, rec); wrec.rooms.add(code);
  wrec.w.postMessage({ k: 'create', code, payload: room });
}
function stopRoom(code, why, quiet) {
  const r = HOSTED.get(code); if (!r) return;
  HOSTED.delete(code); if (!quiet) lg('room-stop', code, why);
  const wr = r.worker; if (wr) { wr.rooms.delete(code); wr.idleSince = Date.now(); try { wr.w.postMessage({ k: 'stop', code }); } catch (_) { } }
  const id = 'tycoon-' + code; if (clients.has(id)) { dropPairs(id); evictId(id); }
}
function killWorker(wrec, why) { lg('worker-kill', why, 'rooms=' + wrec.rooms.size); try { wrec.w.terminate(); } catch (_) { } }
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { for (const code of [...HOSTED.keys()]) stopRoom(code, 'server shutdown'); process.exit(0); });
setInterval(() => {
  const now = Date.now();
  for (const [code, r] of HOSTED) {
    if (r.seen && now - r.seen > 30000) killWorker(r.worker, 'room thread stopped responding');   // a hung room blocks its whole worker: end it, the players take over
    else if (r.overAt && now - r.overAt > HOST_OVER_MS) stopRoom(code, 'game over');
    else if (now - r.lastHuman > HOST_IDLE_MS) stopRoom(code, 'nobody connected for 10 min');
    else if (now - r.t0 > HOST_MAX_MS) stopRoom(code, 'max age');
  }
  for (const wr of POOL.slice()) if (!wr.rooms.size && POOL.length > 0 && now - wr.idleSince > 120000) { POOL.splice(POOL.indexOf(wr), 1); lg('worker-retire'); try { wr.w.terminate(); } catch (_) { } }   // give the memory back
}, 5000).unref();
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  // CORS: lets the Android app (https://localhost) and other origins use this relay
  const isRelay = u.pathname.startsWith('/r/'), ip = clientIp(req), internal = isRelay && isInternal(req);
  if (isRelay && !originOk(req)) return deny(res, 403, 'forbidden origin');
  res.setHeader('Access-Control-Allow-Origin', isRelay && req.headers.origin ? req.headers.origin : '*');
  if (isRelay) res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
  if (isRelay) {
    const cls = u.pathname === '/r/ping' ? 'ping' : u.pathname === '/r/send' ? 'send' : u.pathname === '/r/sse' ? 'sse' : u.pathname === '/r/room/new' ? 'room' : 'mm';
    if (!internal && !process.env.TYCOON_NO_LIMITS && !allow(ip, cls)) return deny(res, 429, 'slow down');
  }
  if (u.pathname === '/r/ping') { res.writeHead(200, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' }); return res.end('tycoon-relay'); }

  if (u.pathname === '/r/room/info') {
    const code = String(u.searchParams.get('code') || '').toUpperCase().slice(0, 8);
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify({ hosted: HOSTED.has(code) }));
  }
  if (u.pathname === '/r/room/new' && req.method === 'POST') {
    return readBody(req, b => {
      const out = (st, o) => { res.writeHead(st, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
      const room = cleanRoom(b);
      if (!room) return out(400, { ok: 0, why: 'bad request' });
      const hc = clients.get('tycoon-' + room.code);
      if (!hc || hc.tk !== room.tk) return out(403, { ok: 0, why: 'not your room' });          // only the browser that holds the room id may hand it over
      if (HOSTED.has(room.code)) return out(409, { ok: 0, why: 'already hosted' });
      if ([...HOSTED.values()].filter(r => r.ip === ip).length >= (+process.env.TYCOON_MAX_PER_IP || 4) && !process.env.TYCOON_NO_LIMITS) return out(429, { ok: 0, why: 'too many rooms from your network' });
      if (process.memoryUsage().rss / 1048576 > MAX_RSS_MB) { lg('room-full', room.code, 'memory'); return out(503, { ok: 0, why: 'server busy' }); }
      if (HOSTED.size >= MAX_HOSTED) { lg('room-full', room.code, 'hosted=' + HOSTED.size); return out(503, { ok: 0, why: 'server busy' }); }
      lg('room-new', room.code, ip);
      createRoom(room, ip, (ok, why) => {
        if (!ok) { lg('room-fail', room.code, why); return out(500, { ok: 0, why: 'could not start' }); }
        const r = HOSTED.get(room.code); if (r && r.old) handoffAll(r.old);
        out(200, { ok: 1 });
      });
    });
  }

  /* matchmaking board: a host announces an open public room, a player looking for a match is handed one */
  if (u.pathname.startsWith('/r/mm/')) {
    const now = Date.now();
    for (const [c, e] of MM) if (now - e.t > 16000 || e.free <= 0) MM.delete(c);
    const out = o => { res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
    if (u.pathname === '/r/mm/find') {
      const below = String(u.searchParams.get('below') || '').slice(0, 8).toUpperCase();
      let pick = null; for (const [c, e] of MM) if ((!below || c < below) && (!pick || e.t < pick[1].t)) pick = [c, e];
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
    if ((!internal && !process.env.TYCOON_NO_LIMITS && (sseCount.get(ip) || 0) >= MAX_SSE_PER_IP) || (clients.size >= MAX_CLIENTS && !clients.has(id))) return deny(res, 429, 'busy');
    if (!internal) sseCount.set(ip, (sseCount.get(ip) || 0) + 1);
    let counted = !internal; const uncount = () => { if (counted) { counted = false; const n = (sseCount.get(ip) || 1) - 1; if (n > 0) sseCount.set(ip, n); else sseCount.delete(ip); } };
    res.on('close', uncount);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', 'Connection': 'keep-alive', 'X-Accel-Buffering': 'no' });
    res.write('retry: 600000\n\n');
    const old = clients.get(id);
    if (!id || (old && old.tk !== tk && old.res && Date.now() - (old.seen || 0) < 20000)) { lg('sse-taken', id, ip); res.write('data: {"k":"taken"}\n\n'); return res.end(); }
    let c = old, fresh = false;
    if (c && c.tk === tk) { clearTimeout(c.timer); if (c.res) { try { c.res.end(); } catch (_) { } } }
    else { if (old) { clearTimeout(old.timer); dropPairs(id); } c = { tk, res: null, buf: [], ring: [], n: 0, timer: null, seen: Date.now() }; clients.set(id, c); fresh = true; }
    c.res = res; c.seen = Date.now();
    lg(fresh ? 'sse-new' : 'sse-resume', id, ip, 'clients=' + clients.size);
    const lastQ = u.searchParams.get('last');
    let replay = null, gap = false;
    if (!fresh && lastQ !== null && lastQ !== '' && !isNaN(+lastQ)) {   // client told us what it saw: replay everything after it
      const last = +lastQ, ring = c.ring || [];
      replay = ring.filter(o => o.n > last);
      gap = (c.n || 0) > last && (!ring.length || ring[0].n > last + 1);   // part of what it missed is no longer kept
      if (gap) lg('replay-gap', id, 'last=' + last, 'have=' + (ring.length ? ring[0].n : '-') + '..' + (c.n || 0));
      else if (replay.length) lg('replay', id, replay.length + ' msgs');
    }
    res.write('data: {"k":"ready","ka":1' + (fresh || gap ? ',"fresh":1' : '') + '}\n\n');
    if (gap) c.buf.length = 0;
    const b = replay && !gap ? replay : (gap ? [] : c.buf.splice(0));
    if (replay) c.buf.length = 0;
    b.forEach(o => res.write('data: ' + JSON.stringify(o) + '\n\n'));
    req.on('close', () => {
      if (c.res !== res) return;
      c.res = null;
      lg('sse-closed', id, '(waiting ' + graceOf(id) / 1000 + 's for reconnect)');
      c.timer = setTimeout(() => { if (clients.get(id) === c && !c.res) { lg('gone', id, '(no reconnect within grace)'); clients.delete(id); dropPairs(id); } }, graceOf(id));
    });
    return;
  }

  if (u.pathname === '/r/send' && req.method === 'POST') {
    return readBody(req, b => {
      const fail = [];
      if (b && Array.isArray(b.msgs) && b.msgs.length <= MAX_MSGS) {
        const me = clients.get(b.from);
        if (me && me.tk === b.tk) me.seen = Date.now();
        if (!me || me.tk !== b.tk) { lg('send-410', b.from, me ? 'token mismatch' : 'unknown to relay'); res.writeHead(410, { 'Content-Type': 'application/json' }); return res.end('{"gone":1}'); }
        for (const m of b.msgs) {
          if (!m || typeof m.to !== 'string' || m.to.length > 80) continue;
          if (m.k === 'msg' && JSON.stringify(m.data || '').length > MAX_MSG_BYTES) continue;
          if (m.k !== 'open' && !String(m.cid).startsWith('v|')) { const pr = pairs.get(m.cid); if (!pr || !((pr.a === b.from && pr.b === m.to) || (pr.b === b.from && pr.a === m.to))) continue; }   // only the two ends of a connection may speak on it
          if (m.k === 'open') {
            const t = clients.get(m.to);
            if (!t || !t.res) { lg('open-fail', b.from, '->', m.to, t ? '(target stream down)' : '(target not registered)'); fail.push(m.cid); continue; }
            if (pairs.has(m.cid)) continue;   // a retried batch must not open the same connection twice
            lg('open', b.from, '->', m.to); pairs.set(m.cid, { a: b.from, b: m.to }); push(m.to, { k: 'open', from: b.from, cid: m.cid });
          } else if (m.k === 'ack') push(m.to, { k: 'ack', cid: m.cid });
          else if (m.k === 'msg') push(m.to, { k: 'msg', cid: m.cid, data: m.data });
          else if (m.k === 'close') { lg('close', b.from, '->', m.to); pairs.delete(m.cid); push(m.to, { k: 'close', cid: m.cid }); }
        }
      }
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ fail }));
    });
  }

  // static files
  return serveStatic(req, res, u);
}).listen(PORT, '0.0.0.0', () => console.log('Tycoon LAN server on port ' + PORT + ' — serving ' + ROOT));
