const F = require('fs'), PA = require('path'), P = require('puppeteer-core');
const ROOT = 'D:/Downloads/World-Tycoon-Android/', RES = ROOT + 'wrapped-app/android/app/src/main/res/', FIN = PA.resolve('../r/fin2') + '/';
const url = f => 'data:image/png;base64,' + F.readFileSync(f).toString('base64');
const dens = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
(async () => {
  const bak = ROOT + 'OLD-World-Tycoon-1.2-do-not-upload/old-app-icons/';
  if (!F.existsSync(bak)) for (const d of F.readdirSync(RES).filter(d => /^(mipmap|drawable)/.test(d))) F.cpSync(RES + d, bak + d, { recursive: true });
  const jobs = [[ROOT + 'GENZ-TYCOON-PLAY-STORE/2-graphics/app-icon-512x512.png', 512, 512, 'full']];
  for (const [n, s] of Object.entries(dens)) {
    jobs.push([RES + `mipmap-${n}/ic_launcher.png`, s, s, 'round-rect'], [RES + `mipmap-${n}/ic_launcher_round.png`, s, s, 'circle'], [RES + `mipmap-${n}/ic_launcher_foreground.png`, s * 2.25, s * 2.25, 'fg']);
  }
  for (const d of F.readdirSync(RES)) { const f = RES + d + '/splash.png'; if (F.existsSync(f)) { const h = F.readFileSync(f); jobs.push([f, h.readUInt32BE(16), h.readUInt32BE(20), 'splash']); } }
  F.mkdirSync(ROOT + 'GENZ-TYCOON-PLAY-STORE/2-graphics', { recursive: true });
  const b = await P.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const g = await b.newPage();
  const out = await g.evaluate(async (full, fg, jobs) => {
    const ld = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };
    const I = await ld(full), G = await ld(fg);
    const shrink = (im, s) => { let w = im.width, c = im; while (w / 2 >= s) { w /= 2; const n = new OffscreenCanvas(w, w), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, w, w); c = n; } return c; };
    return jobs.map(([f, w, h, k]) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      if (k === 'splash') { x.fillStyle = '#0f0c1a'; x.fillRect(0, 0, w, h); const s = Math.round(Math.min(w, h) * .4), X = (w - s) / 2, Y = (h - s) / 2; x.beginPath(); x.roundRect(X, Y, s, s, s * .23); x.clip(); x.drawImage(shrink(I, s), X, Y, s, s); }
      else {
        if (k === 'round-rect') { x.beginPath(); x.roundRect(0, 0, w, h, w * .22); x.clip(); }
        if (k === 'circle') { x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.clip(); }
        x.drawImage(shrink(k === 'fg' ? G : I, w), 0, 0, w, h);
      }
      return c.toDataURL('image/png').split(',')[1];
    });
  }, url(FIN + 'icon.png'), url(FIN + 'iconfg.png'), jobs);
  jobs.forEach((j, i) => F.writeFileSync(j[0], Buffer.from(out[i], 'base64')));
  F.writeFileSync(RES + 'drawable/ic_launcher_gradient.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">\n    <gradient android:angle="270" android:startColor="#FF0F78" android:endColor="#FF9D00" />\n</shape>\n');
  for (const n of ['ic_launcher', 'ic_launcher_round']) { const f = RES + `mipmap-anydpi-v26/${n}.xml`; F.writeFileSync(f, F.readFileSync(f, 'utf8').replace('@color/ic_launcher_background', '@drawable/ic_launcher_gradient')); }
  // preview: launcher masks at real sizes
  const q = f => `<img src="${url(f)}"`;
  const M = RES + 'mipmap-xxxhdpi/';
  await g.setViewport({ width: 900, height: 330 });
  await g.setContent(`<body style="margin:0;background:#e8eaf0;display:flex;gap:24px;align-items:center;padding:20px">${q(ROOT + 'GENZ-TYCOON-PLAY-STORE/2-graphics/app-icon-512x512.png')} style="width:280px;border-radius:56px"><div style="width:200px;height:200px;border-radius:50%;overflow:hidden;background:linear-gradient(#ff0f78,#ff9d00);position:relative">${q(M + 'ic_launcher_foreground.png')} style="position:absolute;width:300px;left:-50px;top:-50px"></div>${q(M + 'ic_launcher.png')} width=96>${q(RES + 'mipmap-mdpi/ic_launcher.png')} width=48>${q(RES + 'drawable/splash.png')} width=130>`);
  await g.screenshot({ path: 'icons.png' });
  await b.close();
})();
