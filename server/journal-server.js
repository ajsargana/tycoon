/*
  Journal front for researcherstop.shop.

  To anyone without the access cookie this site is a small academic journal and nothing else.
  Typing the access code into the "Search" box on the home page sets a signed cookie; from then on
  the SAME address ("/", including invite links such as /?join=XXXX) serves the game for ONE page load.
  A reload, back or copy-pasted link shows the journal again; typing the code again re-enters (the game reconnects to its seat).
  There is no game URL to find: no game page, no game asset, no relay endpoint answers without the cookie.

  Run:  node server/journal-server.js 8803        (listens on 127.0.0.1 only; nginx terminates TLS in front)
  The game relay (/r/*) is forwarded to the existing server on 127.0.0.1:8802, which is left untouched.
  Env:  JOURNAL_CODE (default: the built-in code), GAME_UPSTREAM_PORT (default 8802)
*/
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const C = require('./journal-content.js');
const PORT = +process.argv[2] || 8803;
const UP_PORT = +process.env.GAME_UPSTREAM_PORT || 8802;
const ROOT = path.resolve(__dirname, '..');
const COOKIE = 'mj_s', COOKIE_HOURS = 12;
const sha = s => crypto.createHash('sha256').update(s).digest();
const CODE_HASH = process.env.JOURNAL_CODE ? sha(String(process.env.JOURNAL_CODE).trim().toLowerCase()) : Buffer.from('03e3d86e629fc0a9adb5ed607f65ef3ff2f14b5a933a9b65895bff73a1df1fcf', 'hex');

/* ---------- signing secret (created once, never served, never committed) ---------- */
const SECRET_FILE = path.join(__dirname, '.journal-secret');
let SECRET;
try { SECRET = fs.readFileSync(SECRET_FILE); } catch (_) { SECRET = crypto.randomBytes(32); fs.writeFileSync(SECRET_FILE, SECRET, { mode: 0o600 }); }
const sign = s => crypto.createHmac('sha256', SECRET).update(s).digest('base64url');
function makeToken() { const exp = (Date.now() + COOKIE_HOURS * 36e5).toString(36), n = crypto.randomBytes(6).toString('base64url'), p = exp + '.' + n; return p + '.' + sign(p); }
function tokenOk(t) {
  const m = /^([0-9a-z]+)\.([\w-]+)\.([\w-]+)$/.exec(t || ''); if (!m) return false;
  const good = Buffer.from(sign(m[1] + '.' + m[2])), got = Buffer.from(m[3]);
  return good.length === got.length && crypto.timingSafeEqual(good, got) && parseInt(m[1], 36) > Date.now();
}
function authed(req) {
  const m = new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)').exec(req.headers.cookie || '');
  return !!m && tokenOk(m[1]);
}
/* One-time ticket: typing the code earns exactly ONE page load of the game. Reload / copy-paste / back => journal again. */
const tickets = new Map();
setInterval(() => { const n = Date.now(); for (const [k, e] of tickets) if (e < n) tickets.delete(k); }, 3e4).unref();
const newTicket = () => { const t = crypto.randomBytes(18).toString('base64url'); tickets.set(t, Date.now() + 30000); return t; };
function takeTicket(req) {
  const m = /(?:^|;\s*)mj_t=([\w-]+)/.exec(req.headers.cookie || ''); if (!m) return false;
  const e = tickets.get(m[1]); tickets.delete(m[1]); return !!e && e > Date.now();
}
const cookieHdr = (v, maxAge) => COOKIE + '=' + v + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=' + maxAge;

/* ---------- guess protection: 6 wrong codes from one address => locked out for 5 minutes ---------- */
const fails = new Map();
const lockedOut = ip => { const f = fails.get(ip); return !!f && f.until > Date.now(); };
function failed(ip) {
  const now = Date.now(); let f = fails.get(ip);
  if (!f || now - f.first > 10 * 6e4) f = { n: 0, first: now, until: 0 };
  if (++f.n >= 6) f.until = now + 5 * 6e4;
  fails.set(ip, f);
}
setInterval(() => { const now = Date.now(); for (const [k, f] of fails) if (now - f.first > 30 * 6e4 && f.until < now) fails.delete(k); }, 6e4).unref();
const pace = new Map();
function paceOk(ip) { const now = Date.now(), a = (pace.get(ip) || []).filter(t => now - t < 6e4); a.push(now); pace.set(ip, a); return a.length <= 12; }
setInterval(() => pace.clear(), 10 * 6e4).unref();
const clientIp = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();

