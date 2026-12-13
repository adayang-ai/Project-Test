// Renders the Christmas Tiny Doors IG carousel (1080x1440, 3:4) from slides.json.
// Usage: node build.js   → output/01-cover.png, 02-overview.png, ...
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = __dirname;
const data = JSON.parse(fs.readFileSync(process.argv[2] || path.join(ROOT, 'slides.json'), 'utf8'));
const W = 1080, H = 1440;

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
.new{position:relative;display:inline-flex;align-items:center;background:var(--red);color:#fff;font-family:'Montserrat';font-weight:900;
  font-size:26px;letter-spacing:2px;padding:9px 20px 9px 22px;border-radius:999px;text-shadow:none;box-shadow:0 0 0 3px #fff;}
.new .hat{position:absolute;left:-22px;top:-30px;width:56px;height:49px;transform:rotate(-18deg);filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));}
.snow{position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.10) 2px,transparent 2.5px),radial-gradient(rgba(255,255,255,.06) 1.5px,transparent 2px);
  background-size:90px 90px,55px 55px;background-position:0 0,27px 40px;}
`;

const HAT = `<svg class="hat" viewBox="0 0 64 56" aria-hidden="true">
  <path d="M8 44 C12 24 26 8 46 6 C53 6 57 11 54 17 C48 15 42 21 44 44 Z" fill="#D7192F"/>
  <path d="M30 12 C26 20 22 30 20 44 L14 44 C17 30 22 20 30 12 Z" fill="#A50F22" opacity=".55"/>
  <rect x="2" y="39" width="52" height="15" rx="7.5" fill="#fff"/>
  <circle cx="55" cy="15" r="7.5" fill="#fff"/></svg>`;
const NEW_BADGE = `<span class="new">${HAT}NEW</span>`;
const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>`;

// photos are straightened and framed by prepare.py into assets/framed/
const framed = (d) => fileUrl(d.photo.replace('assets/', 'assets/framed/'));
const visual = (d) => `<div class="visual" style="background-image:url('${framed(d)}');background-position:center"></div>`;

// ---------- slide templates ----------
const cover = (e) => `
<style>
.bg{position:absolute;inset:0;background:url('${fileUrl('assets/cover.jpg')}') center bottom/cover;}
.fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.62) 0%,rgba(0,0,0,.45) 25%,rgba(0,0,0,0) 40%);}
.wrap{position:absolute;left:80px;right:80px;top:96px;}
.eyebrow{margin-top:34px;font-weight:800;font-size:30px;letter-spacing:6px;text-transform:uppercase;color:rgba(255,255,255,.85);}
h1{margin-top:4px;font-family:'Noto TC';font-weight:900;font-size:112px;line-height:1.15;letter-spacing:2px;white-space:nowrap;}
.date{margin-top:14px;font-family:'Montserrat','Noto TC';font-weight:900;font-size:38px;color:var(--yellow);}
.pill{margin-top:24px;}
</style>
<div class="bg"></div><div class="fade"></div>
<div class="wrap shadow">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <div class="eyebrow">${esc(e.eyebrow)}</div>
  <h1>${e.title.map(esc).join('')}</h1>
  <div class="date">${esc(e.dates)}</div>
  ${e.price ? `<div class="pill" style="text-shadow:none">${esc(e.price)}</div>` : ''}
</div>`;

const overview = (o, e) => `
<style>
body{background:var(--green) url('${fileUrl(o.bgPhoto)}') center/cover;}
body::before{content:'';position:absolute;inset:0;background:rgba(10,48,37,.9);}
.wrap{position:absolute;inset:96px 80px 80px;}
h2{margin-top:30px;font-family:'Noto TC';font-weight:900;font-size:104px;line-height:1.1;}
.rows{margin-top:56px;display:flex;flex-direction:column;gap:34px;}
.row{display:flex;gap:30px;align-items:flex-start;}
.k{flex:none;width:118px;text-align:center;background:var(--yellow);color:var(--ink);font-family:'Noto TC';font-weight:900;
  font-size:30px;padding:10px 0;border-radius:14px;letter-spacing:4px;}
.ihat{display:inline-block;width:48px;height:42px;vertical-align:-6px;}
.ihat .hat{width:100%;height:100%;filter:drop-shadow(0 0 2px #fff);}
.v{font-family:'Montserrat','Noto TC';font-weight:700;font-size:35px;line-height:1.48;color:#F4F1EA;}
.foot{position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;align-items:center;
  font-weight:800;font-size:26px;letter-spacing:3px;color:rgba(255,255,255,.6);}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <h2>${esc(o.heading)}</h2>
  <div class="rows">${o.rows.map(([k, v]) => `<div class="row"><div class="k">${esc(k)}</div><div class="v">${esc(v).replace('{hat}', `<span class="ihat">${HAT}</span>`)}</div></div>`).join('')}</div>
  <div class="foot"><span>CHRISTMAS TINY DOORS</span><span>往右滑看我找到的門 →</span></div>
</div>`;

