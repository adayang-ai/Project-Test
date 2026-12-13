// Renders the Christmas Tiny Doors IG carousel (1080x1440, 3:4) from slides.json.
// Usage: node build.js   → output/01-cover.png, 02-overview.png, ...
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'slides.json'), 'utf8'));
const W = 1080, H = 1440;
const TOTAL_DOORS = 16;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fileUrl = (p) => 'file://' + path.join(ROOT, p);

const fontFaces = [
  ['Montserrat', 'montserrat-latin', [700, 800, 900]],
  ['Noto TC', 'noto-sans-tc-chinese-traditional', [500, 700, 900]],
  ['Noto TC', 'noto-sans-tc-latin', [500, 700, 900]],
].flatMap(([fam, file, ws]) => ws.map((w) =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('${fileUrl(`fonts/${file}-${w}-normal.woff2`)}') format('woff2');}`)).join('\n');

const css = `
${fontFaces}
:root{--yellow:#FFC93C;--red:#C8102E;--green:#0E3B2E;--ink:#141414;}
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:${W}px;height:${H}px;}
body{font-family:'Montserrat','Noto TC',sans-serif;color:#fff;background:var(--ink);overflow:hidden;position:relative;
  -webkit-font-smoothing:antialiased;}
.pin{display:flex;align-items:center;gap:14px;font-weight:800;font-size:32px;letter-spacing:.5px;}
.pin svg{width:30px;height:30px;flex:none;}
.pill{display:inline-block;background:var(--yellow);color:var(--ink);font-weight:900;font-size:28px;letter-spacing:3px;
  padding:14px 34px;border-radius:999px;}
.shadow{text-shadow:0 2px 18px rgba(0,0,0,.45);}
.snow{position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.10) 2px,transparent 2.5px),radial-gradient(rgba(255,255,255,.06) 1.5px,transparent 2px);
  background-size:90px 90px,55px 55px;background-position:0 0,27px 40px;}
`;

const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>`;

// ---------- illustrations (clearly labelled as illustrative on the slide) ----------
const ILLUSTRATIONS = {
  cottage: `<svg viewBox="0 0 1080 1065" preserveAspectRatio="xMidYMid slice">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E7FB8"/><stop offset="1" stop-color="#9ED0E6"/></linearGradient></defs>
    <rect width="1080" height="1065" fill="url(#sky)"/>
    <circle cx="860" cy="210" r="90" fill="#FFE27A" opacity=".9"/>
    <rect y="820" width="1080" height="245" fill="#C9662F"/><rect y="820" width="1080" height="24" fill="#A9521F"/>
    <g transform="translate(290 360)">
      <clipPath id="roof"><polygon points="-40,170 250,0 540,170"/></clipPath><polygon points="-40,170 250,0 540,170" fill="#8A9BA6"/><g clip-path="url(#roof)">
      ${Array.from({length:14},(_,i)=>`<line x1="${-20+i*40}" y1="0" x2="${-20+i*40}" y2="170" stroke="#6F808B" stroke-width="5"/>`).join('')}</g>
      <rect x="0" y="170" width="500" height="300" fill="#FFC72C"/>
      <rect x="0" y="170" width="500" height="18" fill="#E5A800"/>
      <rect x="300" y="235" width="140" height="120" rx="6" fill="#7EC8E3" stroke="#fff" stroke-width="16"/>
      <line x1="370" y1="235" x2="370" y2="355" stroke="#fff" stroke-width="10"/><line x1="300" y1="295" x2="440" y2="295" stroke="#fff" stroke-width="10"/>
      <rect x="70" y="270" width="140" height="200" rx="70" ry="70" fill="#2F6B3A"/><rect x="70" y="340" width="140" height="130" fill="#2F6B3A"/>
      <circle cx="180" cy="380" r="9" fill="#FFC72C"/>
      <path d="M70 270 q20 -40 70 -40" stroke="#C8102E" stroke-width="10" fill="none"/>
      <circle cx="140" cy="236" r="28" fill="none" stroke="#2F6B3A" stroke-width="12"/><circle cx="140" cy="208" r="10" fill="#C8102E"/>
    </g>
  </svg>`,
  vangogh: `<svg viewBox="0 0 1080 1065" preserveAspectRatio="xMidYMid slice">
    <rect width="1080" height="1065" fill="#13285C"/>
    ${Array.from({length:9},(_,r)=>Array.from({length:8},(_,c)=>{const x=c*150+(r%2)*75-20,y=r*130+20;return `<path d="M${x} ${y} q40 -38 80 0 t80 0" stroke="${['#2F5BB7','#4C7BD9','#1E3F8A','#7FA7E8'][(r+c)%4]}" stroke-width="14" fill="none" stroke-linecap="round"/>`}).join('')).join('')}
    <g fill="none" stroke-linecap="round">
      <circle cx="820" cy="320" r="70" fill="#FFD84A"/><circle cx="820" cy="320" r="100" stroke="#FFE98A" stroke-width="12" opacity=".8"/>
      <circle cx="230" cy="330" r="34" fill="#FFE98A"/><circle cx="230" cy="330" r="56" stroke="#FFD84A" stroke-width="9"/>
      <circle cx="560" cy="270" r="22" fill="#FFE98A"/><circle cx="420" cy="120" r="18" fill="#FFE98A"/>
    </g>
    <g transform="translate(360 430)">
      <path d="M0 520 V180 A180 180 0 0 1 360 180 V520 Z" fill="#E8A93B" stroke="#7A4A12" stroke-width="18"/>
      ${Array.from({length:6},(_,i)=>`<path d="M${30+i*55} 520 V200 q10 -90 25 -120" stroke="${['#C97A1E','#F3C766','#B5641A'][i%3]}" stroke-width="16" fill="none" stroke-linecap="round"/>`).join('')}
      <circle cx="180" cy="170" r="52" fill="#13285C" stroke="#7A4A12" stroke-width="14"/>
      <path d="M150 170 q30 -30 60 0" stroke="#FFD84A" stroke-width="10" fill="none" stroke-linecap="round"/>
      <circle cx="295" cy="360" r="14" fill="#7A4A12"/>
    </g>
    <rect y="950" width="1080" height="115" fill="#1A1A1A"/>
  </svg>`,
};