/* ---------- html helpers ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const FAVICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="4" fill="#7a1f2b"/><text x="16" y="23" font-family="Georgia,serif" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">M</text></svg>';
const CSS = `
:root{--ink:#1d1d1f;--mut:#5f6368;--rule:#d9d6cf;--acc:#7a1f2b;--bg:#fbfaf7}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.65 Georgia,'Times New Roman',serif}
a{color:var(--acc);text-decoration:none}a:hover{text-decoration:underline}
.w{max-width:960px;margin:0 auto;padding:0 20px}
.top{border-bottom:1px solid var(--rule);font:12.5px/1 system-ui,-apple-system,Segoe UI,sans-serif;color:var(--mut)}
.top .w{display:flex;justify-content:space-between;padding-top:9px;padding-bottom:9px;gap:12px;flex-wrap:wrap}
.mast{padding:30px 0 18px;border-bottom:3px double var(--ink)}
.mast h1{margin:0;font-size:33px;line-height:1.15;font-weight:700;letter-spacing:.2px}
.mast h1 a{color:var(--ink)}
.mast p{margin:6px 0 0;color:var(--mut);font-style:italic}
nav{border-bottom:1px solid var(--rule);font:14px system-ui,-apple-system,Segoe UI,sans-serif}
nav .w{display:flex;gap:22px;flex-wrap:wrap;align-items:center;padding-top:11px;padding-bottom:11px}
nav a{color:var(--ink)}nav a:hover{color:var(--acc);text-decoration:none}
form.s{margin-left:auto;display:flex;gap:6px}
form.s input{font:14px system-ui,sans-serif;padding:6px 10px;border:1px solid #bdb9af;background:#fff;width:230px;max-width:100%;border-radius:2px}
form.s button{font:13px system-ui,sans-serif;padding:6px 12px;border:1px solid var(--acc);background:var(--acc);color:#fff;border-radius:2px;cursor:pointer}
main{padding:26px 0 50px}
h2.sec{font:600 13px system-ui,sans-serif;text-transform:uppercase;letter-spacing:.09em;color:var(--mut);margin:0 0 4px}
.iss{font-size:22px;margin:0 0 6px}
.art{padding:18px 0;border-top:1px solid var(--rule)}
.art .t{font:12px system-ui,sans-serif;color:var(--acc);text-transform:uppercase;letter-spacing:.07em}
.art h3{margin:3px 0 4px;font-size:21px;line-height:1.3}
.art h3 a{color:var(--ink)}.art h3 a:hover{color:var(--acc)}
.au{font-size:15px;color:#333}.ab{font-size:15.5px;color:#333;margin:6px 0}
.mt{font:12.5px system-ui,sans-serif;color:var(--mut)}
#none{display:none;padding:22px 0;color:var(--mut);font-style:italic}
article h1{font-size:30px;line-height:1.25;margin:6px 0 10px}
article h2{font-size:21px;margin:26px 0 4px}
article .abs{background:#f3f1ea;border-left:3px solid var(--acc);padding:12px 18px;margin:18px 0;font-size:16px}
.kw span{display:inline-block;font:12.5px system-ui,sans-serif;border:1px solid var(--rule);padding:2px 9px;margin:0 6px 6px 0;border-radius:99px;color:#444}
ol.r{font-size:14.5px;color:#333}
footer{border-top:1px solid var(--rule);padding:22px 0 40px;font:13px/1.6 system-ui,sans-serif;color:var(--mut)}
@media(max-width:640px){.mast h1{font-size:25px}form.s{margin-left:0;width:100%}form.s input{flex:1;width:auto}.iss{font-size:19px}}`;
function page(title, body, extra) {
  return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(title) + '</title>' +
    '<meta name="description" content="' + esc(C.name) + ': open-access research in hydrology and the advanced sciences.">' +
    '<link rel="icon" href="/favicon.svg" type="image/svg+xml"><style>' + CSS + '</style></head><body>' +
    '<div class="top"><div class="w"><span>Open-access research digest</span><span>Hydrology · Earth systems · Physical sciences</span></div></div>' +
    '<header class="mast"><div class="w"><h1><a href="/">' + esc(C.name) + '</a></h1><p>A reading list of recent open-access research in hydrology and the advanced sciences</p></div></header>' +
    '<nav><div class="w"><a href="/">Latest</a><a href="/subject/hydrology">Hydrology</a><a href="/subject/advanced-sciences">Advanced sciences</a><a href="/about">About</a>' +
    '<form class="s" id="sf" role="search" autocomplete="off"><input id="q" name="q" type="search" placeholder="Search articles, authors, keywords" aria-label="Search" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="submit">Search</button></form></div></nav>' +
    '<main><div class="w">' + body + '</div></main>' +
    '<footer><div class="w">Entries with a DOI reproduce the abstract of an open-access article published under a Creative Commons Attribution 4.0 licence, with a link to the original; copyright remains with the authors and journals. Other entries are digest working papers.<br><a href="/about">About this digest</a></div></footer>' +
    (extra || '') + SEARCH_JS + '</body></html>';
}
/* The search box filters the list for real. Pressing Enter also sends the text to the server, which checks it
   against the access code (the code is never in this page). */
