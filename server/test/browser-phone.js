'use strict';
/* Real Chromium watching a server-run game: do the pawn elements actually move on screen, and does the page throw errors?
   node server/test/browser-pawn.js   (needs playwright; uses the copy in ~/.npm/_npx if present) */
const { spawn } = require('child_process');
const path = require('path');
const { createHost } = require('../headless.js');
const makeES = require('../sse-client.js');
let chromium; try { chromium = require('playwright').chromium; } catch (_) { chromium = require(process.env.PLAYWRIGHT_DIR || '/home/aura/.npm/_npx/e41f203b7505f1fb/node_modules/playwright').chromium; }
const PORT = 23000 + Math.floor(Math.random() * 500), BASE = 'http://127.0.0.1:' + PORT;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const until = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await fn()) return true; } catch (_) {} await sleep(100); } return false; };
const server = spawn(process.execPath, [path.join(__dirname, '..', 'lan-server.js'), String(PORT)], { env: Object.assign({}, process.env, { TYCOON_NO_LIMITS: '1' }), stdio: 'ignore' });
const mk = () => { const h = createHost({ relay: BASE, quiet: true, speed: 1, EventSource: makeES(PORT, {}), fetch: (u, i) => fetch(u, i), onError() {}, onConsoleError() {} });
  h.run(`handleAsk=async function(d){if(NET.activeAsk===d.id)return;NET.activeAsk=d.id;const s=d.spec;let v=s.kind==='buy'?'buy':s.kind==='debt'?'bankrupt':fbFor(s);NET.activeAsk=null;if(NET.conn&&NET.conn.open)NET.conn.send({t:'ans',id:d.id,v})}`); return h; };
(async () => {
  await sleep(1500);
  const A = mk(), B = mk();
  A.run(`hostOpenRoom(c=>{window.__code=c})`); await until(() => A.run('window.__code'), 8000);
  const code = A.run('window.__code');
  A.run(`lobby={cfg:[{type:'human',color:PAL[0]},{type:'ai',color:PAL[1]},{type:'ai',color:PAL[2]}],get n(){return 3},update(){}};`);
  B.run(`joinGame(${JSON.stringify(code)},'Bob',m=>{},PAL[1])`);
  await until(() => A.run('lobby.cfg[1].type') === 'online', 8000);
  A.run(`startGame([{name:'Al',ai:false,color:PAL[0]},{name:lobby.cfg[1].joined,ai:false,remote:true,conn:lobby.cfg[1].conn,color:lobby.cfg[1].color,tok:lobby.cfg[1].tok},{name:'Cy',ai:true,color:PAL[2]}])`);
  await until(() => B.run('NET.srv&&NET.conn&&NET.conn.open&&G&&G.players&&G.players.length===3'), 20000);
  console.log('server-run room', code);

  const btok = B.run('NET.tok');
  B.run('NET.peer&&NET.peer.destroy()'); B.destroy();
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await page.goto(BASE + '/'); await sleep(1500);
  await page.evaluate(() => { const o = startGame; startGame = function (c) { window.__cfgSeen = typeof c + ':' + (Array.isArray(c) ? 'arr' : String(c).slice(0, 80)); return o(c); }; });
  await page.evaluate(([c, t]) => { joinGame(c, 'Bob', () => {}, PAL[1], t); }, [code, btok]);
  console.log('phone joined as Bob:', await until(() => page.evaluate(() => !!(G && G.players && NET.me === 1 && document.getElementById('pw1'))), 25000));
  const btn = () => page.evaluate(() => [document.getElementById('tradeBtn').textContent, document.getElementById('mobTrade').textContent, getComputedStyle(document.getElementById('mobTrade')).display]);
  console.log('trade button before any offer:', JSON.stringify(await btn()));
  const r1 = A.run("rpc('offer',{give:[],get:[],gc:10,rc:0,to:1})"); await sleep(1500);
  const r2 = A.run("rpc('offer',{give:[],get:[],gc:20,rc:0,to:1})"); await sleep(2500);
  console.log('after 2 pending offers:', JSON.stringify(await btn()));
  await page.evaluate(() => { const g = T[29].group; T.forEach(t => { if (t.group === g) { t.owner = NET.me; } }); T[29].h = 2; render(); T[29].el.click(); }); await sleep(600);
  console.log('property card size (css px):', JSON.stringify(await page.evaluate(() => { const r = document.querySelector('.tpop').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; })));
  await page.screenshot({ path: '/tmp/claude-1001/s/055322528171/scratchpad/phone2.png' });
  const samples = []; const t0 = Date.now();
  while (Date.now() - t0 < 4000) { await page.evaluate(() => { const b = document.getElementById('mainBtn'); if (b && !b.disabled) b.click(); const o = document.querySelector('#modals .overlay button'); if (o && !document.querySelector('#modals .setup')) o.click(); }); samples.push(await page.evaluate(() => [1, 2].map(i => { const e = document.getElementById('pw' + i); const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; }))); await sleep(50); }
  let moves = 0, last = JSON.stringify(samples[0]); samples.forEach(s => { const j = JSON.stringify(s); if (j !== last) { moves++; last = j; } });
  console.log('phone: on-screen pawn changes in 40s:', moves);
  console.log('cfg seen by startGame:', await page.evaluate(() => window.__cfgSeen));
  console.log('game state in phone:', JSON.stringify(await page.evaluate(() => ({ cur: G.cur, wf: G.waitingFor, me: NET.me, turn: NET.full && NET.full.turnNo, btn: document.getElementById('mainBtn').textContent }))));
  console.log('page errors:', errs.length ? errs : 'none');
  await page.screenshot({ path: '/tmp/claude-1001/s/055322528171/scratchpad/phone.png' });
  await browser.close(); A.destroy(); server.kill(); process.exit(0);
})().catch(e => { console.error('CRASH', e); server.kill(); process.exit(2); });
