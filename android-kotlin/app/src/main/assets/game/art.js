/* Tycoon Studio Art Pack — custom-illustrated glossy die-cut stickers & scenic backdrops.
   Every emoji across board tiles, pawns, deeds, cards, and UI is replaced by crisp shaded vector stickers. */
(function(){
const O='#1e1b2e',W='#ffffff',K='#23263a',NS='stroke="none"';
const GG='url(#gGold)',GGR='url(#gGoldR)',GR='url(#gRed)',GB='url(#gBlue)',GC='url(#gCyan)',
 GE='url(#gGreen)',GL='url(#gLime)',GO='url(#gOrange)',GP='url(#gPink)',GV='url(#gPurple)',
 GBn='url(#gBrown)',GTn='url(#gTan)',GCr='url(#gCream)',GSt='url(#gSteel)',GD='url(#gDark)',
 GSk='url(#gSkin)',GF='url(#gFire)',GSp='url(#gCosmos)',GGl='url(#gGlass)';

const c=(x,y,r,f,x2='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const e=(x,y,rx,ry,f,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${x2}/>`;
const r=(x,y,w,h,f,rx=0,x2='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${x2}/>`;
const p=(d,f='none',x2='')=>`<path d="${d}" fill="${f}" ${x2}/>`;
const ln=(d,col=O,w=2.2,x2='')=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" ${x2}/>`;
const sh=(d,op=.18)=>p(d,'#120a24',`${NS} opacity="${op}"`);
const hi=(d,op=.38)=>p(d,W,`${NS} opacity="${op}"`);
const gl=(x,y,rx,ry,rot=0,op=.55)=>e(x,y,rx,ry,W,`${NS} opacity="${op}"${rot?` transform="rotate(${rot} ${x} ${y})"`:''}`);
const eye=(x,y,rr=2.5,col=O)=>c(x,y,rr,col,NS)+c(x-.7,y-.8,rr*.36,W,NS);
const star=(x,y,R1,R2n,f,n=5,x2='')=>{let d='';for(let i=0;i<n*2;i++){const a=Math.PI*i/n-Math.PI/2,rr=i%2?R2n:R1;d+=(i?'L':'M')+(x+rr*Math.cos(a)).toFixed(1)+' '+(y+rr*Math.sin(a)).toFixed(1)}return p(d+'Z',f,x2)};
const sv=b=>`<svg class="art" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" stroke="${O}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">${b}</svg>`;

const DEFS=`<svg id="art-defs" aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden;pointer-events:none"><defs>
<filter id="stk" x="-24%" y="-24%" width="148%" height="148%" color-interpolation-filters="sRGB">
 <feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="B"/>
 <feOffset in="B" dx="0" dy="2" result="O"/>
 <feFlood flood-color="#0b0d1b" flood-opacity="0.34" result="SC"/>
 <feComposite in="SC" in2="O" operator="in" result="SH"/>
 <feMerge><feMergeNode in="SH"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<linearGradient id="gGold" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#fff4ad"/><stop offset="45%" stop-color="#ffd038"/><stop offset="100%" stop-color="#d48308"/></linearGradient>
<radialGradient id="gGoldR" cx="35%" cy="30%" r="70%"><stop offset="0%" stop-color="#fff8c4"/><stop offset="55%" stop-color="#ffc928"/><stop offset="100%" stop-color="#c47404"/></radialGradient>
<linearGradient id="gRed" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#ff7a85"/><stop offset="50%" stop-color="#e63549"/><stop offset="100%" stop-color="#9e1324"/></linearGradient>
<linearGradient id="gBlue" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#7dc2ff"/><stop offset="50%" stop-color="#2979ff"/><stop offset="100%" stop-color="#1442a3"/></linearGradient>
<linearGradient id="gCyan" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#c2f7ff"/><stop offset="50%" stop-color="#3bc9f5"/><stop offset="100%" stop-color="#0984b2"/></linearGradient>
<linearGradient id="gGreen" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#84ef8b"/><stop offset="50%" stop-color="#2bb659"/><stop offset="100%" stop-color="#146930"/></linearGradient>
<linearGradient id="gLime" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#e1ff96"/><stop offset="55%" stop-color="#80db32"/><stop offset="100%" stop-color="#3b9416"/></linearGradient>
<linearGradient id="gOrange" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#ffc96b"/><stop offset="50%" stop-color="#ff7c1c"/><stop offset="100%" stop-color="#c43f04"/></linearGradient>
<linearGradient id="gPink" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#ffd1e2"/><stop offset="50%" stop-color="#ff6b9e"/><stop offset="100%" stop-color="#c22760"/></linearGradient>
<linearGradient id="gPurple" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#cfa6ff"/><stop offset="50%" stop-color="#8338ec"/><stop offset="100%" stop-color="#471299"/></linearGradient>
<linearGradient id="gBrown" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#cf9257"/><stop offset="55%" stop-color="#8c5325"/><stop offset="100%" stop-color="#4d260a"/></linearGradient>
<linearGradient id="gTan" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#fae0b5"/><stop offset="55%" stop-color="#dba462"/><stop offset="100%" stop-color="#a36a29"/></linearGradient>
<linearGradient id="gCream" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#ffffff"/><stop offset="60%" stop-color="#f5e9d0"/><stop offset="100%" stop-color="#d8c19a"/></linearGradient>
<linearGradient id="gSteel" x1="10%" y1="5%" x2="90%" y2="95%"><stop offset="0%" stop-color="#f7fbff"/><stop offset="50%" stop-color="#bac8da"/><stop offset="100%" stop-color="#64748b"/></linearGradient>
<linearGradient id="gDark" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#5a6585"/><stop offset="50%" stop-color="#2b314a"/><stop offset="100%" stop-color="#141726"/></linearGradient>
<linearGradient id="gSkin" x1="20%" y1="10%" x2="80%" y2="90%"><stop offset="0%" stop-color="#ffe6cc"/><stop offset="55%" stop-color="#ffbe8f"/><stop offset="100%" stop-color="#e08b55"/></linearGradient>
<linearGradient id="gFire" x1="50%" y1="5%" x2="50%" y2="95%"><stop offset="0%" stop-color="#fff8a8"/><stop offset="45%" stop-color="#ff991a"/><stop offset="100%" stop-color="#e02424"/></linearGradient>
<linearGradient id="gCosmos" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#42318c"/><stop offset="50%" stop-color="#1d164c"/><stop offset="100%" stop-color="#090721"/></linearGradient>
<linearGradient id="gGlass" x1="15%" y1="5%" x2="85%" y2="95%"><stop offset="0%" stop-color="#ffffff" stop-opacity=".88"/><stop offset="50%" stop-color="#a6e8ff" stop-opacity=".5"/><stop offset="100%" stop-color="#38a6de" stop-opacity=".68"/></linearGradient>
</defs></svg>`;

function ensureDefs(){
 if(typeof document==='undefined'||!document.body||document.getElementById('art-defs'))return;
 document.body.insertAdjacentHTML('afterbegin',DEFS);
}

const A={};
const def=(keys,body)=>{keys.split(' ').forEach(k=>{if(k)A[k]=sv(body)})};

/* ---------- 6 PLAYER PAWNS ---------- */
def('🎩',
 e(32,48,25,8,GD)+
 p('M18 45V16c0-4 6-7 14-7s14 3 14 7v29c-4 2.5-9 3.5-14 3.5s-10-1-14-3.5z',GD)+
 p('M18 37c4 2 9 3 14 3s10-1 14-3v7c-4 2-9 3-14 3s-10-1-14-3z',GR)+
 r(28,39,8,6,GG,1.2)+
 hi('M21 17c1.5-3 6-5 11-5v23c-4 0-8-.7-11-2z',.16)+
 ln('M10 47c6 3.5 38 3.5 44 0',W,1.5,'opacity=".32"')+
 e(32,14,9,2.8,W,`${NS} opacity=".22"`));

def('🚗',
 e(32,53,23,4,'#0b0d1b',`${NS} opacity=".28"`)+
 p('M6 39c0-5 3-8 8-9l7-9c2.5-3 5.5-4 10-4h9c3.5 0 6.5 1.5 8.5 4.5l4.5 7.5c4 1 6 3.5 6 7.5v5c0 2-1.2 3-3 3H9c-2 0-3-1-3-3z',GR)+
 p('M22 21h10v10H15zM36 21h5c2 0 3.5 1 4.5 3l3 7H36z',GC)+
 hi('M23 22h4l-5 8h-5z',.45)+
 hi('M15 31c10-1 26-1 36 0',.28)+
 r(5,41,54,3.5,GSt,1.7)+
 c(18,47,7,GD)+c(18,47,3.3,GSt)+c(18,47,1.2,O,NS)+
 c(46,47,7,GD)+c(46,47,3.3,GSt)+c(46,47,1.2,O,NS)+
 c(55,36,2.5,GG,'stroke-width="1.4"')+c(9,36,2,GR,'stroke-width="1.4"'));

def('🐕',
 p('M14 20c-6 1-10 8-8 15 1 4 4.5 5.5 7.5 3l3-10z',GBn)+
 p('M50 20c6 1 10 8 8 15-1 4-4.5 5.5-7.5 3l-3-10z',GBn)+
 e(32,34,19,20,GTn)+
 p('M19 37c2-6 24-6 26 0 2 9-4 17-13 17s-15-8-13-17z',GCr)+
 gl(24,20,7,3,-15,.32)+
 eye(24,30,3.2)+eye(40,30,3.2)+
 e(32,38,5.2,3.8,GD)+gl(30.5,36.8,1.8,1,0,.6)+
 ln('M32 42v3.5m0 0c-2.5 3-5.5 2-6.5-.5m6.5 .5c2.5 3 5.5 2 6.5-.5',O,2)+
 p('M29.5 45.5c0 4 5 4 5 0z',GP)+
 r(21,51,22,4.5,GR,2)+c(32,56,3.2,GG));

def('🚢',
 ln('M4 54c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0',GC,3.2)+
 p('M7 36h50l-7 15H14z',GR)+
 sh('M14 51h36l4-8H10z',.22)+
 r(11,32,42,5,GCr,1.5)+
 r(19,20,26,12,GCr,2)+
 r(24,13,16,8,GCr,2)+
 r(27,5,5,9,GD,1)+r(27,6.5,5,2.5,GG,0,NS)+
 r(34,7,4.5,7,GD,1)+r(34,8.5,4.5,2,GG,0,NS)+
 c(25,26,2.3,GC)+c(32,26,2.3,GC)+c(39,26,2.3,GC)+
 c(17,41,2,GG)+c(27,41,2,GG)+c(37,41,2,GG)+c(47,41,2,GG)+
 c(29,3,2.2,W,`${NS} opacity=".6"`));

def('🐈',
 p('M13 8l10 10-9 10z',GD)+p('M51 8l-10 10 9 10z',GD)+
 p('M16 12l5 7-4 5zM48 12l-5 7 4 5z',GP,NS)+
 e(32,35,21,19,GD)+
 p('M23 47c3-5 15-5 18 0-3 5-7 7-9 7s-6-2-9-7z',GCr)+
 e(23,32,4.8,5.4,GL)+e(41,32,4.8,5.4,GL)+
 e(23,32,1.6,4.2,O,NS)+e(41,32,1.6,4.2,O,NS)+
 c(21.5,30,1.4,W,NS)+c(39.5,30,1.4,W,NS)+
 p('M29 39.5h6l-3 3.5z',GP)+
 ln('M32 43v3m0 0c-2.2 2-5 1.5-6-.6m6 .6c2.2 2 5 1.5 6-.6',W,1.8)+
 ln('M8 35l11 2M8 41l11-1.5M56 35l-11 2M56 41l-11-1.5',GSt,1.5)+
 gl(26,22,6,2.5,-15,.2));

def('👢',
 p('M18 7h21v25c0 4 2 6.5 6 7.5l11 3.5c3.5 1 5 3.5 5 6.5v5H13V37z',GBn)+
 r(18,7,21,6.5,GTn,2)+
 sh('M13 38l5-2v18h-5z',.25)+
 r(12,53,50,5.5,GD,2)+
 ln('M23 19h10M23 25h10M23 31h10',GG,2.4)+
 c(21,19,1.3,GG,NS)+c(21,25,1.3,GG,NS)+c(21,31,1.3,GG,NS)+
 gl(46,45,6,2.2,12,.3));

/* ---------- COMMON / CORNERS / SPECIAL ---------- */
def('🏁',
 r(12,7,4.2,51,GBn,2)+c(14.1,6.5,3.2,GG)+
 p('M16 10c9-3 18 3 27 0s11-2 11-2v23s-4-1-11 2-18-3-27 0z',GCr)+
 (()=>{let s='';for(let i=0;i<5;i++)for(let j=0;j<3;j++)if((i+j)%2===0){const x=16+i*7.6,y=10.5+j*7.4+Math.sin(i*.9)*1.5;s+=r(x.toFixed(1),y.toFixed(1),7.6,7.4,GD,0,NS)}return s})()+
 p('M16 10c9-3 18 3 27 0s11-2 11-2v23s-4-1-11 2-18-3-27 0z','none'));

def('🛃',
 r(18,7,28,15,GB,5)+r(14,19,36,4.5,GD,2)+c(32,14,3.5,GG,'stroke-width="1.4"')+
 e(32,30,12,11,GSk)+eye(27.5,29.5,2)+eye(36.5,29.5,2)+ln('M29 35c2 1.5 4 1.5 6 0',O,1.8)+
 p('M12 56c0-10 8-15 20-15s20 5 20 15z',GB)+
 p('M27 41l5 7 5-7',GCr)+
 r(7,52,50,6,GD,2));

def('🛍️',
 p('M12 22h40l4 35H8z',GP)+
 sh('M42 22h10l4 35H44z',.18)+
 ln('M22 27v-8c0-6.5 4.5-11 10-11s10 4.5 10 11v8',GG,3.2)+
 c(22,27,2.2,O,NS)+c(42,27,2.2,O,NS)+
 star(32,42,8.5,3.6,GG)+
 gl(19,31,3,7,10,.3));

def('🚨',
 ln('M32 5v6M11 16l5 4M53 16l-5 4M7 31h6M51 31h6',GG,3.2)+
 p('M17 47V32c0-8.5 6.5-15 15-15s15 6.5 15 15v15z',GR)+
 gl('25','27','4','8','20',.55)+
 r(13,47,38,10,GD,3)+r(17,50,30,3,GSt,1,NS));

def('🎫',
 p('M5 18h54v9a5 5 0 000 10v9H5V37a5 5 0 000-10z',GG)+
 sh('M5 38h54v8H5z',.14)+
 ln('M41 20v3M41 27v3M41 34v3M41 41v3',O,2.2)+
 star(23,32,9,3.8,GR)+
 ln('M47 26v12M51 26v12',GD,2.2)+
 gl(16,22,7,2,0,.45));

def('🏛️',
 p('M32 5L5 20h54z',GCr)+p('M32 10L14 20h36z',GTn,`${NS} opacity=".55"`)+
 r(9,20,46,5,GCr,1)+
 r(13,25,7,23,GCr)+r(23.5,25,7,23,GCr)+r(33.5,25,7,23,GCr)+r(44,25,7,23,GCr)+
 ln('M16.5 28v17M27 28v17M37 28v17M47.5 28v17',GTn,1.6)+
 r(7,48,50,5,GCr,1)+r(4,53,56,6,GSt,1.5)+
 c(32,14.5,2.5,GG,'stroke-width="1.4"'));

def('💸',
 p('M46 18c9-9 16-5 13 4-2 5-8 7-13 5',GCr)+
 p('M48 34c9 5 13 11 5 14-5 2-9-3-9-8',GCr)+
 p('M7 22l40-6 5 26-40 6z',GE)+
 r(12,21,34,20,GL,2,'transform="rotate(-8 29 31)" opacity=".5" stroke="none"')+
 c(29,31,7.5,GCr)+
 ln('M29 25v12M26 28c0-2.5 6-2.5 6 0s-6 2-6 4.5 6 2.5 6 0',O,2.1)+
 p('M18 19c-9-8-15-4-12 5 2 5 8 7 12 5',GCr));

def('💎',
 p('M16 9h32l12 15-28 33L4 24z',GC)+
 p('M16 9l6 15h20l6-15z',W,`${NS} opacity=".45"`)+
 p('M4 24h18l10 33z',GB,`${NS} opacity=".28"`)+
 p('M60 24H42L32 57z',GB,`${NS} opacity=".38"`)+
 ln('M4 24h56M22 24l10 33M42 24L32 57M16 9l6 15 10-15 10 15 6-15',O,1.9)+
 star(14,13,4.5,1.5,W,4,NS));

def('🏦',
 p('M32 4L5 19h54z',GG)+c(32,13.5,3.5,GR,'stroke-width="1.5"')+
 r(9,19,46,5,GCr,1)+
 r(13,24,7,23,GCr)+r(23.5,24,7,23,GCr)+r(33.5,24,7,23,GCr)+r(44,24,7,23,GCr)+
 r(7,47,50,5,GCr,1)+r(4,52,56,6,GG,1.5)+
 ln('M32 30v11M29.5 32c0-2 5-2 5 0s-5 1.5-5 3.5 5 2 5 0',GG,2));

def('⛓️',
 r(5,21,34,18,'none',9,`stroke="${O}" stroke-width="10"`)+
 r(5,21,34,18,'none',9,`stroke="${GSt}" stroke-width="5.6"`)+
 r(25,25,34,18,'none',9,`stroke="${O}" stroke-width="10"`)+
 r(25,25,34,18,'none',9,`stroke="${GSt}" stroke-width="5.6"`)+
 ln('M12 24h14',W,1.8,'opacity=".65"')+ln('M36 28h14',W,1.8,'opacity=".65"'));

def('🏇',
 r(31,3,2.5,10,GBn)+p('M33.5 3l12 3.5-12 3.5z',GG)+
 p('M32 10L6 27h52z',GR)+
 p('M32 10l9 17H23z',GCr,`${NS} opacity=".85"`)+
 p('M32 10L6 27h52z','none')+
 r(11,27,42,27,GCr)+
 p('M18 27v27M46 27v27',GR,`${NS} opacity=".22"`)+
 p('M25 54V37c0-5 14-5 14 0v17z',GD)+
 r(7,54,50,5,GE,2));

def('⚔️',
 p('M9 9l11 3 26 26-7 7L13 19z',GSt)+
 p('M55 9l-11 3-26 26 7 7 26-26z',GSt)+
 ln('M14 14l26 26M50 14L24 40',W,1.6,'opacity=".55"')+
 p('M13 38l8 8-8 9-5-5z',GBn)+p('M51 38l-8 8 8 9 5-5z',GBn)+
 r(9,39,14,4.5,GG,1.5,'transform="rotate(45 16 41)"')+
 r(41,39,14,4.5,GG,1.5,'transform="rotate(-45 48 41)"'));

def('🐦‍⬛',
 p('M8 21c10 1 17 5 21 11l9-6c6-3 14 0 18 8-5 0-9 1-12 4 2 8-4 16-14 18l-2 6-5-6c-8-2-13-8-13-16 0-6-2-12-2-19z',GD)+
 p('M17 31c7 0 13 4 15 11-6 1-12-3-15-11z',GB,`${NS} opacity=".35"`)+
 p('M44 27l14 4-14 4z',GO)+
 c(46,28,2.2,W,NS)+c(46.5,28,1.1,O,NS)+
 ln('M16 52l-4 7M24 52l-2 7',O,2.4));

def('💰',
 p('M23 14l-5-7h28l-5 7c14 6 18 19 16 29-2 10-10 16-25 16S9 53 7 43c-2-10 2-23 16-29z',GTn)+
 sh('M32 14c12 5 18 18 16 29-2 9-8 14-16 15 10-1 18-7 20-16 2-10-2-23-16-28z',.22)+
 r(21,12,22,5,GR,2)+
 c(32,37,11,GGR,'stroke-width="1.6"')+
 ln('M32 29v16M27.5 33c0-3.5 9-3.5 9 0s-9 2.5-9 6 9 3.5 9 0',O,2.2)+
 gl(20,27,4,7,20,.28));

def('🛡️',
 p('M32 5l22 8v16c0 14-8 24-22 30C18 53 10 43 10 29V13z',GR)+
 p('M32 5v54C18 53 10 43 10 29V13z',W,`${NS} opacity=".12"`)+
 p('M32 9l18 6.5V29c0 11.5-6.5 19.5-18 24.5C20.5 48.5 14 40.5 14 29V15.5z','none',`stroke="${GG}" stroke-width="2.4"`)+
 star(32,29,10.5,4.4,GG)+
 p('M32 5l22 8v16c0 14-8 24-22 30C18 53 10 43 10 29V13z','none'));

def('🏰',
 r(7,22,13,36,GCr)+r(44,22,13,36,GCr)+r(19,29,26,29,GCr)+
 p('M7 22V14h3.5v4h3v-4h3v4H20v4zM44 22V14h3.5v4h3v-4h3v4H57v4zM19 29v-6h4v3.5h4V23h5v3.5h5V23h4v3.5h4V29z',GSt)+
 p('M26 58V44c0-7 12-7 12 0v14z',GBn)+
 r(11.5,31,4,8,GD,1.5)+r(48.5,31,4,8,GD,1.5)+r(30,34,4,6,GD,1.5)+
 r(31,3,2.2,11,GBn)+p('M33.2 3l11 3.5-11 3.5z',GR)+
 sh('M44 22h13v36H44z',.12));

def('☕',
 ln('M21 7c-3 4 3 6 0 10M31 6c-3 4 3 6 0 11',GSt,2.2)+
 p('M44 26h5c6 0 6 14-1 14h-4','none',`stroke="${O}" stroke-width="4.2"`)+
 p('M44 26h5c6 0 6 14-1 14h-4','none',`stroke="${W}" stroke-width="2"`)+
 p('M10 22h34v18c0 10-6 16-17 16S10 50 10 40z',GCr)+
 e(27,22,17,4.5,GBn)+gl(22,21,5,1.5,0,.35)+
 e(27,57,20,3.5,GSt)+
 gl(17,34,2.5,7,-6,.45));

def('📈',
 r(6,8,52,48,GCr,6)+
 ln('M12 16h40M12 26h40M12 36h40M12 46h40',GSt,1.2,'opacity=".5"')+
 ln('M14 46l12-12 9 7 16-20',GE,4.2)+
 p('M43 17h11v11z',GE)+
 c(26,34,3,GG)+c(35,41,3,GG));

def('🕵️',
 e(32,33,24,5,GD)+
 p('M16 32c0-13 6-22 16-22s16 9 16 22z',GD)+
 r(16,28,32,4.5,GG,1)+
 e(32,43,13,11,GSk)+
 c(26,42,4.5,GC)+c(38,42,4.5,GC)+ln('M30.5 42h3',O,2)+
 gl(24.5,40.5,1.5,1,0,.7)+gl(36.5,40.5,1.5,1,0,.7)+
 ln('M28 50c3 2 6 2 8 0',O,1.8)+
 p('M14 58c3-6 9-8 18-8s15 2 18 8z',GTn));

def('🪙',
 c(32,32,25,GGR)+
 c(32,32,19,'none',`stroke="#b36500" stroke-width="2"`)+
 star(32,32,13,6,GG,'5',NS)+
 ln('M32 20v24M27 25c0-4 10-4 10 0s-10 3-10 7.5 10 4 10 0',O,2.6)+
 gl(22,20,6,2.8,-35,.6));

def('🌫️',
 p('M12 36a10 10 0 019-16c3-8 16-9 20-1 8-1 14 6 12 13-1 3-4 4-8 4H18c-3 0-6-1-6 0z',GSt)+
 hi('M17 28c2-6 8-9 14-8',.45)+
 ln('M10 45h34M18 53h36',GSt,4.2));

def('🧑‍🌾',
 e(32,22,26,6.5,GG)+p('M17 22c0-10 6-15 15-15s15 5 15 15z',GTn)+r(17,18,30,4.5,GR,1)+
 e(32,36,13,13,GSk)+eye(27,35,2.1)+eye(37,35,2.1)+
 c(23.5,39,2.4,GP,`${NS} opacity=".55"`)+c(40.5,39,2.4,GP,`${NS} opacity=".55"`)+
 ln('M27 42c3 3 7 3 10 0',O,2)+
 p('M14 58c3-7 9-10 18-10s15 3 18 10z',GB)+
 r(24,50,16,8,GB,'1')+r(24,50,3,8,GG,0,NS)+r(37,50,3,8,GG,0,NS));

def('🧺',
 ln('M14 27c0-18 36-18 36 0',GBn,3.6)+
 c(22,22,6,GR)+gl(20,20,2,1.2,-20,.5)+
 c(32,19,6,GE)+gl(30,17,2,1.2,-20,.5)+
 c(42,22,6,GG)+gl(40,20,2,1.2,-20,.5)+
 p('M6 27h52l-6 29H12z',GTn)+
 ln('M11 36h42M13 44h38M15 51h34',GBn,2)+
 r(6,25,52,5,GBn,2));

def('🚜',
 p('M9 22h21l4 8v10H9z',GE)+r(12,10,16,13,GGl,2)+r(30,23,24,14,GE)+
 r(46,12,3.5,12,GD,1)+r(8,37,48,4.5,GL)+
 c(18,46,11.5,GD)+c(18,46,5.5,GG)+c(18,46,2,O,NS)+
 c(49,49,7.5,GD)+c(49,49,3.5,GG)+
 gl(19,16,4,2.5,-20,.65));

def('⛅',
 c(23,23,12,GGR)+ln('M23 5v4M6 23h4M10 10l3 3M36 10l-3 3',GO,2.8)+
 p('M20 51a10.5 10.5 0 010-21 14 14 0 0127 3 9 9 0 013 18z',GCr)+
 hi('M26 30c3-4 9-5 14-2',.6));

def('🌦️',
 c(22,20,11,GGR)+ln('M22 4v3.5M6 20h3.5M10 8l2.5 2.5',GO,2.6)+
 p('M19 42a9.5 9.5 0 010-19 13 13 0 0125 3 8.5 8.5 0 013 16z',GCr)+
 ln('M20 48l-3 8M32 48l-3 8M44 48l-3 8',GC,3));

def('🧪',
 r(24,5,16,5,GBn,2)+
 p('M26 10h12v13l14 25c3 6-1 12-8 12H20c-7 0-11-6-8-12l14-25z',GGl)+
 p('M16 42h32l4 7c3 5 0 11-7 11H19c-7 0-10-6-7-11z',GL)+
 c(26,48,2.5,W,`${NS} opacity=".7"`)+c(37,53,3,W,`${NS} opacity=".6"`)+c(32,45,1.8,W,`${NS} opacity=".8"`)+
 gl(22,34,2.2,8,22,.55));

def('🚀',
 p('M20 38l-10 11v-14l10-10zM44 38l10 11v-14l-10-10z',GR)+
 p('M32 4c11 8 13 21 11 36H21C19 25 21 12 32 4z',GCr)+
 p('M25 11c2.5-3 5-5.5 7-7 2 1.5 4.5 4 7 7H25z',GR)+
 c(32,24,6.5,GC)+c(32,24,6.5,'none')+gl(30,22,2.4,1.6,-30,.75)+
 r(25,40,14,5,GD,1.5)+
 p('M27 45h10l-5 15z',GF)+p('M30 45h4l-2 9z',GG,NS));

def('🕳️',
 c(32,32,27,GSp)+
 p('M32 8a24 24 0 11-18 8','none',`stroke="${GV}" stroke-width="4.2"`)+
 p('M32 14a18 18 0 11-14 6','none',`stroke="${GC}" stroke-width="3"`)+
 p('M32 20a12 12 0 11-9 4','none',`stroke="${GP}" stroke-width="2.2"`)+
 c(32,32,8,'#060510',NS)+
 star(14,14,3.5,1.3,W,4,NS)+star(50,50,3,1.1,GC,4,NS));

def('🛋️',
 r(7,23,50,22,GV,7)+
 r(4,31,12,21,GP,5)+r(48,31,12,21,GP,5)+
 r(14,33,36,12,GP,4)+
 r(11,52,4.5,6,GG,1.5)+r(48.5,52,4.5,6,GG,1.5)+
 gl(22,28,8,2,0,.25)+star(48,14,5,2,GG,4));

def('🛸',
 p('M20 42l-8 16h40l-8-16z',GC,`${NS} opacity=".28"`)+
 p('M18 30c0-10 6-16 14-16s14 6 14 16z',GGl)+
 e(32,33,27,10,GSt)+e(32,31,26,5.5,GD,`${NS} opacity=".35"`)+
 c(16,35,3,GG)+c(32,38,3,GL)+c(48,35,3,GR)+
 gl(27,20,5,2.5,-20,.65));

def('📡',
 r(21,52,22,6,GD,2)+r(29,40,6,12,GSt)+
 p('M7 18c0 18 12 30 30 30 4 0 8-1 8-2L13 12c-4 2-6 4-6 6z',GSt)+
 hi('M13 18c2 12 10 20 22 24',.45)+
 ln('M25 29L44 10',O,2.6)+c(45,9,3.5,GR)+
 ln('M49 21a14 14 0 019 9M49 12a24 24 0 0114 14',GC,2.8));

def('🛰️',
 r(25,20,14,22,GSt,3,'transform="rotate(30 32 31)"')+
 r(2,22,19,12,GB,2,'transform="rotate(30 11 28)"')+
 r(45,28,19,12,GB,2,'transform="rotate(30 54 34)"')+
 ln('M19 29l9 4M37 30l9 4',O,2.2)+
 c(32,31,4.2,GG)+
 ln('M41 49c6 0 10-4 10-8M41 57c10 0 18-8 18-16',GC,2.6));

def('☢️',
 c(32,32,26,GG)+c(32,32,22,'none',`stroke="${O}" stroke-width="1.5" opacity=".3"`)+
 p('M32 32L20 11a24 24 0 0124 0z',GD)+
 p('M32 32l12 21a24 24 0 01-24 0z',GD)+
 p('M32 32L8 35a24 24 0 0112-24z',GD)+
 c(32,32,6,GG));

def('🏨',
 r(22,3,20,6,GR,2)+r(12,8,40,50,GCr,3)+
 (()=>{let s='';for(let i=0;i<3;i++)for(let j=0;j<4;j++)s+=r(17+i*12,13+j*9.5,7,6,GC,1.2);return s})()+
 r(25,47,14,11,GBn,1)+
 p('M22 47h20l3 5H19z',GR)+
 gl(18,16,2,6,0,.35));

def('🏝️',
 ln('M4 56c6-3 10-3 16 0s10 3 16 0 10-3 16 0 6 2 8 1',GB,3.4)+
 e(32,51,25,6.5,GTn)+
 p('M31 50c-1-12 0-21 4-33','none',`stroke="${GBn}" stroke-width="4.8"`)+
 p('M35 17c-8-10-18-6-22 2 8-4 14-2 22-2zM35 17c6-10 16-8 20 0-8-3-14-1-20 0zM35 17c-4-7-4-12 2-14-1 6 0 10-2 14z',GE)+
 c(33,19,2.6,GBn)+c(37,19,2.6,GBn));

def('🧯',
 r(21,15,22,42,GR,7)+r(27,6,10,9,GD,2)+
 p('M37 8h13l4 9','none',`stroke="${O}" stroke-width="3.6"`)+
 r(21,28,22,10,GCr)+ln('M25 33h14',GR,2.8)+
 gl(26,22,2.5,5,0,.45));

/* ---------- WORLD TOUR LANDMARKS & ITEMS ---------- */
def('🌍',
 c(32,32,26,GB)+
 p('M15 19c4-4 11-6 15-3 2 4-2 7-2 11-4 2-9 0-11 4-3-3-4-8-2-12zM34 35c7-2 13 1 15 7-2 6-8 10-12 8-4-4-7-10-3-15zM39 11c5 0 9 3 11 7-4 0-9-1-11-7z',GE)+
 gl(21,18,7,3,-35,.45)+
 hi('M16 42c6 2 12 2 18 0',.28));

def('✈️',
 p('M32 4c3.5 0 5.5 3.5 5.5 9v13l22 14v6L37.5 36v14l6 5v5l-11.5-3-11.5 3v-5l6-5V36L4.5 46v-6l22-14V13c0-5.5 2-9 5.5-9z',GSt)+
 p('M32 4c3.5 0 5.5 3.5 5.5 9v7h-11v-7c0-5.5 2-9 5.5-9z',GB)+
 p('M28.5 11h7l-1.5 3.5h-4z',GC)+
 gl(30,22,2,10,0,.55));

def('🗼',
 p('M32 6l4 24 12 26H38c-1-6-11-6-12 0H16l12-26z',GTn)+
 ln('M23 41h18M26 30h12M20 49l12-8 12 8M25 38l7-7 7 7',GBn,2.2)+
 ln('M32 3v5',GG,2.6)+
 gl(30,20,1.5,8,0,.35));

def('🛂',
 r(14,9,36,46,GB,4)+
 r(18,13,28,38,'none',2,`stroke="${GG}" stroke-width="1.6"`)+
 c(32,28,8.5,'none',`stroke="${GG}" stroke-width="1.8"`)+
 ln('M23.5 28h17M32 19.5c-4 5-4 12 0 17M32 19.5c4 5 4 12 0 17',GG,1.4)+
 ln('M24 44h16',GG,2.4));

def('🌐',
 c(32,32,26,GC)+
 ln('M6 32h52M32 6c-14 14-14 38 0 52 14-14 14-38 0-52M12 18c14 6 26 6 40 0M12 46c14-6 26-6 40 0',GB,2.2)+
 gl(20,17,7,3,-35,.55));

def('🏔️',
 p('M2 57L23 16l12 21 9-11 18 31z',GSt)+
 sh('M23 16l12 21-10 20H2z',.22)+
 p('M23 16l-8 15 8-3 5 6 7-9z',W)+
 p('M44 26l-5 8 5-2 4 4z',W)+
 p('M2 57L23 16l12 21 9-11 18 31z','none'));

def('🛕',
 p('M10 56h44v-7H10zM15 49V33h34v16z',GTn)+
 p('M21 33l11-26 11 26z',GTn)+
 p('M12 33l7-17 7 17zM38 33l7-17 7 17z',GTn)+
 p('M27 49v-9c0-4 10-4 10 0v9z',GD)+
 ln('M25 22h14M27 16h10',GBn,2));

def('🏍️',
 c(16,46,9,GD)+c(16,46,4,GSt)+
 c(49,46,9,GD)+c(49,46,4,GSt)+
 p('M14 45l10-15h14l9 15H14z',GR)+
 p('M22 26l8-6h10l-4 8H22z',GD)+
 ln('M41 20l6-5h5M10 40l14 4',GSt,2.8)+
 c(50,24,3.5,GG));

def('🏜️',
 c(46,16,9,GGR)+
 p('M2 41c10-14 22-14 32-2 8-8 18-8 28 2v19H2z',GTn)+
 p('M2 52c10-8 22-8 32 0 10-8 18-6 28 0v8H2z',GBn,`${NS} opacity=".5"`)+
 ln('M51 42V28m0 4h-5v-4m5 8h5v-5',GE,3.2));

def('🕌',
 p('M10 34h44v24H10z',GCr)+
 p('M18 34c0-14 28-14 28 0z',GC)+
 p('M32 8c-2 4-2 8 0 12 2-4 2-8 0-12z',GG)+
 r(50,16,6,42,GCr)+p('M49 16l4-8 4 8z',GG)+
 p('M26 58V44c0-5 12-5 12 0v14z',GD)+
 gl(26,27,5,2,-20,.45));

def('🐘',
 e(21,31,11,14,GB)+
 e(35,34,17,16,GB)+
 p('M48 34c7 2 10 10 6 16-3 3-7 0-5-4 2-3-1-6-4-6',GB)+
 p('M46 40c5 2 9 2 11-2',GCr)+
 eye(39,30,2.5)+
 r(25,47,6,11,GB,2)+r(37,47,6,11,GB,2)+
 gl(30,23,6,2.5,-10,.35));

def('🌮',
 p('M10 38c6-12 38-12 44 0z',GE)+
 c(22,32,4,GR)+c(32,30,4,GO)+c(42,32,4,GR)+
 p('M6 40c0-18 52-18 52 0v6c0 3-2 5-5 5H11c-3 0-5-2-5-5z',GTn)+
 c(18,41,1.6,GBn,NS)+c(30,43,1.6,GBn,NS)+c(44,41,1.6,GBn,NS)+
 gl(24,33,8,2,0,.35));

def('⚽',
 c(32,32,26,GCr)+
 sh('M32 6a26 26 0 0120 42A26 26 0 0112 48',.14)+
 p('M32 22l9 7-3.5 10h-11L23 29z',GD)+
 p('M32 6l7 6-7 4-7-4zM56 26l-6 7-5-4 2-8zM8 26l6 7 5-4-2-8zM16 52l2-8 8 2 2 8zM48 52l-2-8-8 2-2 8z',GD)+
 ln('M32 16v6M41 29l4 0M23 29l-4 0M26.5 39l-2.5 5M37.5 39l2.5 5',O,1.8));

def('🎈',
 p('M32 6c13 0 21 10 21 21 0 11-10 18-13 21H24c-3-3-13-10-13-21 0-11 8-21 21-21z',GR)+
 p('M32 6c7 0 11 10 11 21 0 11-5 18-7 21h-8c-2-3-7-10-7-21 0-11 4-21 11-21z',GG)+
 ln('M25 48l2 5M39 48l-2 5',O,1.8)+
 r(25,53,14,7,GBn,2)+
 gl(20,17,4,7,20,.42));

def('💃',
 c(34,13,6,GSk)+p('M29 10c4-4 10-3 12 2',GD)+c(39,11,2.6,GR)+
 p('M28 19h10l6 14 10 17c-10 6-26 6-36 0l10-17z',GR)+
 ln('M28 21l-10-6M38 21l10-6',GSk,3.2)+
 sh('M22 44c8 4 18 4 26 0',.25));

def('🍕',
 p('M12 14c14-7 26-7 40 0l-3 8c-12-5-22-5-34 0z',GTn)+
 p('M15 22c11-4 23-4 34 0L32 58z',GG)+
 c(26,30,3.6,GR)+c(38,31,3.6,GR)+c(32,42,3.6,GR)+
 c(28,36,1.8,GE,NS)+c(36,24,1.8,GE,NS)+
 gl(24,28,2,1,0,.4));

def('🍁',
 p('M32 6l4 10 9-3-3 10 11-2-4 7 7 5-10 4 2 6-14-1v13h-4V42l-14 1 2-6-10-4 7-5-4-7 11 2-3-10 9 3z',GR)+
 ln('M32 14v30M32 34l-10-8M32 34l10-8',O,1.5,'opacity=".45"'));

def('🎤',
 ln('M16 48L28 36',O,0)+
 p('M10 50l14-20 8 8-14 20z',GD)+
 c(39,25,13,GSt)+
 ln('M29 15l20 20',O,2.8)+
 ln('M33 13l18 18M27 19l18 18',GD,1.3,'opacity=".45"')+
 gl(35,19,4,2.2,-40,.65));

def('🗻',
 p('M4 56L24 20c3-5 13-5 16 0l20 36z',GB)+
 p('M24 20c3-5 13-5 16 0l6 11-7-3-5 5-5-4-6 4-5-3z',GCr)+
 c(49,14,7,GR,`${NS} opacity=".8"`)+
 gl(28,22,4,1.5,-15,.5));

def('👑',
 p('M8 46L5 18l15 14 12-20 12 20 15-14-3 28z',GG)+
 sh('M32 12l12 20 15-14-3 28H32z',.16)+
 r(8,46,48,10,GGR,2.5)+
 c(5,17,3.2,GG)+c(32,11,3.5,GG)+c(59,17,3.2,GG)+
 c(32,51,2.8,GR)+c(18,51,2.4,GB)+c(46,51,2.4,GE));

def('🗽',
 ln('M32 12v-5M18 16l-4-4M46 16l4-4M13 24l-5-1M51 24l5-1',GC,2.8)+
 p('M17 28c0-9 6-15 15-15s15 6 15 15z',GL)+
 e(32,37,12,13,GL)+
 eye(27.5,35,2)+eye(36.5,35,2)+ln('M29 42h6',O,1.8)+
 r(18,50,28,8,GC,2)+
 p('M52 18c-3-4-2-9 2-12 2 4 5 6 2 11z',GF));

def('⛰️',
 p('M3 57L22 18l11 19 10-13 18 33z',GBn)+
 p('M22 18l11 19-9 20H3z',GTn,`${NS} opacity=".45"`)+
 p('M43 24l-8 10 6 4 6-3z',GSt,`${NS} opacity=".6"`)+
 p('M10 57l6-12 6 12zM44 57l5-10 5 10z',GE));

def('🏙️',
 r(4,26,14,32,GSt,2)+r(19,10,18,48,GB,2)+r(38,22,12,36,GC,2)+r(50,32,10,26,GD,2)+
 (()=>{let s='';for(let j=0;j<5;j++)s+=r(23,16+j*8,4,4.5,GG,0,NS)+r(30,16+j*8,4,4.5,GG,0,NS);return s})()+
 r(27,2,2.2,8,GD)+r(8,32,3,4,GG,0,NS)+r(42,28,3,4,GG,0,NS));

/* ---------- SEVEN KINGDOMS ---------- */
def('🐉',
 p('M17 34L5 58h30l-4-18z',GE)+
 p('M8 54l-3-7 7 2.5zM13 43l-3-8 8 4.5zM21 35l-1-8 6 5z',GO)+
 p('M21 34c0-12 12-20 26-16l12 4-2 8-8 2 2 6-10-2c-4 8-14 10-20 4z',GE)+
 p('M29 22L21 6l16 10zM39 18l-2-14 10 14z',GTn)+
 p('M25 38c6 8 22 8 28-4l-12-2z',GL)+
 p('M43 31l3 5 3-5zM51 30l2 4 2-4z',W)+
 c(38,25,3.5,GG)+e(38,25,1.1,3,O,NS)+
 p('M57 28c5 0 7 4 4 8',GF,`${NS} stroke="${GO}" stroke-width="2.5"`));

def('🐺',
 p('M8 7l12 12-4 14zM56 7L44 19l4 14z',GSt)+
 p('M11 13l7 7-2 7zM53 13l-7 7 2 7z',GP,NS)+
 p('M10 28c0-8 10-12 22-12s22 4 22 12c0 6-4 10-6 18-2 8-8 12-16 12s-14-4-16-12c-2-8-6-12-6-18z',GSt)+
 p('M21 46c2-8 20-8 22 0 0 6-6 12-11 12s-11-6-11-12z',GCr)+
 e(32,45,5,3.4,GD)+
 c(22,32,3.2,GG)+c(42,32,3.2,GG)+c(22,32,1.2,O,NS)+c(42,32,1.2,O,NS));

def('🦁',
 (()=>{let s='';for(let i=0;i<12;i++){const a=i*Math.PI/6,x=32+22*Math.cos(a),y=34+22*Math.sin(a);s+=c(x.toFixed(1),y.toFixed(1),8.5,GO)}return s})()+
 c(32,34,20,GG)+
 e(32,42,11,8,GCr)+
 eye(24,31,3)+eye(40,31,3)+
 p('M28 38h8l-4 5z',GP)+
 ln('M32 43v3m0 0c-3 3-6 1-6-1m6 1c3 3 6 1 6-1',O,2)+
 gl(25,22,5,2,-15,.35));

def('🐀',
 c(30,24,6.5,GP)+c(40,24,6.5,GP)+
 e(34,40,22,13,GSt)+
 p('M10 36c0-6 4-10 10-10h4l-4 8z',GSt)+
 ln('M52 40c6 0 8 8 4 14',GP,3)+
 eye(17,32,2.2)+c(10,38,2.5,GP)+
 ln('M8 42l-5 1M8 44l-4 3',O,1.5));

def('🌉',
 ln('M2 56c8-3 14-3 20 0s14 3 20 0 14-3 20 0',GB,3.2)+
 r(2,34,60,6,GCr)+
 p('M18 34c8-13 20-13 28 0',GC,`${NS} opacity=".28"`)+
 r(8,12,10,42,GSt)+r(46,12,10,42,GSt)+
 p('M8 12h10v-4h-3v2h-2V8h-2v2H8zM46 12h10v-4h-3v2h-2V8h-2v2h-3z',GSt)+
 r(10.5,22,5,5,GD,1)+r(48.5,22,5,5,GD,1));

def('⚓',
 c(32,14,6,'none',`stroke="${O}" stroke-width="5.5"`)+
 c(32,14,6,'none',`stroke="${GSt}" stroke-width="2.4"`)+
 ln('M32 20v34M20 32h24',O,7)+
 ln('M32 20v34M20 32h24',GSt,3.4)+
 p('M10 38c2 12 10 18 22 18s20-6 22-18','none',`stroke="${O}" stroke-width="7"`)+
 p('M10 38c2 12 10 18 22 18s20-6 22-18','none',`stroke="${GSt}" stroke-width="3.4"`));

def('🏯',
 r(14,36,36,22,GCr)+p('M6 38l8-8h36l8 8z',GR)+
 r(20,20,24,12,GCr)+p('M12 22l8-10h24l8 10z',GR)+
 r(28,6,8,8,GCr)+p('M26 6l6-4 6 4z',GR)+
 r(28,44,8,14,GBn)+r(18,40,6,6,GD,1)+r(40,40,6,6,GD,1)+r(26,23,12,5,GD,1));

def('⛵',
 ln('M32 5v45',GBn,3)+
 p('M30 7v39L10 46z',GCr)+
 p('M34 14v32h22z',W)+
 p('M6 50h52l-8 9H14z',GBn)+
 ln('M2 57c6-3 10-3 16 0s10 3 16 0 10-3 16 0 10 2 14 0',GB,2.8));

def('🐻',
 c(16,18,8,GBn)+c(48,18,8,GBn)+c(16,18,3.6,GSk,NS)+c(48,18,3.6,GSk,NS)+
 e(32,36,22,20,GBn)+e(32,44,11,9,GTn)+
 eye(23,32,3)+eye(41,32,3)+
 e(32,41,4.6,3.3,GD)+ln('M32 44v3m0 0c-2 2-4 1-5 0m5 0c2 2 4 1 5 0',O,1.8)+
 gl(25,22,6,2.2,-12,.25));

def('🦅',
 p('M12 60c-4-17 2-31 16-35l8 6 4 20-6 9z',GBn)+
 ln('M14 50l8 2M14 42l10 2M16 34l10 4',GTn,2)+
 c(34,18,13,GCr)+
 p('M44 14l14 6-4 5-12-2z',GG)+
 eye(39,15,2.6)+
 gl(30,11,5,2,-15,.55));

def('💚',
 p('M32 4c4 10 18 14 18 30 0 12-8 22-18 22S14 46 14 34C14 22 24 20 22 10c6 4 8 8 8 12 2-6 0-12 2-18z',GE)+
 p('M32 24c3 8 10 10 10 20 0 6-4 10-10 10s-10-4-10-10c0-8 8-12 10-20z',GL,NS)+
 p('M32 38c2 4 5 6 5 10 0 3-2 5-5 5s-5-2-5-5c0-4 3-6 5-10z','#efffd0',NS));

def('🐟',
 p('M4 32c8-16 24-18 38-8l14-8-4 16 4 16-14-8C28 50 12 48 4 32z',GC)+
 sh('M4 32c14 14 28 14 38 8l-6-8H4z',.22)+
 eye(16,28,2.8,O)+c(16,28,4.6,'none')+
 ln('M26 22c3 6 3 14 0 20M34 24c2 5 2 11 0 16',GB,2)+
 gl(24,22,6,2,-12,.5));

def('🔥',
 p('M32 4c3 12 20 16 20 34 0 12-9 21-20 21S12 50 12 38c0-10 6-14 8-22 6 4 8 10 8 14 4-6 6-16 4-26z',GF)+
 p('M32 24c3 8 12 12 12 24 0 7-5 11-12 11s-12-4-12-11c0-8 8-14 12-24z',GO,NS)+
 p('M32 40c3 5 6 7 6 12 0 4-3 6-6 6s-6-2-6-6c0-5 3-7 6-12z',GG,NS));

def('🐙',
 p('M12 28c0-12 8-20 20-20s20 8 20 20c0 8-4 12-4 18 0 5 4 8 8 6-1 6-9 8-12 3-3-4-1-10-4-10-2 0-1 8-4 10-3 3-6 1-6-5 0-5-2-8-4-8-3 0-1 10-6 12-4 2-8-1-8-6 0-8 4-10 4-16-4-1-4-3-4-4z',GV)+
 c(24,26,4.5,W)+c(40,26,4.5,W)+eye(24.5,26.5,2.2)+eye(40.5,26.5,2.2)+
 ln('M27 38c3 2 7 2 10 0',O,2)+
 gl(24,14,6,2.5,-15,.35));

def('⛈️',
 p('M16 36a10 10 0 018-18c3-9 17-9 22-1 8 0 14 6 12 14-1 4-4 5-8 5H18c-3 0-4 0-2 0z',GD)+
 p('M34 36l-8 12h8l-4 14 14-18h-8l6-8z',GG)+
 ln('M13 44l-3 8M50 44l-3 8',GC,2.8));

def('☀️',
 (()=>{let s='';for(let i=0;i<12;i++){const a=i*Math.PI/6,x1=32+18*Math.cos(a),y1=32+18*Math.sin(a),x2=32+26*Math.cos(a),y2=32+26*Math.sin(a);s+=ln(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,GO,4.2)}return s})()+
 c(32,32,14,GGR)+gl(27,26,4.5,2.5,-30,.55));

def('📚',
 r(8,38,48,14,GR,3)+r(12,24,44,14,GB,3)+r(6,10,40,14,GE,3)+
 r(14,12,3.5,10,GG,0,NS)+r(20,26,3.5,10,GG,0,NS)+r(16,40,3.5,10,GG,0,NS)+
 r(8,52,48,4,GCr,1));

def('🌹',
 p('M32 38c-12-2-14-14-6-20 4-3 8-2 10 0 6-2 12 4 10 12-2 6-8 10-14 8z',GR)+
 p('M26 26c4-4 10-2 10 4-2 4-8 4-10-4z',GP,`${NS} opacity=".45"`)+
 ln('M32 40v21',GE,3.2)+
 p('M32 52c-8-2-10-8-10-8s6 0 10 6zM32 49c8-2 10-8 10-8s-6 0-10 6z',GE));

def('🌳',
 p('M28 59l2-24h4l2 24z',GCr)+
 p('M32 38c-11-2-17-10-13-20 2-6 8-10 13-10s11 4 13 10c4 10-2 18-13 20z',GR)+
 c(23,22,3,GG,`${NS} opacity=".4"`)+c(40,26,3,GG,`${NS} opacity=".4"`)+
 ln('M32 38v-11M32 31l-6-6M32 33l6-6',GCr,2)+
 gl(26,15,5,2.2,-20,.3));

def('🗿',
 r(12,53,40,6,GD,2)+
 p('M20 53V34h9v19zM35 53V34h9v19z',GSt)+
 r(20,18,24,18,GSt,2)+c(32,12,7,GSt)+
 p('M24 8l2-5 3 4 3-5 3 5 3-4 2 5z',GG)+
 ln('M42 24L51 12',O,7.5)+ln('M42 24L51 12',GSt,3.8)+
 p('M51 12c-5-4-2-9 1-11 1 5 6 6 3 11-1 2-3 2-4 0z',GF)+
 r(26,24,12,3,GD,1,NS));

def('🧊',
 p('M8 22l14-12h34v28L42 52H8z',GC)+
 p('M10 24h30v26H10z',GGl,NS)+
 ln('M8 22h34v30M42 22l14-12',O,2)+
 ln('M15 30l7-5M15 40l14-12',W,2.5));

def('🏺',
 p('M24 7h16v5c8 4 12 12 12 22 0 14-8 24-20 24S12 48 12 34c0-10 4-18 12-22z',GO)+
 r(22,5,20,5,GBn,2)+r(14,28,36,6,GBn,0,NS)+
 ln('M16 31l4 2 4-2 4 2 4-2 4 2 4-2 4 2 4-2',GG,1.8)+
 gl(21,22,3,6,20,.4));

def('🌋',
 p('M4 57l18-29c3-5 5-8 10-8s7 3 10 8l18 29z',GBn)+
 p('M22 28c4 3 8 4 10 2 3 2 7 1 10-2-3-5-5-8-10-8s-7 3-10 8z',GF)+
 ln('M30 25c0 10-4 21-10 32M34 25c2 10 6 21 12 32',GO,3.2)+
 c(28,11,4,GSt,NS)+c(36,7,5,GSt,NS)+c(42,13,3,GSt,NS));

/* ---------- PETROL EMPIRE ---------- */
def('⛽',
 r(10,6,30,50,GR,5)+r(16,12,18,14,GGl,2.5)+
 r(6,55,38,5,GD,2)+
 p('M40 20l10 8v18c0 6 8 6 8 0V24l-6-8','none',`stroke="${O}" stroke-width="3.6"`)+
 r(46,8,3.5,10,GSt,1)+
 p('M25 34c-5 5-5 10 0 10s5-5 0-10z',GG,NS)+
 gl(15,20,2.5,6,0,.4));

def('🚚',
 r(4,18,36,28,GO,3)+p('M40 26h12l10 12v8H40z',GB)+
 p('M44 30h8l6 8H44z',GC,NS)+
 r(10,24,24,4,GG,1,NS)+
 c(16,48,7,GD)+c(16,48,3,GSt)+
 c(48,48,7,GD)+c(48,48,3,GSt)+
 gl(12,21,8,2,0,.35));

def('🛢️',
 p('M12 14c0-6 40-6 40 0v36c0 8-40 8-40 0z',GR)+
 e(32,14,20,6,GD,`${NS} opacity=".28"`)+
 r(12,24,40,5,GG,0,NS)+r(12,38,40,5,GG,0,NS)+
 p('M12 14v36c0 8 40 8 40 0V14','none')+
 gl(18,32,2.5,12,0,.35));

def('🏭',
 r(6,28,52,30,GSt,2)+
 p('M6 28l12-10v10l12-10v10l12-10v10h16z',GD)+
 r(40,6,10,24,GBn)+r(14,7,8,19,GBn)+
 (()=>{let s='';for(let i=0;i<4;i++)s+=r(11+i*12,38,8,8,GG,1.5,NS);return s})()+
 r(26,48,12,10,GD)+
 c(45,4,3,GCr,NS)+c(19,4,3,GCr,NS));

def('🌅',
 r(2,38,60,22,GB,3)+
 p('M14 38a18 18 0 0136 0z',GGR)+
 (()=>{let s='';for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6,x1=32+21*Math.cos(a),y1=38+21*Math.sin(a),x2=32+28*Math.cos(a),y2=38+28*Math.sin(a);s+=ln(`M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,GO,2.8)}return s})()+
 ln('M8 45h48M14 51h36M20 57h24',GG,3));

def('🤠',
 e(32,35,29,8,GBn)+
 p('M14 35c0-16 6-25 18-25s18 9 18 25z',GBn)+
 r(14,29,36,5,GD,1)+star(32,21,5,2.2,GG)+
 e(32,49,12,9,GSk)+eye(27,48,2)+eye(37,48,2)+ln('M28 54c3 2 5 2 8 0',O,1.8));

def('⛏️',
 p('M10 20c10-14 34-14 44 0-4 2-8 6-8 8-8-6-20-6-28 0 0-2-4-6-8-8z',GSt)+
 r(29.5,16,5,44,GBn,2)+
 gl(24,14,8,2,-8,.45));

def('🔧',
 p('M44 6a14 14 0 00-10 20L8 52l6 6 26-26a14 14 0 0020-10l-8 8-8-2-2-8 8-8z',GSt)+
 c(14,52,2.5,GD,NS)+gl(31,32,6,1.8,-45,.5));

def('🌊',
 ln('M3 25c8-10 18-10 24 0s14 10 20 0c4-6 10-8 14-2',GB,6.5)+
 ln('M3 39c8-10 18-10 24 0s14 10 20 0c4-6 10-8 14-2',GC,6.5)+
 ln('M3 53c8-10 18-10 24 0s14 10 20 0c4-6 10-8 14-2',GB,6.5)+
 ln('M6 23c6-6 12-6 18 0',W,2,'opacity=".7"'));

def('🏗️',
 r(4,56,56,4,GD,2)+r(10,18,6,38,GG)+
 p('M4 14h46l-6-8H10z',GO)+
 ln('M16 18v38M10 24l6 8-6 8 6 8-6 8',O,1.6)+
 ln('M40 16v22',O,2)+r(34,38,12,9,GR,1.5)+r(44,50,10,6,GSt,1.5));

def('❄️',
 (()=>{let s='';for(let i=0;i<3;i++)s+=`<g transform="rotate(${i*60} 32 32)">${ln('M32 6v52',GC,4.2)}${ln('M32 14l-6-6M32 14l6-6M32 50l-6 6M32 50l6 6',GC,3)}</g>`;return s})()+
 c(32,32,4.5,W));

def('🏢',
 r(14,6,36,52,GB,3)+r(14,6,36,8,GD)+
 (()=>{let s='';for(let i=0;i<3;i++)for(let j=0;j<5;j++)s+=r(19+i*11,17+j*7,6,4.2,GG,1,NS);return s})()+
 r(26,48,12,10,GD)+r(31,1,2.2,6,GSt));

/* ---------- FARM FIELDS ---------- */
def('🌾',
 ln('M32 61V24',GE,3.2)+
 (()=>{let s='';for(let i=0;i<4;i++){s+=e(26,22+i*8,4.4,7.5,GG,`transform="rotate(-24 26 ${22+i*8})"`);s+=e(38,22+i*8,4.4,7.5,GG,`transform="rotate(24 38 ${22+i*8})"`)}return s})()+
 e(32,10,4.5,8,GG));

def('🏡',
 p('M4 32L32 8l28 24z',GR)+r(12,30,40,26,GCr,2)+r(40,12,8,14,GBn)+
 r(26,38,12,18,GBn)+r(16,36,8,8,GC,1.5)+r(40,36,8,8,GC,1.5)+
 p('M4 32L32 8l28 24','none'));

def('🐖',
 ln('M8 34c-5 0-5 8 0 7',GP,3)+
 r(18,49,6,10,GP,2)+r(40,49,6,10,GP,2)+
 e(32,36,24,18,GP)+
 p('M12 22l8 4-8 6zM52 22l-8 4 8 6z',GP)+
 e(48,40,9,7,GR,`${NS} opacity=".6"`)+c(45,40,1.8,O,NS)+c(51,40,1.8,O,NS)+
 eye(36,28,2.8)+gl(24,25,6,2.5,-10,.35));

def('🌵',
 r(24,14,16,46,GE,8)+
 ln('M24 36h-8c-4 0-6-3-6-6v-8',O,10)+ln('M24 36h-8c-4 0-6-3-6-6v-8',GE,5.5)+
 ln('M40 28h8c4 0 6-3 6-6v-6',O,10)+ln('M40 28h8c4 0 6-3 6-6v-6',GE,5.5)+
 ln('M32 18v38',GL,2,'opacity=".5"')+c(32,10,3.5,GP));

def('🌽',
 p('M32 6c10 6 14 18 12 32-2 10-6 18-12 22-6-4-10-12-12-22C18 24 22 12 32 6z',GG)+
 (()=>{let s='';for(let i=0;i<4;i++)for(let j=0;j<5;j++)s+=c(25+i*4.6,16+j*7,1.6,GO,`${NS} opacity=".45"`);return s})()+
 p('M32 60c-14-4-20-18-18-32 8 6 12 14 18 32zM32 60c14-4 20-18 18-32-8 6-12 14-18 32z',GE));

def('🌻',
 (()=>{let s='';for(let i=0;i<12;i++){const a=i*Math.PI/6,x=32+16*Math.cos(a),y=26+16*Math.sin(a);s+=e(x.toFixed(1),y.toFixed(1),8,4.6,GG,`transform="rotate(${i*30} ${x.toFixed(1)} ${y.toFixed(1)})"`)}return s})()+
 c(32,26,11,GBn)+c(32,26,6,GD,`${NS} opacity=".4"`)+
 ln('M32 38v23',GE,3.4)+p('M32 52c-8-6-12-2-12 0 4 2 8 2 12 0z',GE));

def('🌬️',
 p('M22 60L28 24h8l6 36z',GCr)+p('M32 24L24 12h16z',GR)+
 ln('M32 24L6 18M32 24l26 6M32 24L26 50M32 24l8-22',GBn,3)+
 p('M6 18l-4 8 12-4zM58 30l4-8-12 4z',W)+
 c(32,24,3.5,GG)+r(29,40,6,8,GBn,1));

def('🥔',
 e(32,36,24,18,GTn,'transform="rotate(-12 32 36)"')+
 c(22,32,2,GBn,NS)+c(34,28,2,GBn,NS)+c(40,42,2,GBn,NS)+c(26,42,2,GBn,NS)+
 gl(25,27,7,2.4,-20,.4));

def('🥬',
 p('M32 8c-16 4-22 22-14 36 4 8 12 14 14 14s10-6 14-14c8-14 2-32-14-36z',GE)+
 p('M32 12c-8 6-8 26 0 44 8-18 8-38 0-44z',GL)+
 ln('M32 56V16M32 30l-8-8M32 38l9-9M32 46l-7-6',GCr,2,'opacity=".7"'));

def('🍎',
 p('M32 18c-8-6-22-2-22 16 0 14 10 26 18 26 3 0 3-1 4-1s1 1 4 1c8 0 18-12 18-26 0-18-14-22-22-16z',GR)+
 ln('M30 20c-2-6 0-10 4-12',GBn,3.2)+
 p('M34 14c4-6 12-6 14-2-4 4-10 6-14 2z',GE)+
 gl(20,29,3.2,6.5,18,.55));

def('🍊',
 c(32,36,22,GO)+ln('M30 14c0-4 2-6 4-6',GBn,3)+
 p('M34 14c4-6 12-4 14 0-4 4-10 4-14 0z',GE)+
 gl(22,27,4,6,25,.5)+c(36,42,1.5,GBn,NS)+c(42,36,1.5,GBn,NS));

def('🍇',
 ln('M32 22V12',GBn,3.2)+p('M32 14c6-6 16-4 18 2-8 4-14 2-18-2z',GE)+
 (()=>{let s='';[[22,28],[32,28],[42,28],[27,37],[37,37],[22,46],[32,46],[42,46],[32,55]].forEach(([x,y])=>s+=c(x,y,6.2,GV)+gl(x-2,y-2,1.8,1.2,-20,.55));return s})());

def('🐄',
 r(6,24,44,28,GCr,10)+
 p('M16 24c6-4 10 2 6 8-5 2-10-2-6-8zM34 36c6-4 12 0 10 8-6 4-12 0-10-8z',GD,NS)+
 p('M44 16h14l2 6v12c0 4-4 6-8 6h-8z',GCr)+
 p('M44 16l-4-8 6 4zM58 16l4-8-6 4z',GSt)+
 e(54,36,7,5,GP)+eye(50,22,2)+eye(58,22,2)+
 r(12,50,6,10,GCr,2)+r(36,50,6,10,GCr,2));

def('🐑',
 (()=>{let s='';[[16,28],[28,22],[40,26],[48,34],[44,44],[30,46],[18,42]].forEach(([x,y])=>s+=c(x,y,10,GCr));return s})()+
 c(32,34,16,GCr)+e(52,32,8,9,GD)+c(55,30,1.8,W,NS)+
 r(18,48,5,12,GD,2)+r(36,48,5,12,GD,2));

def('🐔',
 p('M22 8c0-4 4-4 5 0 1-4 5-3 5 1l-2 6h-8z',GR)+
 p('M52 26l8 4-8 4z',GO)+p('M48 36c2 4 0 8-4 8l-2-8z',GR)+
 p('M18 22c0-10 10-16 20-12 6 2 10 8 10 14l8 6-8 4c0 12-8 22-20 22S14 46 14 34c0-6 2-9 4-12z',GCr)+
 eye(42,20,2.4)+r(26,56,2.6,6,GO,0,NS)+r(36,56,2.6,6,GO,0,NS));

def('🍚',
 p('M10 30c2-14 10-20 22-20s20 6 22 20z',W)+
 (()=>{let s='';[[20,22],[30,16],[40,22],[26,26],[36,26],[46,27],[16,27]].forEach(([x,y])=>s+=e(x,y,3.4,1.9,GCr,`transform="rotate(20 ${x} ${y})"`));return s})()+
 p('M6 30h52c0 16-8 26-26 26S6 46 6 30z',GC)+
 ln('M50 8l-14 22M56 12L40 30',GBn,2.6));

def('🍵',
 ln('M30 6c-4 5 4 8 0 14M22 8c-3 4 3 6 0 12',GSt,2.2)+
 p('M48 32h4c6 0 6 12-1 12h-3','none',`stroke="${O}" stroke-width="3.4"`)+
 p('M10 28h38v12c0 10-8 16-19 16S10 50 10 40z',GE)+
 r(10,28,38,6,GL,0,NS)+e(29,57,20,3,GSt));

def('💧',
 p('M32 5C24 18 12 28 12 40c0 12 9 20 20 20s20-8 20-20C52 28 40 18 32 5z',GC)+
 gl(23,37,3.5,8,15,.65));

def('🍓',
 p('M32 58C16 52 8 36 10 26c2-8 10-8 14-4 3-3 13-3 16 0 4-4 12-4 14 4 2 10-6 26-22 32z',GR)+
 p('M20 18c4-6 20-6 24 0-3 4-7 4-12 2-5 2-9 2-12-2z',GE)+
 (()=>{let s='';[[24,32],[32,30],[40,32],[28,40],[36,40],[32,48],[22,42],[42,42]].forEach(([x,y])=>s+=e(x,y,1.3,2,GG,NS));return s})()+
 gl(20,31,2.2,4.5,18,.45));

def('🎃',
 r(29,8,6,10,GE,2)+
 e(32,38,26,20,GO)+
 e(32,38,14,20,GG,`${NS} opacity=".35"`)+
 p('M18 32l7 4-7 2zM46 32l-7 4 7 2z',GD,NS)+
 p('M20 46c4 5 20 5 24 0l-4-3-3 3-3-3-3 3-3-3-3 3z',GD,NS));

def('🐝',
 e(26,16,9,12,GGl,`transform="rotate(-30 26 16)"`)+
 e(40,16,9,12,GGl,`transform="rotate(30 40 16)"`)+
 e(30,36,20,16,GG)+r(24,22,6,28,GD,0,NS)+r(36,22,6,28,GD,0,NS)+
 c(48,32,8,GD)+c(51,30,1.8,W,NS)+ln('M50 25l4-6M46 24l-1-7',O,2));

def('🐎',
 p('M24 61c-2-12-4-22-4-34 0-12 8-20 20-21l4-4 2 6c8 4 12 14 10 24l-2 8-8-2c-4 4-2 8 0 12l2 10z',GBn)+
 p('M40 6c-12 0-22 8-22 22 0 10 2 20 4 33h-6C14 48 12 36 12 28 12 14 24 4 40 6z',GD,NS)+
 p('M42 34c6-2 14 2 16 10l-3 6c-6 2-12 0-15-6z',GBn)+
 eye(44,22,2.4)+gl(34,15,5,2,-20,.3));

def('⭐',
 star(32,33,27,12,GGR)+star(32,33,15,6.5,GG,5,NS)+gl(24,22,4,2,-25,.55));

/* ---------- SPACE FRONTIER ---------- */
def('☄️',
 p('M54 10L14 44c-8 4-10 10-6 14 4 2 12 0 18-8z',GO)+
 p('M54 10L24 44l4 2z',GG,NS)+
 c(46,18,10,GSt)+c(43,15,2.6,GD,`${NS} opacity=".4"`)+c(50,22,2,GD,`${NS} opacity=".4"`));

def('🌀',
 c(32,32,27,GV)+c(32,32,21,GB)+c(32,32,15,GC)+c(32,32,9,W)+
 p('M32 5a27 27 0 0124 14M59 32a27 27 0 01-14 24M32 59A27 27 0 018 45M5 32A27 27 0 0119 8','none',`stroke="${W}" stroke-width="2.8" opacity=".7"`));

def('🌙',
 p('M44 6C26 6 12 18 12 34s14 26 32 22C32 52 24 44 24 32S32 10 44 6z',GGR)+
 star(52,20,4.5,1.8,GG,4)+star(54,40,3.5,1.4,GG,4));

def('🔴',
 c(32,32,26,GR)+
 ln('M10 28c12 6 28-2 44 4M12 42c14 4 26 0 40-4',GO,4.2,'opacity=".55"')+
 gl(22,19,7,3.2,-35,.48));

def('🪐',
 e(32,34,28,9,'none',`stroke="${O}" stroke-width="8" transform="rotate(-20 32 34)"`)+
 e(32,34,28,9,'none',`stroke="${GG}" stroke-width="4" transform="rotate(-20 32 34)"`)+
 c(32,32,15,GO)+
 ln('M19 28c8 2 18 0 26 0M18 38c8 2 20 2 28-2',GTn,2.6)+
 gl(25,24,4.5,2.2,-25,.45));

def('☁️',
 p('M16 48a12 12 0 010-24 16 16 0 0130-2 12 12 0 012 26z',GCr)+
 hi('M21 26c3-5 10-7 16-4',.7));

def('🌌',
 r(2,2,60,60,GSp,10)+
 e(32,32,24,9,'none',`stroke="${GV}" stroke-width="7" transform="rotate(-30 32 32)"`)+
 e(32,32,16,5,'none',`stroke="${GC}" stroke-width="4" transform="rotate(-30 32 32)"`)+
 c(32,32,5,GG,NS)+star(46,16,4,1.6,GG,4,NS)+star(14,48,3,1.2,W,4,NS));

def('⚛️',
 e(32,32,26,10,'none',`stroke="${GC}" stroke-width="3.2"`)+
 e(32,32,26,10,'none',`stroke="${GV}" stroke-width="3.2" transform="rotate(60 32 32)"`)+
 e(32,32,26,10,'none',`stroke="${GP}" stroke-width="3.2" transform="rotate(120 32 32)"`)+
 c(32,32,7,GG)+c(58,32,3.2,GC)+c(19,9.5,3.2,GV)+c(19,54.5,3.2,GP));

def('🏘️',
 p('M2 34L16 20l14 14z',GR)+r(5,34,22,22,GCr)+
 p('M30 38L46 22l16 16z',GB)+r(34,38,24,18,GCr)+
 r(12,44,8,12,GBn)+r(42,44,8,12,GBn)+c(16,30,2.4,GG,NS)+c(46,32,2.4,GG,NS));

def('🌃',
 r(2,2,60,60,GSp,10)+
 r(6,30,12,28,GD)+r(20,18,14,40,GSt)+r(36,26,10,32,GD)+r(48,34,10,24,GSt)+
 [[9,34],[13,34],[24,24],[28,24],[24,32],[28,40],[40,32],[52,40]].map(([x,y])=>r(x,y,3,3,GG,0,NS)).join('')+
 c(48,13,5,GCr,NS)+c(50,11.5,4,'#14113d',NS)+star(14,12,3.2,1.2,W,4,NS));

def('🌠',
 r(2,2,60,60,GSp,10)+
 ln('M52 10L14 48',GG,4.2)+
 star(14,48,8,3.2,W)+star(52,10,5.5,2.2,GG)+
 star(22,16,2.5,1,W,4,NS)+star(48,44,2.5,1,W,4,NS));

/* ---------- UI / CHAT / CONTROLS / ACTIONS (complete coverage!) ---------- */
def('🎥',
 r(8,22,34,24,GD,4)+c(18,16,8,GSt)+c(34,15,9,GSt)+
 p('M42 28l14-8v28l-14-8z',GSt)+c(20,34,4,GC));

def('🔊',
 p('M10 24h12l16-12v40L22 40H10z',GB)+
 ln('M44 24a10 10 0 010 16M49 17a18 18 0 010 30',GC,3.2));

def('🔇',
 p('M10 24h12l16-12v40L22 40H10z',GSt)+
 ln('M44 24l12 16M56 24L44 40',GR,3.6));

def('⚙️',
 (()=>{let s='';for(let i=0;i<8;i++)s+=r(28,4,8,56,GSt,2,`transform="rotate(${i*45} 32 32)"`);return s})()+
 c(32,32,18,GSt)+c(32,32,8,GCr));

def('❔',
 c(32,32,26,GB)+
 p('M24 23c0-5 4-8 9-8s9 3 9 8c0 5-6 6-8 10v3','none',`stroke="${W}" stroke-width="5"`)+
 c(34,46,3,W,NS));

def('💬',
 p('M8 14h48a4 4 0 014 4v26a4 4 0 01-4 4H26l-12 10V48H8a4 4 0 01-4-4V18a4 4 0 014-4z',GC)+
 c(21,31,3.2,W,NS)+c(32,31,3.2,W,NS)+c(43,31,3.2,W,NS));

def('📞',
 p('M16 10c-5 2-7 10-2 21 5 11 14 20 25 25 11 5 19 3 21-2l-8-10-7 4c-5-3-10-8-13-13l4-7z',GE));

def('🎙️',
 r(22,7,20,28,GSt,10)+ln('M14 26c0 12 8 18 18 18s18-6 18-18M32 44v13M22 57h20',GD,3.2)+
 ln('M26 16h12M26 22h12',O,1.6,'opacity=".4"'));

def('🤝',
 p('M4 28l14-8 14 6 14-6 14 8-8 12-14 4-6-4-10 6-10-4z',GSk)+
 p('M2 28v18h12l4-6zM62 28v18H50l-4-6z',GB)+
 ln('M24 34l8 6M32 30l8 6',O,2.2));

def('📜',
 p('M14 10h36v40c0 4-3 6-7 6H14z',GCr)+
 r(10,8,40,7,GTn,3.5)+r(18,50,32,7,GTn,3.5)+
 ln('M20 22h20M20 30h20M20 38h14',GBn,2.4));

def('💵',
 r(6,16,52,32,GE,4)+r(10,20,44,24,GL,2,`${NS} opacity=".45"`)+
 c(32,32,8,GCr)+ln('M32 26v12M29.5 29c0-2 5-2 5 0s-5 1.5-5 3.5 5 2 5 0',O,2));

def('🔨',
 p('M10 14l18-8 12 12-8 18z',GSt)+
 ln('M30 24L52 54',O,9)+ln('M30 24L52 54',GBn,5));

def('✖️',
 ln('M16 16l32 32M48 16L16 48',GR,8));

def('⚖️',
 ln('M32 10v44M18 54h28M14 20h36',GG,3.5)+
 p('M14 20l-6 16h12zM50 20l-6 16h12z',GSt)+
 p('M6 36h16c0 5-16 5-16 0zM42 36h16c0 5-16 5-16 0z',GG));

def('🤖',
 ln('M32 6v7',O,2.6)+c(32,6,3,GR)+
 r(12,14,40,36,GSt,8)+r(18,22,28,12,GD,4)+
 c(25,28,3.2,GC,NS)+c(39,28,3.2,GC,NS)+
 ln('M23 41h18',O,2.6)+r(6,26,6,12,GB,2)+r(52,26,6,12,GB,2));

def('👤',
 c(32,20,11,GB)+p('M12 56c0-13 9-19 20-19s20 6 20 19z',GB)+
 gl(28,15,3.5,1.8,-20,.45));

def('🎟️',
 p('M6 18h52v9a4 4 0 000 10v9H6V37a4 4 0 000-10z',GR)+
 star(28,32,8,3.4,GG)+ln('M44 21v22',W,2.2,'stroke-dasharray="3 3"'));

def('🥾',
 p('M18 10h19v22c0 4 2 6 6 7l11 3c3 1 5 3 5 6v6H14V36z',GBn)+
 r(12,51,48,6,GD,2)+ln('M23 20h10M23 26h10',GG,2.2));

def('⏳',
 r(16,8,32,5,GBn,2)+r(16,51,32,5,GBn,2)+
 p('M20 13h24L32 32zM20 51h24L32 32z',GGl)+
 p('M24 49h16l-8-10z',GG,NS)+p('M26 17h12l-6 8z',GG,NS));

def('💥',
 star(32,32,28,13,GO,10)+star(32,32,17,8,GG,10,NS));

def('⚠️',
 p('M32 7L5 55h54z',GG)+
 ln('M32 23v15',O,4.2)+c(32,46,2.6,O,NS));

def('✨',
 star(32,32,24,6.5,GG,4)+star(50,14,8,2.5,W,4)+star(14,50,7,2.2,W,4));

def('💨',
 ln('M8 24h28a7 7 0 10-7-7M12 34h36a7 7 0 11-7 7M10 44h22',GSt,3.8));

def('🏠',
 p('M6 31L32 9l26 22z',GR)+r(13,30,38,25,GCr,2)+
 r(27,40,10,15,GBn)+r(18,36,7,7,GC,1)+p('M6 31L32 9l26 22','none'));

def('🎲',
 r(10,10,44,44,GCr,8)+
 c(21,21,3.5,GR,NS)+c(43,21,3.5,GD,NS)+c(32,32,3.5,GD,NS)+c(21,43,3.5,GD,NS)+c(43,43,3.5,GR,NS)+
 gl(20,16,6,2,-15,.6));

def('🏆',
 p('M18 10h28v16c0 10-6 16-14 16S18 36 18 26z',GGR)+
 ln('M18 14h-6c-3 0-3 12 6 12M46 14h6c3 0 3 12-6 12',GG,3)+
 r(29,42,6,8,GG)+r(20,50,24,6,GBn,2)+gl(25,18,3,6,0,.5));

def('🔌',
 r(18,22,28,16,GD,4)+r(23,10,5,12,GSt,1.5)+r(36,10,5,12,GSt,1.5)+
 ln('M32 38v18',GD,4.5));

def('✅',
 r(7,7,50,50,GE,10)+ln('M18 33l9 9 19-19',W,5.5));

def('👍',
 p('M10 28h10v24H10z',GB)+
 p('M20 28l9-18c3-2 7 0 6 6l-2 10h15c4 0 6 4 4 8-1 6-3 16-8 18H20z',GSk));

def('👎',
 p('M10 12h10v24H10z',GB)+
 p('M20 36l9 18c3 2 7 0 6-6l-2-10h15c4 0 6-4 4-8-1-6-3-16-8-18H20z',GSk));

def('✔',
 ln('M12 34l13 13 27-27',GE,6.5));

def('🖥️',
 r(6,10,52,34,GD,4)+r(10,14,44,26,GC,2)+
 r(27,44,10,8,GSt)+r(18,52,28,4,GSt,2));

def('🔗',
 r(10,22,26,14,'none',7,`stroke="${O}" stroke-width="7"`)+
 r(10,22,26,14,'none',7,`stroke="${GSt}" stroke-width="3.6"`)+
 r(28,28,26,14,'none',7,`stroke="${O}" stroke-width="7"`)+
 r(28,28,26,14,'none',7,`stroke="${GSt}" stroke-width="3.6"`));

def('▶',
 p('M16 12l36 20-36 20z',GE));

def('🏷️',
 p('M10 30L32 8h22v22L32 52z',GG)+c(45,17,3.5,W)+ln('M24 34l10-10',GBn,2.4));

def('⏭️',
 p('M10 14l22 18-22 18zM32 14l22 18-22 18z',GB)+r(52,14,5,36,GB,1.5));

def('❌',
 ln('M15 15l34 34M49 15L15 49',GR,8.5));

def('😎',
 c(32,32,25,GGR)+
 r(11,21,18,10,GD,3)+r(35,21,18,10,GD,3)+ln('M29 24h6',GD,2.5)+
 ln('M23 41c4 5 14 5 18 0',O,2.6)+
 gl(17,24,4,1.5,-20,.65)+gl(41,24,4,1.5,-20,.65));

def('👋',
 p('M18 32V14c0-3 5-3 5 0v14V10c0-3 5-3 5 0v18V12c0-3 5-3 5 0v18V18c0-3 5-3 5 0v22c0 10-7 16-16 16s-14-6-14-14l4-10c2-3 6-1 6 3z',GSk)+
 ln('M8 18c-3 4-3 10 0 14M52 14c3 4 3 10 0 14',GC,2.4));

def('🍀',
 c(22,22,10,GE)+c(42,22,10,GE)+c(22,40,10,GE)+c(42,40,10,GE)+
 c(32,31,6,GL,NS)+ln('M32 40c0 10 4 16 8 18',GE,3));

def('😏',
 c(32,32,25,GGR)+
 ln('M18 24l8 2M38 26l8-2',O,2.2)+
 eye(23,30,2.5)+eye(41,30,2.5)+
 ln('M26 43c5 2 11 0 15-4',O,2.4));

def('🟢',
 c(32,32,22,GE)+gl(24,22,6,3,-35,.55));

def('🔒',
 ln('M21 28v-8c0-7 5-12 11-12s11 5 11 12v8',GSt,4.5)+
 r(14,27,36,28,GG,5)+c(32,39,3.5,GD)+r(30.5,41,3,7,GD,1));

def('📍',
 p('M32 6c-11 0-19 8-19 19 0 13 19 33 19 33s19-20 19-33c0-11-8-19-19-19z',GR)+
 c(32,24,7,W));

def('🏖️',
 ln('M4 56c6-3 10-3 16 0s10 3 16 0 10-3 16 0 6 2 8 1',GB,3)+
 e(32,51,24,6,GTn)+
 ln('M30 48L24 22',GBn,3)+
 p('M8 22c5-12 24-15 34-4l-18 6z',GR)+
 p('M18 20c4-8 12-10 17-3l-9 3z',GG)+
 c(50,14,6,GGR));

def('🚫',
 c(32,32,24,'none',`stroke="${O}" stroke-width="9"`)+
 c(32,32,24,'none',`stroke="${GR}" stroke-width="5.5"`)+
 ln('M16 48L48 16',O,9)+ln('M16 48L48 16',GR,5.5));

/* ---------- RICH MULTI-LAYER SCENE BACKDROPS (World & Deed cards) ---------- */
const SCENE={
 world:`<svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sc-w-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#48b3ff"/><stop offset="65%" stop-color="#a8e6ff"/><stop offset="100%" stop-color="#e8fbff"/></linearGradient><linearGradient id="sc-w-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#1cb5e0"/><stop offset="100%" stop-color="#0b6e99"/></linearGradient></defs><rect width="320" height="128" fill="url(#sc-w-sky)"/><circle cx="256" cy="28" r="16" fill="#fff39e" opacity=".92"/><circle cx="256" cy="28" r="24" fill="#fff7c2" opacity=".28"/><g fill="#fff" opacity=".88"><ellipse cx="64" cy="30" rx="28" ry="8"/><ellipse cx="82" cy="25" rx="18" ry="8"/><ellipse cx="186" cy="40" rx="22" ry="6"/></g><path d="M0 92l44-34 32 22 40-36 38 30 48-24 44 26 74-22v74H0z" fill="#70a3c4" opacity=".45"/><path d="M0 98c48-24 96-14 148-4s108 8 172-18v52H0z" fill="#32a86d"/><path d="M0 108c64-12 128-2 192 4s80-2 128-10v26H0z" fill="url(#sc-w-sea)"/><path d="M44 58l-9 15h9l-4-5 6 4z" fill="#fff" opacity=".8"/><path d="M116 44l-11 16 9-3 4 5z" fill="#fff" opacity=".8"/><path d="M78 16l44 6-8 4 8 5-44-5z" fill="#fff" opacity=".85"/></svg>`,

 thrones:`<svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sc-t-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#191d36"/><stop offset="55%" stop-color="#5c2832"/><stop offset="100%" stop-color="#b84b2a"/></linearGradient></defs><rect width="320" height="128" fill="url(#sc-t-sky)"/><circle cx="242" cy="34" r="18" fill="#f7ebd2" opacity=".92"/><circle cx="242" cy="34" r="28" fill="#ffcf8c" opacity=".18"/><path d="M0 96l38-42 26 22 42-48 48 54 38-34 46 36 82-30v74H0z" fill="#222338"/><path d="M0 112c56-20 104-6 164-16s100 10 156-8v40H0z" fill="#131424"/><g fill="#0c0d18"><rect x="216" y="60" width="14" height="38"/><rect x="236" y="46" width="18" height="52"/><rect x="260" y="62" width="14" height="36"/><path d="M213 60h20v-6h-3v3h-3v-3h-4v3h-3v-3h-4zM233 46h24v-7h-4v4h-4v-4h-4v4h-4v-4h-4z"/></g><g fill="#ffb74d"><rect x="221" y="68" width="3" height="5" rx="1"/><rect x="243" y="56" width="4" height="6" rx="1"/><rect x="265" y="70" width="3" height="5" rx="1"/></g></svg>`,

 petrol:`<svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sc-p-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d95326"/><stop offset="55%" stop-color="#ff9e2c"/><stop offset="100%" stop-color="#ffe08a"/></linearGradient></defs><rect width="320" height="128" fill="url(#sc-p-sky)"/><circle cx="236" cy="64" r="26" fill="#fff6b8" opacity=".95"/><path d="M0 98c64-20 128-8 192 2s96 2 128-10v38H0z" fill="#c97d32"/><path d="M0 112c80-12 140-2 220 4l100-6v18H0z" fill="#7d4a18"/><g fill="#2e1e0e"><path d="M48 98l12-48 12 48h-4l-8-34-8 34z"/><rect x="52" y="68" width="16" height="3"/><rect x="50" y="80" width="20" height="3"/><rect x="57" y="42" width="6" height="10"/><path d="M132 102V64h8l14 16v22z"/><rect x="166" y="72" width="22" height="30" rx="2"/><rect x="196" y="78" width="14" height="24" rx="2"/></g></svg>`,

 farm:`<svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sc-f-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#69c8ff"/><stop offset="100%" stop-color="#e9fad0"/></linearGradient></defs><rect width="320" height="128" fill="url(#sc-f-sky)"/><circle cx="48" cy="28" r="14" fill="#ffe66d"/><g fill="#fff" opacity=".9"><ellipse cx="152" cy="26" rx="26" ry="8"/><ellipse cx="172" cy="22" rx="16" ry="8"/></g><path d="M0 82c64-18 128-12 192-4s96 0 128-10v60H0z" fill="#82c91e"/><path d="M0 98c80-14 144-4 224 2l96-8v36H0z" fill="#5c940d"/><g stroke="#3f6e08" stroke-width="1.5" opacity=".5"><path d="M0 108h320M0 118h320"/></g><rect x="234" y="48" width="38" height="30" rx="1" fill="#e03131"/><path d="M228 48l25-20 25 20z" fill="#7a3210"/><rect x="247" y="60" width="12" height="18" fill="#fff"/><path d="M247 60l12 18M259 60l-12 18" stroke="#e03131" stroke-width="1.5"/></svg>`,

 space:`<svg viewBox="0 0 320 128" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="sc-s-bg" cx=".7" cy=".3" r="1"><stop offset="0%" stop-color="#6b3df2"/><stop offset="55%" stop-color="#221766"/><stop offset="100%" stop-color="#080a26"/></radialGradient></defs><rect width="320" height="128" fill="url(#sc-s-bg)"/><g fill="#fff">${Array.from({length:48},(_,i)=>`<circle cx="${(i*53)%320}" cy="${(i*37)%128}" r="${(i%3)*.45+.5}" opacity="${.4+(i%5)*.14}"/>`).join('')}</g><circle cx="240" cy="64" r="32" fill="#ff8533"/><circle cx="232" cy="54" r="22" fill="#ffb84d" opacity=".4"/><path d="M210 58c20 8 42 4 60 12" stroke="#ffe08a" stroke-width="4" fill="none" opacity=".7"/><ellipse cx="240" cy="68" rx="52" ry="11" fill="none" stroke="#ffe49e" stroke-width="3" transform="rotate(-18 240 68)"/><circle cx="64" cy="84" r="14" fill="#3bc9f5"/><circle cx="58" cy="79" r="5" fill="#c2f7ff" opacity=".7"/></svg>`
};

/* ---------- emoji -> sticker swapping ---------- */
const norm=s=>String(s).replace(/\uFE0F/g,'');
const keys=Object.keys(A).filter(k=>A[k]).sort((a,b)=>b.length-a.length);
const escRX=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const RX=new RegExp('('+keys.map(k=>[...norm(k)].map(escRX).join('\\uFE0F?')+'\\uFE0F?').join('|')+')','g');
const NORM={};keys.forEach(k=>NORM[norm(k)]=A[k]);
function ico(em){ensureDefs();const g=NORM[norm(em)];return g?`<span class="ic" data-em="${em}">${g}</span>`:em}
function icoText(s){ensureDefs();return String(s).replace(RX,m=>ico(m))}
function swap(node){
 ensureDefs();
 if(node.nodeType===3){
  const t=node.nodeValue;RX.lastIndex=0;if(!RX.test(t))return;RX.lastIndex=0;
  const par=node.parentNode;if(!par||/^(SCRIPT|STYLE|TEXTAREA|INPUT|TITLE|OPTION)$/.test(par.nodeName)||(par.closest&&par.closest('[data-plain]')))return;
  const f=document.createDocumentFragment();let last=0,m;
  while((m=RX.exec(t))){
   if(m.index>last)f.append(t.slice(last,m.index));
   const g=NORM[norm(m[0])];
   if(g){const s=document.createElement('span');s.className='ic';s.innerHTML=g;s.dataset.em=m[0];f.append(s)}
   else f.append(m[0]);
   last=m.index+m[0].length;
  }
  if(last<t.length)f.append(t.slice(last));
  par.replaceChild(f,node);
 }else if(node.nodeType===1&&!/^(SCRIPT|STYLE|SVG|TEXTAREA|INPUT|OPTION)$/i.test(node.nodeName)&&!node.classList.contains('ic')){
  for(const ch of [...node.childNodes])swap(ch);
 }
}
let busy=false;
const mo=new MutationObserver(ms=>{if(busy)return;busy=true;try{for(const m of ms){if(m.type==='characterData')swap(m.target);else m.addedNodes.forEach(n=>swap(n))}}finally{busy=false}});
function start(){ensureDefs();swap(document.body);mo.observe(document.body,{childList:true,subtree:true,characterData:true})}
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
window.ART={A,SCENE,ico,icoText,swap,keys,ensureDefs};
})();