const SEARCH_JS = `<script>(function(){var f=document.getElementById('sf'),q=document.getElementById('q'),none=document.getElementById('none');
function filt(){var v=q.value.trim().toLowerCase(),a=document.querySelectorAll('.art'),n=0;a.forEach(function(e){var m=!v||e.textContent.toLowerCase().indexOf(v)>=0;e.style.display=m?'':'none';if(m)n++});if(none)none.style.display=(v&&!n)?'block':'none'}
q.addEventListener('input',filt);
f.addEventListener('submit',function(e){e.preventDefault();var v=q.value.trim();if(!v)return;
fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:v}),credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){if(j&&j.k){if(location.pathname==='/')location.reload();else location.href='/'}else{filt()}}).catch(function(){})});
if('serviceWorker' in navigator){navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister()})}).catch(function(){})}})();</script>`;

const cite = a => a.authors.slice(0, 4).map(esc).join(', ') + (a.authors.length > 4 ? ' et al.' : '');
const src = a => '<i>' + esc(a.journal) + '</i>' + (a.ref ? ', ' + esc(a.ref) : '') + ' (' + a.year + ')';
function listItem(a) {
  return '<div class="art"><div class="t">' + esc(a.topic) + '</div><h3><a href="/article/' + a.slug + '">' + esc(a.title) + '</a></h3><div class="au">' + cite(a) + '</div>' +
    '<p class="ab">' + esc(a.abstract.slice(0, 260).replace(/\s+\S*$/, '')) + '…</p><div class="mt">' + src(a) + ' · <a href="/article/' + a.slug + '">Abstract</a></div></div>';
}
const slugOf = t => t.toLowerCase().replace(/[^a-z]+/g, '-');
const list = (title, arr) => page(title, '<h2 class="sec">' + esc(title === C.name ? 'Latest additions' : title) + '</h2>' + arr.map(listItem).join('') + '<div id="none">No articles match your search.</div>');
const HOME = () => list(C.name, C.articles);
const SUBJECT = t => list(t, C.articles.filter(a => a.topic === t));
function articlePage(a) {
  const body = '<article><div class="mt"><a href="/">Latest</a> › <a href="/subject/' + slugOf(a.topic) + '">' + esc(a.topic) + '</a></div><h1>' + esc(a.title) + '</h1><div class="au"><b>' + a.authors.map(esc).join(', ') + '</b></div>' +
    '<div class="mt" style="margin-top:6px">' + src(a) + ' · Published ' + esc(a.date) + ' · ' + (a.doi ? '<a href="https://doi.org/' + a.doi + '" rel="noopener noreferrer" target="_blank">doi:' + a.doi + '</a>' : esc(a.pre)) + '</div>' +
    '<div class="abs"><b>Abstract.</b> ' + esc(a.abstract) + '</div>' + (a.body || []).map(b => '<h2>' + esc(b[0]) + '</h2><p>' + esc(b[1]) + '</p>').join('') +
    (a.doi ? '<p class="mt">Abstract reproduced from the original article, published open access under a <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener noreferrer" target="_blank">CC BY 4.0</a> licence. © the authors. <a href="https://doi.org/' + a.doi + '" rel="noopener noreferrer" target="_blank">Read the full article at the publisher →</a></p>' : '<p class="mt">Digest working paper ' + esc(a.pre) + '. Not peer reviewed.</p>') + '</article>';
  return page(a.title + ' | ' + C.short, body);
}
const ABOUT = () => page('About | ' + C.short, '<h2 class="sec">About this digest</h2><p>' + esc(C.name) + ' is a small internal reading list of recent open-access research in hydrology (streamflow, drought, groundwater, glaciers and snow) and in the advanced physical sciences (quantum information, superconducting devices, photovoltaic materials).</p><p>Entries with a DOI reproduce the abstract of an open-access article published under the Creative Commons Attribution 4.0 licence, with a link to the original. Entries numbered MRD-2026-xxx are digest working papers that have not been peer reviewed.</p>');
const NOTFOUND = () => page('Page not found | ' + C.short, '<h2 class="sec">404</h2><p>The page you requested could not be found. Return to the <a href="/">latest additions</a>.</p>');