const door = (d, i) => `
<style>
.visual{position:absolute;left:0;top:0;width:${W}px;height:1090px;background-size:cover;background-repeat:no-repeat;}
.topfade{position:absolute;left:0;right:0;top:0;height:240px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0));}
.botfade{position:absolute;left:0;right:0;top:930px;height:165px;background:linear-gradient(180deg,rgba(20,20,20,0),var(--ink) 95%);}
.head{position:absolute;left:80px;right:80px;top:56px;display:flex;justify-content:space-between;align-items:center;}
.pin{font-size:30px;}
.num{font-weight:900;font-size:26px;letter-spacing:2px;background:var(--yellow);color:var(--ink);padding:12px 22px;border-radius:999px;}
.num b{font-size:34px;}
.text{position:absolute;left:80px;right:80px;bottom:64px;}
.titlerow{display:flex;align-items:center;gap:34px;}
h2{font-family:'Noto TC';font-weight:900;font-size:84px;line-height:1.1;letter-spacing:2px;}
.desc{margin-top:18px;font-family:'Noto TC';font-weight:500;font-size:31px;line-height:1.58;color:#EDEAE3;}
.hint{margin-top:24px;display:inline-flex;align-items:center;gap:12px;border:3px solid var(--yellow);color:var(--yellow);
  font-family:'Noto TC';font-weight:700;font-size:27px;padding:10px 24px;border-radius:999px;}
.scale{position:absolute;right:44px;top:900px;width:290px;background:#fff;padding:14px 14px 0;border-radius:6px;transform:rotate(3deg);
  box-shadow:0 14px 34px rgba(0,0,0,.55);}
.scale .ph{width:262px;height:250px;background-size:cover;background-position:center;}
.scale p{font-family:'Noto TC';font-weight:900;font-size:24px;color:var(--ink);text-align:center;padding:10px 0 12px;}
</style>
${visual(d)}
<div class="topfade"></div><div class="botfade"></div>
${d.scale ? `<div class="scale"><div class="ph" style="background-image:url('${fileUrl(d.scale.photo)}')"></div><p>${esc(d.scale.caption)}</p></div>` : ''}
<div class="head shadow"><div class="pin">${PIN}${esc(d.location)}</div>
  <div class="num" style="text-shadow:none">DOOR <b>${String(i + 1).padStart(2, '0')}</b></div></div>
<div class="text"${d.scale ? ' style="right:400px"' : ''}>
  <div class="titlerow"><h2 class="shadow">${esc(d.name)}</h2>${d.new ? NEW_BADGE : ''}</div>
  <p class="desc">${esc(d.desc)}</p>
  ${d.hint ? `<div class="hint">✏️ ${esc(d.hint)}</div>` : ''}
</div>`;