const visual = (d) => {
  if (d.photo) return `<div class="visual" style="background-image:url('${fileUrl(d.photo)}')"></div>`;
  const svg = ILLUSTRATIONS[d.illustration] || ILLUSTRATIONS.cottage;
  return `<div class="visual">${svg}<div class="illus-tag">示意插畫・實際模樣請到現場找找看</div></div>`;
};

// ---------- slide templates ----------
const cover = (e) => `
<style>
.bg{position:absolute;left:0;right:0;bottom:0;height:960px;background:url('${fileUrl('assets/cover-raw.jpg')}') center bottom/cover;}
.fade{position:absolute;inset:0;background:linear-gradient(180deg,#140b08 0%,#140b08 33%,rgba(20,11,8,.6) 42%,rgba(20,11,8,.25) 52%,rgba(20,11,8,0) 60%);}
.wrap{position:absolute;left:80px;right:80px;top:96px;}
.eyebrow{margin-top:34px;font-weight:800;font-size:30px;letter-spacing:6px;text-transform:uppercase;color:rgba(255,255,255,.85);}
h1{margin-top:6px;font-family:'Noto TC';font-weight:900;font-size:140px;line-height:1.08;letter-spacing:4px;}
.date{margin-top:26px;font-family:'Montserrat','Noto TC';font-weight:900;font-size:38px;color:var(--yellow);}
.pill{margin-top:30px;}
</style>
<div class="bg"></div><div class="fade"></div>
<div class="wrap shadow">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <div class="eyebrow">${esc(e.eyebrow)}</div>
  <h1>${e.title.map(esc).join('<br>')}</h1>
  <div class="date">${esc(e.dates)}</div>
  <div class="pill" style="text-shadow:none">${esc(e.price)}</div>
</div>`;

const overview = (o, e) => `
<style>
body{background:var(--green);}
.wrap{position:absolute;inset:96px 80px 80px;}
h2{margin-top:30px;font-family:'Noto TC';font-weight:900;font-size:104px;line-height:1.1;}
.rows{margin-top:70px;display:flex;flex-direction:column;gap:50px;}
.row{display:flex;gap:30px;align-items:flex-start;}
.k{flex:none;width:118px;text-align:center;background:var(--yellow);color:var(--ink);font-family:'Noto TC';font-weight:900;
  font-size:30px;padding:10px 0;border-radius:14px;letter-spacing:4px;}
.v{font-family:'Montserrat','Noto TC';font-weight:700;font-size:37px;line-height:1.5;color:#F4F1EA;}
.foot{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;
  font-weight:800;font-size:26px;letter-spacing:3px;color:rgba(255,255,255,.6);}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <h2>${esc(o.heading)}</h2>
  <div class="rows">${o.rows.map(([k, v]) => `<div class="row"><div class="k">${esc(k)}</div><div class="v">${esc(v)}</div></div>`).join('')}</div>
  <div class="foot"><span>CHRISTMAS TINY DOORS</span><span>往右滑看小門 →</span></div>
</div>`;