/* ---------- the game, rewritten so its page and tab look like the journal ---------- */
let gameCache = null;
function gameHtml() {
  const f = path.join(ROOT, 'index.html'), st = fs.statSync(f);
  if (gameCache && gameCache.m === st.mtimeMs) return gameCache.h;
  let h = fs.readFileSync(f, 'utf8');
  h = h.replace(/<title>[\s\S]*?<\/title>/, '<title>' + esc(C.short) + ' · Reader</title>')
    .replace(/<meta name="description"[^>]*>/, '').replace(/<link rel="canonical"[^>]*>/, '')
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex,nofollow">')
    .replace(/<meta (?:property="og:|name="twitter:)[^>]*>\s*/g, '')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '')
    .replace(/<link rel="manifest"[^>]*>/, '').replace(/<link rel="apple-touch-icon"[^>]*>/, '')
    .replace(/<link rel="icon"[^>]*>/, '<link rel="icon" href="/favicon.svg" type="image/svg+xml">')
    .replace(/<meta name="(?:application-name|apple-mobile-web-app-title|keywords)"[^>]*>/g, '');
  gameCache = { m: st.mtimeMs, h };
  return h;
}
const GAME_ASSETS = new Set(['/art.js', '/peerjs.min.js', '/net-config.js']);
const MIME = { '.js': 'text/javascript; charset=utf-8', '.png': 'image/png', '.webp': 'image/webp' };
const fc = new Map();
function sendFile(req, res, f, headers) {
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) return notFound(req, res);
    const ext = path.extname(f).toLowerCase(), type = MIME[ext]; if (!type) return notFound(req, res);
    let ent = fc.get(f);
    const go = ent => {
      const etag = '"' + st.size.toString(16) + '-' + Math.floor(st.mtimeMs).toString(16) + '"';
      const h = Object.assign({ 'Content-Type': type, 'ETag': etag, 'Cache-Control': 'private, max-age=3600', 'Vary': 'Accept-Encoding, Cookie', 'X-Content-Type-Options': 'nosniff', 'X-Robots-Tag': 'noindex' }, headers);
      if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
      let body = ent.raw; const ae = String(req.headers['accept-encoding'] || '');
      if (ext === '.js' && body.length > 512) {
        if (/\bbr\b/.test(ae)) { h['Content-Encoding'] = 'br'; body = ent.br || (ent.br = zlib.brotliCompressSync(ent.raw)); }
        else if (/\bgzip\b/.test(ae)) { h['Content-Encoding'] = 'gzip'; body = ent.gz || (ent.gz = zlib.gzipSync(ent.raw, { level: 9 })); }
      }
      h['Content-Length'] = body.length; res.writeHead(200, h); res.end(req.method === 'HEAD' ? undefined : body);
    };
    if (ent && ent.m === st.mtimeMs) return go(ent);
    fs.readFile(f, (e2, d) => { if (e2) return notFound(req, res); ent = { m: st.mtimeMs, raw: d }; fc.set(f, ent); go(ent); });
  });
}

function sendHtml(req, res, html, status, priv, extra) {
  const ae = String(req.headers['accept-encoding'] || ''), h = {
    'Content-Type': 'text/html; charset=utf-8', 'Vary': 'Accept-Encoding, Cookie', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'no-referrer', 'Cache-Control': priv ? 'private, no-store' : 'public, max-age=300', 'X-Robots-Tag': priv ? 'noindex, nofollow' : 'all'
  };
  let body = Buffer.from(html);
  if (/\bbr\b/.test(ae)) { h['Content-Encoding'] = 'br'; body = zlib.brotliCompressSync(body, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); }
  else if (/\bgzip\b/.test(ae)) { h['Content-Encoding'] = 'gzip'; body = zlib.gzipSync(body); }
  if (extra) Object.assign(h, extra);
  h['Content-Length'] = body.length; res.writeHead(status, h); res.end(req.method === 'HEAD' ? undefined : body);
}
function notFound(req, res) { sendHtml(req, res, NOTFOUND(), 404, false); }