const journey = (j, e) => {
  const spots = [ // polaroid positions: left, top, rotation
    [86, 350, -2.5], [574, 340, 2], [92, 806, 1.5], [570, 800, -2],
  ];
  return `
<style>
body{background:var(--green);}
.wrap{position:absolute;inset:80px 80px 64px;}
h2{margin-top:22px;font-family:'Noto TC';font-weight:900;font-size:76px;line-height:1.1;}
h2 b{font-family:'Montserrat','Noto TC';font-size:104px;color:var(--yellow);margin:0 10px;}
.sub{margin-top:8px;font-family:'Noto TC';font-weight:700;font-size:40px;color:#F4F1EA;}
.pol{position:absolute;width:420px;background:#fff;padding:16px 16px 0;border-radius:6px;
  box-shadow:0 14px 34px rgba(0,0,0,.45);}
.pol .ph{width:388px;height:360px;background-color:#ddd;background-repeat:no-repeat;border-radius:2px;}
.pol p{font-family:'Noto TC';font-weight:700;font-size:25px;color:var(--ink);text-align:center;padding:12px 0 14px;white-space:nowrap;}
.cta{position:absolute;left:80px;right:80px;bottom:64px;text-align:center;background:var(--yellow);color:var(--ink);
  font-family:'Noto TC';font-weight:900;font-size:44px;padding:22px 0;border-radius:24px;}
.cta .hat{width:62px;height:54px;vertical-align:-8px;margin-left:12px;}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <h2>${esc(j.heading[0])}<b>${esc(j.heading[1])}</b>${esc(j.heading[2])}</h2>
  <div class="sub">${esc(j.sub)}</div>
</div>
${j.photos.map((ph, i) => { const [l, t, r] = spots[i]; return `<div class="pol" style="left:${l}px;top:${t}px;transform:rotate(${r}deg)">
  <div class="ph" style="background-image:url('${fileUrl(ph.src)}');background-size:${ph.zoom ?? 100}% auto;background-position:${ph.pos ?? 'center'}"></div>
  <p>${esc(ph.caption)}</p></div>`; }).join('')}
<div class="cta">${esc(j.cta)}${HAT}</div>`;
};

const outro = (o, e, doors) => `
<style>
body{background:var(--red);}
.wrap{position:absolute;inset:80px 80px 64px;}
h2{margin-top:22px;font-family:'Noto TC';font-weight:900;font-size:76px;line-height:1.1;}
h2 b{font-family:'Montserrat','Noto TC';color:var(--yellow);}
.t .hat{position:absolute;right:8px;top:6px;width:58px;height:51px;transform:rotate(14deg);filter:drop-shadow(0 0 2px #fff) drop-shadow(0 2px 4px rgba(0,0,0,.5));}
.legend{margin-top:24px;display:inline-flex;align-items:center;gap:12px;background:#fff;color:var(--ink);font-family:'Noto TC';font-weight:700;
  font-size:28px;padding:8px 24px 8px 16px;border-radius:999px;}
.legend .hat{width:42px;height:37px;}
.grid{margin-top:40px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;}
.t{position:relative;aspect-ratio:1;border-radius:18px;background-size:cover;background-repeat:no-repeat;
  box-shadow:0 0 0 3px rgba(255,255,255,.9);}
.t i{position:absolute;left:10px;top:10px;font-style:normal;background:var(--yellow);color:var(--ink);font-family:'Montserrat';
  font-weight:900;font-size:20px;padding:4px 10px;border-radius:999px;}
.cta{position:absolute;left:0;right:0;bottom:0;text-align:center;background:var(--yellow);color:var(--ink);
  font-family:'Noto TC';font-weight:900;font-size:36px;padding:28px 0;border-radius:24px;}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}${esc(e.area)}</div>
  <h2><b>${esc(o.heading[0])}</b>${esc(o.heading[1])}</h2>
  <div class="grid">${doors.map((d, i) => `<div class="t" style="background-image:url('${framed(d)}');background-position:50% 50%"><i>${String(i + 1).padStart(2, '0')}</i>${d.new ? HAT : ''}</div>`).join('')}</div>
  ${doors.some((d) => d.new) ? `<div class="legend">${HAT}戴聖誕帽的是今年新門</div>` : ''}
  <div class="cta">${esc(o.cta)}</div>
</div>`;

(async () => {
  const slides = [
    ['01-cover', cover(data.event)],
    ['02-overview', overview(data.overview, data.event)],
    ...data.doors.map((d, i) => [`${String(i + 3).padStart(2, '0')}-door-${String(i + 1).padStart(2, '0')}`, door(d, i)]),
    ...(data.journey ? [[`${String(data.doors.length + 3).padStart(2, '0')}-journey`, journey(data.journey, data.event)]] : []),
    [`${String(data.doors.length + (data.journey ? 4 : 3)).padStart(2, '0')}-collection`, outro(data.outro, data.event, data.doors)],
  ];
  const outDir = process.argv[3] || path.join(ROOT, 'output');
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
