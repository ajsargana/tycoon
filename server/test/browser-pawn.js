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

  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(String(e.stack||e).slice(0, 500))); page.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 200)); });
  await page.goto(BASE + '/?lowp=0'); await sleep(1500);
  await page.evaluate(c => { window.JOINSPEC = true; joinGame(c, 'Watcher', () => {}); }, code);
  const ok = await until(() => page.evaluate(() => !!(G && G.players && document.getElementById('pw0'))), 20000);
  console.log('browser sees the board and pawns:', ok);
  const samples = []; const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    samples.push(await page.evaluate(() => [0, 1, 2].map(i => { const e = document.getElementById('pw' + i); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), G.players[i].pos]; })));
    await sleep(50);
  }
  let moves = 0, last = JSON.stringify(samples[0]), gaps = [], lt = 0;
  samples.forEach((s, i) => { const j = JSON.stringify(s); if (j !== last) { moves++; last = j; gaps.push((i - lt) * 50); lt = i; } });
  gaps.sort((a, b) => a - b);
  console.log('on-screen pawn changes in 25s:', moves, ' median gap', gaps[gaps.length >> 1], 'ms  max', gaps[gaps.length - 1], 'ms');
  console.log('current pawn:', JSON.stringify(await page.evaluate(() => { const c = document.querySelector('.pawn.cur .face'); const t = document.querySelector('.tok.cur'); const e = document.querySelector('.pl.cur .av'); const f = x => x ? getComputedStyle(x).animationName + ' ' + getComputedStyle(x).animationPlayState : 'none-found'; return { pawnFace: f(c), tok: f(t), panelAv: f(e), cur: G.cur, curClassCount: document.querySelectorAll('.pawn.cur').length }; })));
  console.log('turn banner:', JSON.stringify(await page.evaluate(() => { const st = document.getElementById('status'); const f = document.querySelector('#status .sface'); return { html: st ? st.innerHTML.slice(0, 120) : null, sface: f ? getComputedStyle(f).animationName + ' ' + getComputedStyle(f).animationPlayState : 'none-found' }; })));
  console.log('class on html:', await page.evaluate(() => document.documentElement.className));
  console.log('page errors:', errs.length ? errs.slice(0, 5) : 'none');
  await page.screenshot({ path: '/tmp/claude-1001/s/055322528171/scratchpad/pawn.png' });
  await browser.close(); A.destroy(); B.destroy(); server.kill(); process.exit(0);
})().catch(e => { console.error('CRASH', e); server.kill(); process.exit(2); });
