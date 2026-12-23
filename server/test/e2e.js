'use strict';
/* End-to-end test: real relay server + a server-run room + headless "browser" clients.
   node server/test/e2e.js      (starts its own server on a spare port; ~1-2 min) */
const { spawn } = require('child_process');
const path = require('path');
const { createHost } = require('../headless.js');
const makeES = require('../sse-client.js');
const PORT = 18900 + Math.floor(Math.random() * 500);
const BASE = 'http://127.0.0.1:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const T0 = Date.now();
const ok = (c, m) => { console.log((c ? '  PASS ' : '  FAIL ') + m); if (!c) fails++; };
const until = async (fn, ms, step = 100) => { const t = Date.now(); while (Date.now() - t < ms) { try { const v = fn(); if (v) return v; } catch (_) {} await sleep(step); } return false; };

const server = spawn(process.execPath, [path.join(__dirname, '..', 'lan-server.js'), String(PORT)], { env: Object.assign({}, process.env, { TYCOON_NO_LIMITS: '1', TYCOON_HOST_SPEED: '1' }), stdio: ['ignore', 'pipe', 'pipe'] });
let slog = ''; server.stdout.on('data', d => { slog += d; }); server.stderr.on('data', d => { slog += d; });
const clients = [];
function mk(name) {
  const errs = [];
  const h = createHost({ relay: BASE, quiet: true, speed: 0.02, EventSource: makeES(PORT, {}), fetch: (u, i) => fetch(u, i), onError: e => errs.push(String(e && e.stack || e).slice(0, 300)), onConsoleError: (...a) => errs.push(a.join(' ').slice(0, 300)) });
  /* autopilot: answer every prompt the way a hurried player would */
  h.run(`handleAsk=async function(d){if(NET.activeAsk===d.id)return;NET.activeAsk=d.id;const s=d.spec;let v=s.kind==='buy'?'buy':s.kind==='debt'?'bankrupt':fbFor(s);NET.activeAsk=null;if(NET.conn&&NET.conn.open)NET.conn.send({t:'ans',id:d.id,v})}`);
  const c = { name, h, errs, ev: s => h.run(s) }; clients.push(c); return c;
}
const val = (c, s) => { try { return c.h.run(s); } catch (e) { return undefined; } };