const door = (d, i) => `
<style>
.visual{position:absolute;left:0;top:0;width:${W}px;height:1065px;background:center/cover no-repeat;overflow:hidden;}
.visual svg{width:100%;height:100%;display:block;}
.illus-tag{position:absolute;left:80px;top:128px;background:rgba(0,0,0,.45);font-family:'Noto TC';font-weight:500;font-size:22px;
  padding:8px 18px;border-radius:999px;color:rgba(255,255,255,.9);}
.topfade{position:absolute;left:0;right:0;top:0;height:240px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0));}
.botfade{position:absolute;left:0;right:0;top:640px;height:430px;background:linear-gradient(180deg,rgba(20,20,20,0),var(--ink) 92%);}
.head{position:absolute;left:80px;right:80px;top:56px;display:flex;justify-content:space-between;align-items:center;}
.pin{font-size:30px;}
.num{font-weight:900;font-size:26px;letter-spacing:2px;background:var(--yellow);color:var(--ink);padding:12px 22px;border-radius:999px;}
.num b{font-size:34px;}
.text{position:absolute;left:80px;right:80px;bottom:76px;}
h2{font-family:'Noto TC';font-weight:900;font-size:96px;line-height:1.1;letter-spacing:2px;}
.desc{margin-top:22px;font-family:'Noto TC';font-weight:500;font-size:33px;line-height:1.62;color:#EDEAE3;}
.hint{margin-top:30px;display:inline-flex;align-items:center;gap:12px;border:3px solid var(--yellow);color:var(--yellow);
  font-family:'Noto TC';font-weight:700;font-size:28px;padding:12px 26px;border-radius:999px;}
</style>
${visual(d)}
<div class="topfade"></div><div class="botfade"></div>
<div class="head shadow"><div class="pin">${PIN}${esc(d.location)}</div>
  <div class="num" style="text-shadow:none">DOOR <b>${String(i + 1).padStart(2, '0')}</b></div></div>
<div class="text">
  <h2 class="shadow">${esc(d.name)}</h2>
  <p class="desc">${esc(d.desc)}</p>
  ${d.hint ? `<div class="hint">🔍 ${esc(d.hint)}</div>` : ''}
</div>`;

const outro = (o, e) => `
<style>
body{background:var(--red);}
.wrap{position:absolute;inset:96px 80px 80px;}
h2{margin-top:30px;font-family:'Noto TC';font-weight:900;line-height:1.1;}
h2 .big{display:block;font-family:'Montserrat','Noto TC';font-size:150px;color:var(--yellow);}
h2 .sub{display:block;font-size:92px;}
ol{margin-top:90px;list-style:none;display:flex;flex-direction:column;gap:52px;}
li{display:flex;gap:26px;align-items:flex-start;font-family:'Noto TC';font-weight:700;font-size:40px;line-height:1.45;}
li i{flex:none;font-style:normal;width:58px;height:58px;border-radius:50%;background:#fff;color:var(--red);font-family:'Montserrat';
  font-weight:900;font-size:30px;display:flex;align-items:center;justify-content:center;margin-top:-2px;}
.cta{position:absolute;left:0;right:0;bottom:0;text-align:center;background:var(--yellow);color:var(--ink);
  font-family:'Noto TC';font-weight:900;font-size:36px;padding:30px 0;border-radius:24px;}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <h2><span class="big">${esc(o.heading[0])}</span><span class="sub">${esc(o.heading[1])}</span></h2>
  <ol>${o.tips.map((t, i) => `<li><i>${i + 1}</i><span>${esc(t)}</span></li>`).join('')}</ol>
  <div class="cta">${esc(o.cta)}</div>
</div>`;

(async () => {
  const slides = [
    ['01-cover', cover(data.event)],
    ['02-overview', overview(data.overview, data.event)],
    ...data.doors.map((d, i) => [`${String(i + 3).padStart(2, '0')}-door-${String(i + 1).padStart(2, '0')}`, door(d, i)]),
    [`${String(data.doors.length + 3).padStart(2, '0')}-tips`, outro(data.outro, data.event)],
  ];
  const outDir = path.join(ROOT, 'output');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  for (const [name, body] of slides) {
    const html = `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`;
    const tmp = path.join(outDir, `.${name}.html`);
    fs.writeFileSync(tmp, html);
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(outDir, `${name}.png`) });
    fs.rmSync(tmp);
    console.log('✓', name);
  }
  await browser.close();
})();