/* ---------- relay pass-through (only reached with a valid cookie) ---------- */
function relay(req, res, u) {
  const h = { host: req.headers.host, 'x-forwarded-for': clientIp(req), 'content-type': req.headers['content-type'], 'content-length': req.headers['content-length'], origin: req.headers.origin, accept: req.headers.accept };
  Object.keys(h).forEach(k => h[k] === undefined && delete h[k]);
  const pr = http.request({ host: '127.0.0.1', port: UP_PORT, method: req.method, path: u.pathname + u.search, headers: h }, ur => {
    const oh = Object.assign({}, ur.headers); delete oh['access-control-allow-origin'];
    oh['cache-control'] = 'no-store'; oh['x-robots-tag'] = 'noindex';
    res.writeHead(ur.statusCode, oh); ur.pipe(res);
    res.on('close', () => ur.destroy());
  });
  pr.on('error', () => { if (!res.headersSent) { res.writeHead(502); } res.end(); });
  res.on('close', () => pr.destroy());
  req.pipe(pr);
}

http.createServer((req, res) => {
  let u; try { u = new URL(req.url, 'http://x'); } catch (_) { res.writeHead(400); return res.end(); }
  const p = u.pathname.replace(/\/+$/, '') || '/', ok = authed(req), ip = clientIp(req), get = req.method === 'GET' || req.method === 'HEAD';

  if (p === '/api/search' && req.method === 'POST') {
    if (lockedOut(ip) || !paceOk(ip)) { res.writeHead(429, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end('{"r":[]}'); }
    let s = ''; req.on('data', d => { s += d; if (s.length > 500) req.destroy(); });
    return req.on('end', () => {
      let q = ''; try { q = String(JSON.parse(s).q || ''); } catch (_) { }
      q = q.trim().toLowerCase().slice(0, 64);
      const hit = crypto.timingSafeEqual(sha(q), CODE_HASH);
      const h = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };
      if (hit) { h['Set-Cookie'] = [cookieHdr(makeToken(), COOKIE_HOURS * 3600), 'mj_t=' + newTicket() + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=30']; fails.delete(ip); res.writeHead(200, h); return res.end('{"r":[],"k":1}'); }
      failed(ip); res.writeHead(200, h); res.end('{"r":[]}');
    });
  }
  if (p === '/lock') { res.writeHead(302, { Location: '/', 'Set-Cookie': cookieHdr('', 0), 'Cache-Control': 'no-store' }); return res.end(); }
  if (p === '/favicon.svg' || p === '/favicon.ico') { res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'public, max-age=86400' }); return res.end(FAVICON); }
  if (p === '/robots.txt') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('User-agent: *\nAllow: /\nDisallow: /api/\n'); }

  /* game: only with the cookie, and only at the root and its own asset paths */
  if (ok && get) {
    if (p === '/' && takeTicket(req)) return sendHtml(req, res, gameHtml(), 200, true, { 'Set-Cookie': 'mj_t=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
    if (GAME_ASSETS.has(p)) return sendFile(req, res, path.join(ROOT, p), {});
    if (/^\/dice\/[\w.-]+\.(png|webp)$/.test(p)) return sendFile(req, res, path.join(ROOT, p), {});
  }
  if (ok && p.startsWith('/r/')) return relay(req, res, u);

  if (!get) { res.writeHead(404); return res.end(); }
  if (p === '/') return sendHtml(req, res, HOME(), 200, true);          // private: this same URL turns into the game for unlocked visitors
  const sj = /^\/subject\/([a-z-]+)$/.exec(p), st = sj && C.articles.find(x => slugOf(x.topic) === sj[1]);
  if (st) return sendHtml(req, res, SUBJECT(st.topic), 200, false);
  if (p === '/about') return sendHtml(req, res, ABOUT(), 200, false);
  const m = /^\/article\/([a-z0-9-]+)$/.exec(p);
  const a = m && C.articles.find(x => x.slug === m[1]);
  if (a) return sendHtml(req, res, articlePage(a), 200, false);
  return notFound(req, res);
}).listen(PORT, '127.0.0.1', () => console.log('Journal front on 127.0.0.1:' + PORT + ' -> relay 127.0.0.1:' + UP_PORT));
