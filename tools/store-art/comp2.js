const P = require('puppeteer-core'), F = require('fs');
const R = 'D:/Downloads/World-Tycoon-Android/', O = R + 'GENZ-TYCOON-PLAY-STORE/', W = R + 'wrapped-app/www/fonts/', FIN = '../r/fin2/';
const b64 = f => F.readFileSync(f).toString('base64');
const font = F.readFileSync(W + 'fonts.css', 'utf8').replace(/url\(([^)]+)\)/g, (m, f) => `url(data:font/woff2;base64,${b64(W + f.replace(/["']/g, ''))})`);
// file, render, headline, sub, headline colour, chip background, chip text, angle
const J = [
  ['1-voice-chat', 'voice', 'Talk while<br>you play', 'Live voice chat board game', '#ffffff', '#ffd21f', '#2a0a3c', -3],
  ['2-call-friends', 'ring', 'Call the<br>whole room', 'One tap and you are talking', '#2a1238', '#f72585', '#ffffff', 2],
  ['3-play-with-friends', 'lobby', 'Game night<br>anywhere', 'Private rooms for 2 to 6 friends', '#ffe9b8', '#e8562a', '#ffffff', -2],
  ['4-buy-the-world', 'auction', 'Buy the<br>whole world', 'Property, rent and hotels', '#ffffff', '#e63946', '#ffffff', 3],
  ['5-seven-kingdoms', 'thrones', 'Rule every<br>castle', 'Seven Kingdoms board', '#e6f1ff', '#ffb52e', '#101b3a', -2],
  ['6-roll-the-dice', 'petrol', 'Roll. Drill.<br>Get rich.', 'Petrol Empire board', '#ffe27a', '#063a4d', '#ffffff', 2],
  ['7-farm-fields', 'farm', 'Grow a farm<br>fortune', 'Farm Fields board', '#ffffff', '#c22a20', '#ffffff', -3],
  ['8-live-auctions', 'space', 'Outbid<br>everyone', 'Live auctions in space', '#6ff5ff', '#ff2f86', '#ffffff', 3]
];
const only = process.argv[2];
(async () => {
  const b = await P.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new' });
  const css = `<style>${font}*{margin:0;box-sizing:border-box}body{overflow:hidden;font-family:Fredoka,sans-serif;position:relative}img{position:absolute;inset:0;width:100%;height:100%}</style>`;
  for (const d of ['3-screenshots/phone', '3-screenshots/tablet-7in', '3-screenshots/tablet-10in', '2-graphics']) F.mkdirSync(O + d, { recursive: true });
  for (const [n, k, h, s, c, cb, cc, a] of J.filter(j => !only || only.split(',').includes(j[1]))) {
    const dark = c === '#2a1238', g = await b.newPage(); await g.setViewport({ width: 1080, height: 1920 });
    await g.setContent(css + `<body style="width:1080px;height:1920px"><img src="data:image/png;base64,${b64(FIN + k + '.png')}"><div style="position:absolute;top:88px;width:100%;text-align:center"><div style="font-weight:700;font-size:150px;line-height:.98;color:${c};text-shadow:${dark ? '0 4px 0 #fff5' : '0 8px 0 #0003,0 10px 34px #0007'}">${h}</div><div style="display:inline-block;margin-top:34px;padding:16px 40px 18px;border-radius:99px;background:${cb};color:${cc};font-weight:600;font-size:52px;transform:rotate(${a}deg);box-shadow:0 10px 26px #0005">${s}</div></div>`);
    await g.evaluate(() => document.fonts.ready);
    for (const [d, f] of [['phone', 1], ['tablet-7in', 1], ['tablet-10in', 4 / 3]]) { await g.setViewport({ width: 1080, height: 1920, deviceScaleFactor: f }); await g.screenshot({ path: `${O}3-screenshots/${d}/${n}.jpg`, type: 'jpeg', quality: 93 }); }
    await g.close();
  }
  if (!only || only.includes('feature')) {
    const g = await b.newPage(); await g.setViewport({ width: 1024, height: 500 });
    await g.setContent(css + `<body style="width:1024px;height:500px"><img src="data:image/png;base64,${b64(FIN + 'feature.png')}"><div style="position:absolute;left:52px;top:70px;color:#fff"><div style="font-weight:700;font-size:104px;line-height:.9;text-shadow:0 6px 0 #7a0a44,0 12px 26px #0006"><span style="color:#ffd21f">GenZ</span><br>Tycoon</div><div style="display:inline-block;margin-top:28px;padding:9px 24px 11px;border-radius:99px;background:#fff;color:#5a1fd0;font-weight:700;font-size:33px;transform:rotate(-2deg);box-shadow:0 8px 20px #0004">Voice chat board game</div></div>`);
    await g.evaluate(() => document.fonts.ready); await g.screenshot({ path: O + '2-graphics/feature-graphic-1024x500.jpg', type: 'jpeg', quality: 95 });
  }
  await b.close();
})();
