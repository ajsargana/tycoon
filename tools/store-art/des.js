const F = require('fs'), P = require('puppeteer-core');
const W = 'D:/Downloads/World-Tycoon-Android/wrapped-app/www/';
const b64 = f => F.readFileSync(f).toString('base64');
const font = F.readFileSync(W + 'fonts/fonts.css', 'utf8').replace(/url\(([^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${b64(W + 'fonts/' + f.replace(/["']/g, ''))})`);
const die = n => `<img src="data:image/webp;base64,${b64(W + `dice/r${n}.v2.webp`)}">`;
const C = { r: '#ef3e4a', b: '#2f86f0', g: '#25b866', y: '#ffb800', p: '#8d4ff2', o: '#ff7a1a' };
const face = (c, s) => `<i class="face" style="--c:${C[c]};width:${s}px;height:${s}px"><b></b><b></b></i>`;
const ic = {
  mic: '<path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm-7 8a7 7 0 0 0 14 0M12 18v3"/>',
  spk: '<path d="M4 9v6h4l5 4V5L8 9Zm12 0a4 4 0 0 1 0 6m2.5-9a8 8 0 0 1 0 12"/>',
  ph: '<path d="M6 3h3l2 5-2.5 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z"/>'
};
const svg = (k, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ic[k]}</svg>`;
const wave = c => `<span class="wave">${[10, 22, 34, 18, 28, 12].map(h => `<u style="height:${h}px;background:${c}"></u>`).join('')}</span>`;
const css = `${font}*{box-sizing:border-box;margin:0}body{width:360px;height:740px;overflow:hidden;font-family:Fredoka;color:#fff;font-weight:600;text-align:center;position:relative}
.face{display:inline-block;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff9,#fff0 38%),var(--c);position:relative;box-shadow:inset 0 -8px 16px #0004}
.face b{position:absolute;top:30%;width:32%;height:32%;border-radius:50%;background:radial-gradient(circle at 58% 55%,#111 42%,#fff 45%)}.face b:first-child{left:15%}.face b:last-child{right:15%}
.wave{display:inline-flex;gap:5px;align-items:center;height:36px}.wave u{width:6px;border-radius:9px}
.rb{width:78px;height:78px;border-radius:50%;display:inline-grid;place-items:center}.btn{border-radius:99px;padding:18px;font-size:27px;font-weight:700}.t{font-weight:700;line-height:1.05}
.dc{display:flex;justify-content:center;gap:10px;margin:22px 0 4px}.dc img{width:150px}
.bd{position:absolute;left:-70px;top:-26px;width:500px;display:grid;grid-template-columns:repeat(4,118px);gap:9px;transform:rotate(-9deg)}
.tl{height:150px;background:#fffdf5;color:#1b1430;border-radius:16px;padding-top:32px;position:relative;box-shadow:0 5px 0 #0003}
.tl s{position:absolute;inset:0 0 auto;height:26px;border-radius:16px 16px 0 0;background:var(--k)}.tl em{font-style:normal;font-size:40px;line-height:1.1;display:block}.tl strong{display:block;font-size:19px}.tl small{font-size:19px;color:#0a8a4a}
.cd{background:#fff;color:#1b1430;border-radius:30px;overflow:hidden;box-shadow:0 18px 40px #0007;position:absolute;inset:330px 20px auto}.cd .h{background:#25b866;padding:18px 10px 16px;color:#fff}.cd .r{display:flex;justify-content:space-between;font-size:23px;padding:7px 0;border-bottom:2px solid #eee}`;
const tile = a => `<div class="tl" style="--k:${a[2]}"><s></s><em>${a[3]}</em><strong>${a[0]}</strong><small>$${a[1]}</small></div>`;
const call = [['b', 'Maya', 1], ['r', 'Leo', 0], ['y', 'Zara', 1], ['g', 'Sam', 0]].map(([c, n, t]) => `<div style="background:#ffffff22;border:4px solid ${t ? '#3dff9a' : '#fff0'};border-radius:28px;padding:18px 0 10px;height:208px">${face(c, 100)}<div style="font-size:26px;margin:6px 0 2px">${n}</div>${t ? wave('#3dff9a') : svg('mic', 28)}</div>`).join('');
const tiles = [['Brazil', 160, C.p, '🌴'], ['Turkey', 180, C.o, '🎈'], ['India', 180, C.o, '🐘'], ['Spain', 220, C.r, '💃'], ['Canada', 240, C.r, '🍁'], ['Japan', 300, C.g, '🗻'], ['Italy', 220, C.r, '🍕'], ['France', 260, C.y, '🥐']].map(tile).join('');
const S = {
  call: `<body style="background:linear-gradient(#3a12a8,#7a1fd0 55%,#c4249a);padding:44px 18px"><div class="t" style="font-size:44px">Room call</div><div style="font-size:23px;color:#ffe08a;margin:6px 0 20px">4 in voice</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${call}</div><div style="margin-top:26px;display:flex;justify-content:center;gap:22px"><span class="rb" style="background:#ffffff33">${svg('mic', 38)}</span><span class="rb" style="background:#ff3355">${svg('ph', 38)}</span><span class="rb" style="background:#ffffff33">${svg('spk', 38)}</span></div>`,
  ring: `<body style="background:radial-gradient(circle at 50% 38%,#29d98a,#067a5d 62%,#034a3e);padding:64px 18px"><div style="font-size:26px;color:#d8ffe9">Voice chat</div><div style="position:relative;height:310px;display:grid;place-items:center;margin-top:8px"><i style="position:absolute;width:300px;height:300px;border-radius:50%;background:#ffffff1a"></i><i style="position:absolute;width:245px;height:245px;border-radius:50%;background:#ffffff26"></i><i style="position:absolute;width:190px;height:190px;border-radius:50%;background:#ffffff33"></i><div style="position:relative">${face('p', 150)}</div></div><div class="t" style="font-size:52px">Maya</div><div class="t" style="font-size:29px;margin-top:4px">is calling the room</div><div style="margin-top:38px;display:flex;gap:14px"><div class="btn" style="flex:1;background:#ffffff33">Later</div><div class="btn" style="flex:1.4;background:#fff;color:#067a5d">Join</div></div>`,
  world: `<body style="background:#ffcf33"><div class="bd">${tiles}</div><div style="position:absolute;left:130px;top:212px">${face('b', 84)}</div><div class="cd"><div class="h"><div style="font-size:58px;line-height:1">🗻</div><div class="t" style="font-size:35px;margin-top:8px">Japan</div></div><div style="padding:14px 22px 20px"><div class="r">Price<b>$300</b></div><div class="r">Your cash<b>$1,500</b></div><div class="btn" style="background:#ff2f86;color:#fff;margin-top:14px">Buy Japan</div></div></div>`,
  petrol: `<body style="background:linear-gradient(#0c4a63,#072a3d);padding:54px 20px"><div class="t" style="font-size:44px;color:#ffc414">Your turn!</div><div class="dc">${die(6)}${die(5)}</div><div class="t" style="font-size:92px;margin:6px 0 0">11</div><div style="background:#ffffff1f;border-radius:26px;padding:16px;margin:16px 0 24px;display:flex;align-items:center;gap:16px;text-align:left">${face('y', 72)}<div><div style="font-size:23px">Your cash</div><div class="t" style="font-size:42px;color:#5dffa5">$1,850</div></div></div><div class="btn" style="background:#ff7a1a;font-size:36px;padding:22px">Roll dice</div>`,
  space: `<body style="background:radial-gradient(circle at 50% 24%,#8a2be2,#2a0a6b 55%,#12043a);padding:50px 18px"><div class="t" style="font-size:46px;color:#6ff5ff">Live auction</div><div style="font-size:112px;line-height:1.15;margin-top:12px">🪐</div><div class="t" style="font-size:36px">Galactic Core</div><div class="t" style="font-size:84px;color:#ffd54a;margin-top:8px">$420</div><div style="display:flex;align-items:center;justify-content:center;gap:10px;font-size:26px;margin:4px 0 16px">${face('g', 42)} Sam leads</div><div style="height:18px;border-radius:9px;background:#ffffff2b;overflow:hidden;margin-bottom:24px"><div style="width:62%;height:100%;border-radius:9px;background:linear-gradient(90deg,#2ee68a,#ffd54a,#ff4f7d)"></div></div><div style="display:flex;gap:10px"><div class="btn" style="flex:1;padding:18px 0;background:#3d7bff">+$10</div><div class="btn" style="flex:1;padding:18px 0;background:#a03dff">+$50</div><div class="btn" style="flex:1;padding:18px 0;background:#ff2f86">+$100</div></div>`
};
(async () => {
  F.mkdirSync('des', { recursive: true });
  const b = await P.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  await Promise.all(Object.entries(S).map(async ([k, h]) => {
    const g = await b.newPage(); await g.setViewport({ width: 360, height: 740, deviceScaleFactor: 3 });
    await g.setContent(`<!doctype html><meta charset=utf8><style>${css}</style>` + h);
    await g.evaluate(() => document.fonts.ready); await g.screenshot({ path: `des/${k}.png` });
  }));
  await b.close();
})();
