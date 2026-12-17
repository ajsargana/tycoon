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

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon', '.webp': 'image/webp' };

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
  let s = ''; req.on('data', d => { s += d; if (s.length > 4e6) req.destroy(); }); req.on('end', () => { try { cb(JSON.parse(s || '{}')); } catch (_) { cb(null); } });
}

setInterval(() => { for (const c of clients.values()) if (c.res) { try { c.res.write(':\n\n'); } catch (_) { } } }, 10000);

const MM = new Map();
http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x');
  // CORS: lets the Android app (https://localhost) and other origins use this relay
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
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
        if (u.pathname === '/r/mm/open' && code) MM.set(code, { t: Date.now(), free: Math.min(5, Math.max(1, +j.free || 3)) });
        if (u.pathname === '/r/mm/close') MM.delete(code);
        out({ ok: 1 }); });
    }
    return out({});
  }

  if (u.pathname === '/r/sse') {
    const id = (u.searchParams.get('id') || '').slice(0, 80), tk = (u.searchParams.get('tk') || '').slice(0, 40);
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
      if (b && Array.isArray(b.msgs)) {
        const me = clients.get(b.from);
        if (!me || me.tk !== b.tk) { res.writeHead(410, { 'Content-Type': 'application/json' }); return res.end('{"gone":1}'); }
        for (const m of b.msgs) {
          if (!m || typeof m.to !== 'string') continue;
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
  let p = decodeURIComponent(u.pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (e, d) => {
    if (e) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(d);
  });
}).listen(PORT, '0.0.0.0', () => console.log('Tycoon LAN server on port ' + PORT + ' — serving ' + ROOT));
