'use strict';
/* Headless Tycoon host.
   Runs the game's own browser code (index.html) inside a node `vm` with a do-nothing DOM, so the SERVER can be the
   host of a room: no player's phone holds the game, so a dropped/sleeping/closed browser can never freeze it.
   The same file also powers the offline test harness (AI-only games played in milliseconds). */
const vm = require('vm');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');

/* a stand-in for any DOM object: every property is another stand-in, every call returns one, nothing throws */
function stub() {
  const target = function () {};
  const h = {
    get(t, k) {
      if (k === Symbol.toPrimitive) return hint => (hint === 'number' ? 0 : '');
      if (k === Symbol.iterator) return function* () {};
      if (k === 'then') return (f) => { if (typeof f === 'function') Promise.resolve().then(() => f(undefined)); return stub(); };
      if (k === 'length') return 0;
      if (k === 'toString' || k === 'valueOf') return () => '';
      if (k === 'dataset' || k === 'style') { if (!t._o) t._o = {}; if (!t._o[k]) t._o[k] = k === 'style' ? styleStub() : {}; return t._o[k]; }
      if (k === 'classList') return { add() {}, remove() {}, toggle() {}, contains() { return false; } };
      if (k === 'value' || k === 'textContent' || k === 'innerHTML' || k === 'className' || k === 'id' || k === 'src' || k === 'href') return t['_' + String(k)] || '';
      if (typeof k === 'symbol') return undefined;
      if (!t._c) t._c = {};
      return t._c[k] || (t._c[k] = stub());
    },
    set(t, k, v) { t['_' + String(k)] = v; return true; },
    apply() { return stub(); },
    construct() { return stub(); },
    has() { return true; },
  };
  return new Proxy(target, h);
}
function styleStub() { return new Proxy({ setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; } }, { get: (t, k) => (k in t ? t[k] : ''), set: () => true }); }

/* dice and card shuffles must not be predictable: Math.random is replaced by the OS random source */
function secureMath() {
  const M = {}; for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k];
  const crypto = require('crypto'); let pool = crypto.randomBytes(4096), at = 0;
  M.random = () => { if (at + 4 > pool.length) { pool = crypto.randomBytes(4096); at = 0; } const v = pool.readUInt32LE(at); at += 4; return v / 4294967296; };
  return M;
}
let SRC = null;
function sources() {
  if (SRC) return SRC;
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  SRC = { main: blocks.reduce((a, b) => (b.length > a.length ? b : a), ''), art: fs.readFileSync(path.join(ROOT, 'art.js'), 'utf8') };
  return SRC;
}

/* opts: {relay:'http://127.0.0.1:8802', speed:1, EventSource, fetch, onLog}  */
function createHost(opts = {}) {
  const src = sources();
  const store = new Map();
  const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const timers = new Set();
  const wrapT = (set, clr) => [(fn, ms, ...a) => { const id = set(() => { timers.delete(id); try { fn(...a); } catch (e) { if (opts.onError) opts.onError(e); } }, ms); timers.add(id); return id; }, id => { timers.delete(id); clr(id); }];
  const [sT, cT] = wrapT(setTimeout, clearTimeout);
  const ivs = new Set();
  const sI = (fn, ms, ...a) => { const id = setInterval(() => { try { fn(...a); } catch (e) { if (opts.onError) opts.onError(e); } }, ms); ivs.add(id); return id; };
  const cI = id => { ivs.delete(id); clearInterval(id); };
  const sources_ = new Set();
  const doc = stub();
  const win = {};
  const g = {
    console: opts.quiet ? { log() {}, warn() {}, error: opts.onConsoleError || (() => {}), info() {}, debug() {} } : console,
    setTimeout: sT, clearTimeout: cT, setInterval: sI, clearInterval: cI,
    requestAnimationFrame: fn => sT(() => fn(Date.now()), opts.rafMs || 16), cancelAnimationFrame: cT,
    queueMicrotask, Promise, Math: secureMath(), Date, JSON, URL, URLSearchParams, Map, Set, WeakMap, WeakSet, Symbol, Array, Object, String, Number, Boolean, RegExp, Error, TypeError,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, Uint8Array, Float32Array, Int32Array, ArrayBuffer, TextEncoder, TextDecoder,
    document: doc, localStorage, sessionStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    location: { search: '?speed=' + (opts.speed || 1), href: 'http://localhost/', origin: 'http://localhost', protocol: 'http:', hostname: 'localhost', pathname: '/', hash: '', replace() {}, reload() {} },
    navigator: { userAgent: 'tycoon-headless', language: 'en', hardwareConcurrency: 4, onLine: true, serviceWorker: undefined, clipboard: stub(), vibrate() {}, mediaDevices: undefined },
    matchMedia: () => ({ matches: false, addEventListener() {}, addListener() {} }),
    performance: { now: () => Date.now() },
    crypto: require('crypto').webcrypto,
    addEventListener() {}, removeEventListener() {},
    innerWidth: 1280, innerHeight: 800, devicePixelRatio: 1,
    Worker: undefined, Blob: function () {}, Audio: stub(), AudioContext: undefined, webkitAudioContext: undefined, Image: stub(), MutationObserver: stub(), ResizeObserver: stub(), IntersectionObserver: stub(),
    RTCPeerConnection: undefined, MediaStream: undefined, getComputedStyle: () => styleStub(), Notification: undefined, speechSynthesis: undefined, history: stub(), screen: stub(), open() {}, alert() {}, confirm() { return true; }, scrollTo() {},
    fetch: opts.fetch || ((...a) => fetch(...a)), EventSource: opts.EventSource ? function (u) { const e = new opts.EventSource(u); sources_.add(e); return e; } : undefined,
    TYCOON_NET: { relay: opts.relay || '' },
    Peer: undefined, __HEADLESS: true,
  };
  if (opts.extra) Object.assign(g, opts.extra);
  g.window = g; g.self = g; g.globalThis = g; g.top = g; g.parent = g;
  g.Element = function () {}; g.HTMLElement = g.Element; g.Node = g.Element; g.Event = function () {}; g.CustomEvent = g.Event; g.KeyboardEvent = g.Event;
  g.getSelection = () => stub();
  const ctx = vm.createContext(g);
  const run = (code, name) => vm.runInContext(code, ctx, { filename: name || 'tycoon.js' });
  run(src.art, 'art.js');
  /* the game script ends by booting its landing page; the headless host never shows one */
  run(src.main.replace(/^'use strict';/, ''), 'index.main.js');
  return {
    ctx, run,
    destroy() { timers.forEach(t => clearTimeout(t)); ivs.forEach(t => clearInterval(t)); timers.clear(); ivs.clear(); sources_.forEach(e => { try { e.close(); } catch (_) {} }); sources_.clear(); },
  };
}

module.exports = { createHost, stub };