(async () => {
  await until(() => /Tycoon LAN server/.test(slog), 5000);
  console.log('server up on', PORT);

  /* 1. lobby: Alice hosts, Bob joins */
  const A = mk('Alice'), B = mk('Bob');
  A.h.run(`hostOpenRoom(c=>{window.__code=c});`);
  const code = await until(() => val(A, 'window.__code'), 8000);
  ok(!!code, 'host opened room ' + code);
  A.h.run(`lobby={cfg:[{type:'human',color:PAL[0]},{type:'ai',color:PAL[1]},{type:'ai',color:PAL[2]},{type:'ai',color:PAL[3]}],get n(){return 3},update(){}};`);
  B.h.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{window.__say=m},PAL[1])`);
  const joined = await until(() => val(A, 'lobby.cfg[1].type')==='online', 8000);
  ok(joined, 'Bob sits in the lobby');
  const btok = val(B, 'NET.tok');
  ok(!!btok, 'Bob got a seat token');

  /* 2. Alice presses Start -> server takes the game */
  A.h.run(`startGame([{name:'Alice',ai:false,color:PAL[0]},{name:lobby.cfg[1].joined,ai:false,remote:true,conn:lobby.cfg[1].conn,color:lobby.cfg[1].color,tok:lobby.cfg[1].tok},{name:'Cy',ai:true,color:PAL[2]}])`);
  const aIn = await until(() => val(A, 'NET.role==="client"&&NET.srv&&G&&G.players&&G.players.length===3&&NET.conn&&NET.conn.open'), 20000);
  ok(aIn, 'Alice is now a normal player of the server-run room');
  const bIn = await until(() => val(B, 'NET.role==="client"&&NET.srv&&G&&G.players&&G.players.length===3&&NET.conn&&NET.conn.open'), 20000);
  ok(bIn, 'Bob followed the handoff and is in the same game');
  const info = await (await fetch(BASE + '/r/room/info?code=' + code)).json();
  ok(info.hosted === true, 'server reports the room as hosted');
  ok(val(A, 'G.players.map(p=>p.name).join()') === val(B, 'G.players.map(p=>p.name).join()'), 'both players see the same seats');

  /* 3. the game runs on the server */
  const t1 = await until(() => val(B, 'NET.full&&NET.full.turnNo')>=8, 40000);
  ok(!!t1, 'turns advance with the server as host (turn ' + val(B, 'NET.full&&NET.full.turnNo') + ')');

  /* pawns must move smoothly on the clients (a bug once froze them: clients only saw positions every turn) */
  {
    let changes = 0, last = val(B, 'JSON.stringify(G.players.map(p=>p.pos))');
    const t = Date.now();
    while (Date.now() - t < 14000) { await sleep(40); const now = val(B, 'JSON.stringify(G.players.map(p=>p.pos))'); if (now !== last) { changes++; last = now; } }
    ok(changes >= 8, 'pawn positions update step by step on the client (' + changes + ' updates in 14s)');
  }

  /* 4. the room owner's phone dies: the game must go on */
  const before = val(B, 'NET.full.turnNo');
  A.h.destroy(); A.dead = true;
  const t2 = await until(() => val(B, 'NET.full.turnNo') >= before + 6, 60000);
  ok(!!t2, 'game keeps running after the owner vanished (turn ' + before + ' -> ' + val(B, 'NET.full.turnNo') + ')');
  ok(val(B, 'NET.role') === 'client' && val(B, 'NET.hpeer') == null, 'Bob did not try to take over as host');

  /* 5. the owner comes back on a new device with their ticket */
  const A2 = mk('Alice2');
  const atok = val(B, 'G.players[0].tok') || null; // (the guest does not know it; use the one the owner stored)
  const tick = JSON.parse(A.h.run('localStorage.getItem("tycoon-rejoin")') || 'null');
  ok(!!tick && !!tick.tok, 'owner had a rejoin ticket');
  A2.h.run(`joinGame(${JSON.stringify(code)},'Alice',m=>{},PAL[0],${JSON.stringify(tick && tick.tok)})`);
  const back = await until(() => val(A2, 'NET.role==="client"&&G&&G.players&&NET.me===0&&NET.conn&&NET.conn.open'), 25000);
  ok(!!back, 'owner got back into seat 0 from a new device');

  /* 6. spectator */
  const S = mk('Spec');
  S.h.run(`window.JOINSPEC=true;joinGame(${JSON.stringify(code)},'Watcher',m=>{})`);
  const sp = await until(() => val(S, 'NET.spec&&G&&G.players&&G.players.length===3'), 20000);
  ok(!!sp, 'spectator joined a running game');
  const s1 = val(S, 'NET.full&&NET.full.turnNo');
  await sleep(6000);
  ok(val(S, 'NET.full&&NET.full.turnNo') > s1 || val(S, 'G.over'), 'spectator sees the game move');
  const nospec = mk('Late');
  nospec.h.run(`joinGame(${JSON.stringify(code)},'Late',m=>{window.__say=m},PAL[4])`);
  const asked = await until(() => val(nospec, 'NET.role') === 'local', 12000);
  ok(!!asked, 'late joiner without spectating is told the game started (prompt shown)');

  /* 7. Bob drops and comes back */
  B.h.destroy();
  await sleep(4000);
  const B2 = mk('Bob2');
  B2.h.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{},PAL[1],${JSON.stringify(btok)})`);
  const bb = await until(() => val(B2, 'NET.role==="client"&&G&&G.players&&NET.me===1&&NET.conn&&NET.conn.open'), 25000);
  ok(!!bb, 'Bob reconnected to his seat');

  /* 8. run to the end if it gets there quickly */
  const over = await until(() => val(A2, 'G&&G.over'), 90000, 500);
  console.log('  game over reached:', !!over);
  console.log('  turn', val(A2, 'NET.full&&NET.full.turnNo'));

  const errAll = clients.flatMap(c => c.errs.map(e => c.name + ': ' + e));
  const bad = errAll.filter(e => !/ECONNRESET|aborted|socket hang up/i.test(e));
  ok(bad.length === 0, 'no script errors in clients' + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : ''));
  const warn = slog.split('\n').filter(l => /room-(error|crash|warn)/.test(l));
  ok(warn.length === 0, 'no room errors on the server' + (warn.length ? ': ' + warn.slice(0, 3).join(' | ') : ''));

  console.log(fails ? `\n${fails} FAILED` : '\nALL PASSED', '(' + Math.round((Date.now() - T0) / 1000) + 's)');
  clients.forEach(c => { try { c.h.destroy(); } catch (_) {} });
  server.kill(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error('TEST CRASH', e); console.log(slog.split('\n').slice(-30).join('\n')); try { server.kill(); } catch (_) {} process.exit(2); });
