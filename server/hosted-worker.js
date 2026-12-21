'use strict';
/* A pool worker: one worker thread hosts several Tycoon rooms, each in its own `vm` context (about 5 MB each instead of ~35 MB for a thread per room).
   Every room runs the game's own host code (see headless.js). A crash or hang stops this worker's rooms only, never the relay. */
const { parentPort, workerData } = require('worker_threads');
const { createHost } = require('./headless.js');
const { port, secret } = workerData;
const EventSourceImpl = require('./sse-client.js')(port, { 'x-tycoon-internal': secret });
const fetchI = (url, init = {}) => fetch(url, Object.assign({}, init, { headers: Object.assign({}, init.headers || {}, { 'x-tycoon-internal': secret }) }));
const post = m => { try { parentPort.postMessage(m); } catch (_) {} };
process.on('uncaughtException', e => { post({ k: 'worker-error', e: String(e && e.stack || e).slice(0, 400) }); setTimeout(() => process.exit(1), 50); });
process.on('unhandledRejection', e => { post({ k: 'warn', code: '-', e: String(e && e.stack || e).slice(0, 300) }); });

const ROOMS = new Map();   // code -> {host, iv}

/* render()/renderPawns() are what tell the players about each step (scheduleSync), so they keep doing that - they just draw nothing */
const LEAN = `render=function(){if(NET.role==='host')scheduleSync()};vRing=function(){};bgTick=function(){};camTick=function(){};renderPawns=function(){if(NET.role==='host')scheduleSync()};drawPop=function(){};vUI=function(){};applyHL=function(){};
 log=function(msg,color){if(NET.role==='host')bcast({t:'log',h:msg,c:color})};
 toast=function(msg){if(NET.role==='host')bcast({t:'toast',m:msg})};
 setStatus=function(s){if(NET.role==='host')bcast({t:'status',s})};`;
const BOOT = `(function(){
 const P=__P;
 R=Object.assign({},R,P.R);
 try{applyWorld(P.world)}catch(e){}
 NET.code=P.code;NET.role='host';NET.conns=[];NET.pending=new Map();NET.ownTok=genTok();NET.server=true;
 /* nobody is at a keyboard here: begin the first turn once the players have walked back in (or after 25 s) */
 const _gl=gameLoop;gameLoop=function(g){const t0=Date.now();const w=()=>{if(G!==g)return;if(G.players.every(p=>p.ai||p.remote||p.quit)||Date.now()-t0>25000)_gl(g);else setTimeout(w,300)};w()};
 const peer=new Peer('tycoon-'+P.code,peerOpts());NET.peer=peer;NET.hpeer=peer;
 wireHostPeer(peer);
 peer.on('error',e=>__post({k:'error',e:'peer '+(e&&e.type)}));
 peer.on('open',()=>{
  startGame(P.players.map(p=>({name:p.name,ai:!!p.ai,color:p.color,remote:false,tok:p.tok})));
  G.players.forEach((p,i)=>{const s=P.players[i];p.owner=s.owner?1:0;if(!p.ai){p.tok=s.tok;p.away=true;p.awaySince=Date.now();p.remote=false;p.resumable=false}});
  __post({k:'started'});
 });
})()`;
const STATUS = `JSON.stringify(G&&G.players?{o:!!G.over,h:G.players.filter(p=>!p.ai&&p.remote&&p.conn&&p.conn.open).length,t:G.turnNo,s:NET.conns.filter(c=>c._spec&&c.open).length}:{o:false,h:0,t:0,s:0})`;

function create(code, payload) {
  try {
    const host = createHost({
      relay: 'http://127.0.0.1:' + port, quiet: true, rafMs: 8, speed: +process.env.TYCOON_HOST_SPEED || 1, EventSource: EventSourceImpl, fetch: fetchI,
      onError: e => post({ k: 'warn', code, e: String(e && e.stack || e).slice(0, 300) }),
      onConsoleError: (...a) => post({ k: 'warn', code, e: a.join(' ').slice(0, 300) }),
      extra: { __post: m => post(Object.assign({ code }, m)) },
    });
    host.ctx.__P = payload;
    host.run(LEAN, 'lean.js');
    ROOMS.set(code, { host, iv: null });
    post({ k: 'loaded', code });
  } catch (e) { post({ k: 'error', code, e: 'load: ' + String(e && e.stack || e).slice(0, 400) }); }
}
function go(code) {
  const r = ROOMS.get(code); if (!r) return;
  try { r.host.run(BOOT, 'boot.js'); } catch (e) { post({ k: 'error', code, e: 'boot: ' + String(e && e.stack || e).slice(0, 400) }); return; }
  r.iv = setInterval(() => { try { post({ k: 'status', code, s: JSON.parse(r.host.run(STATUS)) }); } catch (_) {} }, 3000);
}
function stop(code) {
  const r = ROOMS.get(code); if (!r) return;
  ROOMS.delete(code); clearInterval(r.iv);
  try { r.host.destroy(); } catch (_) {}
}
parentPort.on('message', m => {
  if (!m) return;
  if (m.k === 'create') create(m.code, m.payload);
  else if (m.k === 'go') go(m.code);
  else if (m.k === 'stop') stop(m.code);
});
post({ k: 'ready' });
