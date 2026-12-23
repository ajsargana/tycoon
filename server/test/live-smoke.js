'use strict';
/* Smoke test against a RUNNING server (default http://127.0.0.1:8802): makes one throw-away room and measures how smoothly pawn positions reach a player. */
const { createHost } = require('../headless.js');
const makeES = require('../sse-client.js');
const PORT = +process.argv[2] || 8802;
const BASE = 'http://127.0.0.1:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (fn()) return true; } catch (_) {} await sleep(100); } return false; };
const mk = () => { const h = createHost({ relay: BASE, quiet: true, speed: 1, EventSource: makeES(PORT, {}), fetch: (u, i) => fetch(u, i), onError() {}, onConsoleError() {} });
  h.run(`handleAsk=async function(d){if(NET.activeAsk===d.id)return;NET.activeAsk=d.id;const s=d.spec;let v=s.kind==='buy'?'buy':s.kind==='debt'?'bankrupt':fbFor(s);NET.activeAsk=null;if(NET.conn&&NET.conn.open)NET.conn.send({t:'ans',id:d.id,v})}`); return h; };
(async () => {
  const A = mk(), B = mk();
  A.run(`hostOpenRoom(c=>{window.__code=c})`); await until(() => A.run('window.__code'), 8000);
  const code = A.run('window.__code');
  A.run(`lobby={cfg:[{type:'human',color:PAL[0]},{type:'ai',color:PAL[1]},{type:'ai',color:PAL[2]}],get n(){return 3},update(){}};`);
  B.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{},PAL[1])`);
  await until(() => A.run('lobby.cfg[1].type') === 'online', 8000);
  A.run(`startGame([{name:'Al',ai:false,color:PAL[0]},{name:lobby.cfg[1].joined,ai:false,remote:true,conn:lobby.cfg[1].conn,color:lobby.cfg[1].color,tok:lobby.cfg[1].tok},{name:'Cy',ai:true,color:PAL[2]}])`);
  const up = await until(() => B.run('NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3'), 20000);
  console.log('room', code, up ? 'running on the server' : 'FAILED to start');
  const gaps = []; let last = B.run('JSON.stringify(G.players.map(p=>p.pos))'), lt = Date.now(); const t0 = Date.now();
  while (Date.now() - t0 < 25000) { await sleep(20); const now = B.run('JSON.stringify(G.players.map(p=>p.pos))'); if (now !== last) { gaps.push(Date.now() - lt); lt = Date.now(); last = now; } }
  gaps.sort((a, b) => a - b);
  console.log('position updates in 25s:', gaps.length, ' median gap', gaps[gaps.length >> 1], 'ms  p90', gaps[Math.floor(gaps.length * .9)], 'ms  max', gaps[gaps.length - 1], 'ms');
  A.run('NET.peer&&NET.peer.destroy()'); B.run('NET.peer&&NET.peer.destroy()'); A.destroy(); B.destroy(); process.exit(0);
})();
