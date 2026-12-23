'use strict';
/* Failure scenarios: silent player, game over + cleanup, idle cleanup, server restart.   node server/test/e2e2.js */
const { spawn } = require('child_process');
const path = require('path');
const { createHost } = require('../headless.js');
const makeES = require('../sse-client.js');
const PORT = 21000 + Math.floor(Math.random() * 500);
const BASE = 'http://127.0.0.1:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) fails++; };
const until = async (fn, ms, step = 150) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = fn(); if (v) return v; } catch (_) {} await sleep(step); } return false; };
let server, slog = '';
const startServer = env => { server = spawn(process.execPath, [path.join(__dirname, '..', 'lan-server.js'), String(PORT)], { env: Object.assign({}, process.env, { TYCOON_NO_LIMITS: '1', TYCOON_HOST_SPEED: '0.02', TYCOON_OVER_MS: '8000', TYCOON_IDLE_MS: '15000', TYCOON_DEBUG: '1' }, env), stdio: ['ignore', 'pipe', 'pipe'] }); server.stdout.on('data', d => slog += d); server.stderr.on('data', d => slog += d); };
const all = [];
const mk = (auto = true) => { const h = createHost({ relay: BASE, quiet: true, speed: 0.02, EventSource: makeES(PORT, {}), fetch: (u, i) => fetch(u, i), onError() {}, onConsoleError() {} });
  if (auto) h.run(`handleAsk=async function(d){if(NET.activeAsk===d.id)return;NET.activeAsk=d.id;const s=d.spec;let v=s.kind==='buy'?'buy':s.kind==='debt'?'bankrupt':fbFor(s);NET.activeAsk=null;if(NET.conn&&NET.conn.open)NET.conn.send({t:'ans',id:d.id,v})}`);
  else h.run(`handleAsk=async function(d){}`);
  all.push(h); return h; };
const v = (h, s) => { try { return h.run(s); } catch (_) { return undefined; } };
async function room(opts = {}) {
  const A = mk(true), B = mk(opts.bobAuto !== false);
  A.run(`hostOpenRoom(c=>{window.__code=c})`); await until(() => v(A, 'window.__code'), 8000);
  const code = v(A, 'window.__code');
  A.run(`lobby={cfg:[{type:'human',color:PAL[0]},{type:'ai',color:PAL[1]},{type:'ai',color:PAL[2]}],get n(){return 3},update(){}};` + (opts.R ? `Object.assign(R,${JSON.stringify(opts.R)});` : ''));
  B.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{},PAL[1])`);
  await until(() => v(A, 'lobby.cfg[1].type') === 'online', 8000);
  A.run(`startGame([{name:'Al',ai:false,color:PAL[0]},{name:lobby.cfg[1].joined,ai:false,remote:true,conn:lobby.cfg[1].conn,color:lobby.cfg[1].color,tok:lobby.cfg[1].tok},{name:'Cy',ai:true,color:PAL[2]}])`);
  const up = await until(() => v(A, 'NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3') && v(B, 'NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3'), 25000);
  return { A, B, code, up };
}
(async () => {
  startServer({}); await until(() => /Tycoon LAN server/.test(slog), 5000);

  const want = x => !process.env.ONLY || process.env.ONLY.includes(x);
  let r;
  if (want('A')) {
  console.log('A. a player who never answers');
  r = await room({ bobAuto: false, R: { timer: 4 } });
  ok(r.up, 'room up');
  await sleep(3000);
  const away = await until(() => v(r.A, 'G.players[1].away&&NET.full.players[1].away'), 90000);
  ok(!!away, 'silent player is marked away on the server (everyone sees 📡)');
  const t0 = v(r.A, 'NET.full&&NET.full.turnNo');
  ok(!!(await until(() => v(r.A, 'NET.full.turnNo') > t0 + 6, 40000)), 'game keeps moving without him');

  }
  if (want('B')) {
  console.log('B. game over and cleanup');
  r = await room({ R: { go: 0 } });
  ok(r.up, 'room up (no GO money)');
  const over = await until(() => v(r.A, 'G&&G.over'), 400000, 300);
  ok(!!over, 'game reaches a winner');
  if (over) {
    const gone = await until(async () => false, 100);
    await sleep(14000);
    ok(/room-stop \w+ game over/.test(slog), 'server stopped the finished room');
    const info = await (await fetch(BASE + '/r/room/info?code=' + r.code)).json();
    ok(info.hosted === false, 'room no longer listed as hosted');
    ok(v(r.A, 'NET.hpeer') == null && v(r.A, 'NET.role') === 'client', 'players did not start a ghost game after it ended');
  }

  }
  if (want('C')) {
  console.log('C. idle room is reaped');
  r = await room();
  ok(r.up, 'room up');
  for (const h of [r.A, r.B]) { v(h, 'NET.peer&&NET.peer.destroy()'); v(h, 'NET.conn&&NET.conn.close()'); }
  await sleep(500); r.A.destroy(); r.B.destroy();
  await sleep(75000);
  ok(/room-stop \w+ nobody connected/.test(slog), 'room with nobody connected was stopped');
  if (!/room-stop \w+ nobody connected/.test(slog)) console.log(slog.split('\n').filter(l=>/room|gone|pair-drop|closed/.test(l)).slice(-30).join('\n'));

  }
  if (want('D')) {
  console.log('D. server restart: players take over');
  r = await room();
  ok(r.up, 'room up');
  const code = r.code;
  await until(() => v(r.B, 'NET.full&&NET.full.turnNo') >= 4, 30000);
  server.kill('SIGKILL'); await sleep(800); slog = ''; startServer({}); await until(() => /Tycoon LAN server/.test(slog), 5000);
  const took = await until(() => v(r.A, 'NET.role') === 'host' || v(r.B, 'NET.role') === 'host', 120000, 500);
  ok(!!took, 'after the server lost the room a player became host (fallback) — A:' + v(r.A, 'NET.role') + ' B:' + v(r.B, 'NET.role'));
  }

  const bad = slog.split('\n').filter(l => /room-(error|crash|warn)/.test(l));
  ok(bad.length === 0, 'no room errors' + (bad.length ? ': ' + bad[0] : ''));
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED');
  all.forEach(h => { try { h.destroy(); } catch (_) {} }); server.kill(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); try { server.kill(); } catch (_) {} process.exit(2); });
