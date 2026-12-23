'use strict';
/* N server-run rooms at once: memory and CPU per room.   node server/test/stress.js [N] */
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { createHost } = require('../headless.js');
const makeES = require('../sse-client.js');
const N = +process.argv[2] || 8;
const PORT = 20000 + Math.floor(Math.random() * 500);
const BASE = 'http://127.0.0.1:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (_) {} await sleep(150); } return false; };
const server = spawn(process.execPath, [path.join(__dirname, '..', 'lan-server.js'), String(PORT)], { env: Object.assign({}, process.env, { TYCOON_NO_LIMITS: '1', TYCOON_MAX_HOSTED: '200' }), stdio: ['ignore', 'pipe', 'pipe'] });
let slog = ''; server.stdout.on('data', d => slog += d); server.stderr.on('data', d => slog += d);
const rss = () => +(fs.readFileSync('/proc/' + server.pid + '/status', 'utf8').match(/VmRSS:\s+(\d+)/) || [0, 0])[1] / 1024;
const cpu = () => { const f = fs.readFileSync('/proc/' + server.pid + '/stat', 'utf8').split(' '); return (+f[13] + +f[14]) / 100; };
const mk = () => { const h = createHost({ relay: BASE, quiet: true, speed: 1, EventSource: makeES(PORT, {}), fetch: (u, i) => fetch(u, i), onError() {}, onConsoleError() {} });
  h.run(`handleAsk=async function(d){if(NET.activeAsk===d.id)return;NET.activeAsk=d.id;const s=d.spec;let v=s.kind==='buy'?'buy':s.kind==='debt'?'bankrupt':fbFor(s);NET.activeAsk=null;if(NET.conn&&NET.conn.open)NET.conn.send({t:'ans',id:d.id,v})}`); return h; };
(async () => {
  await until(() => /Tycoon LAN server/.test(slog), 5000);
  const base = rss();
  console.log('server idle RSS', base.toFixed(0), 'MB');
  const rooms = [];
  for (let i = 0; i < N; i++) {
    const A = mk(), B = mk();
    A.run(`hostOpenRoom(c=>{window.__code=c})`);
    await until(() => A.run('window.__code'), 8000);
    const code = A.run('window.__code');
    A.run(`lobby={cfg:[{type:'human',color:PAL[0]},{type:'ai',color:PAL[1]},{type:'ai',color:PAL[2]}],get n(){return 3},update(){}};`);
    B.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{},PAL[1])`);
    await until(() => A.run('lobby.cfg[1].type') === 'online', 8000);
    A.run(`startGame([{name:'Al',ai:false,color:PAL[0]},{name:lobby.cfg[1].joined,ai:false,remote:true,conn:lobby.cfg[1].conn,color:lobby.cfg[1].color,tok:lobby.cfg[1].tok},{name:'Cy',ai:true,color:PAL[2]}])`);
    const ok = await until(() => A.run('NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3') && B.run('NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3'), 25000);
    rooms.push({ A, B, code, ok });
    console.log('room', i + 1, code, ok ? 'running' : 'FAILED', 'server RSS', rss().toFixed(0), 'MB');
  }
  const c0 = cpu(), t0 = Date.now();
  await sleep(30000);
  const cpuPct = (cpu() - c0) / ((Date.now() - t0) / 1000) * 100;
  const turns = rooms.map(r => { try { return r.B.run('NET.full&&NET.full.turnNo'); } catch (_) { return -1; } });
  console.log('after 30s: server RSS', rss().toFixed(0), 'MB  (+' + ((rss() - base) / N).toFixed(1) + ' MB per room), server CPU', cpuPct.toFixed(0) + '% of one core');
  console.log('turn numbers', turns.join(' '));
  console.log('rooms ok:', rooms.filter(r => r.ok).length + '/' + N);
  rooms.forEach(r => { r.A.destroy(); r.B.destroy(); });
  server.kill(); process.exit(rooms.every(r => r.ok) ? 0 : 1);
})();
