// Post 3: dinners for one in Brisbane. Same look as post 2. Photos are colour-graded by grade.py into assets/.
// Usage (from ig-christmas-tiny-doors/): NODE_PATH=$(npm root -g) node post3-dinners/build.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const FONTS = path.join(HERE, '..', 'fonts');
const data = JSON.parse(fs.readFileSync(path.join(HERE, 'slides.json'), 'utf8'));
const W = 1080, H = 1440;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const url = (p) => 'file://' + path.join(HERE, p);
const nn = (i) => String(i).padStart(2, '0');

const fontFaces = [
  ['Montserrat', 'montserrat-latin', [700, 800, 900]],
  ['Noto TC', 'noto-sans-tc-chinese-traditional', [500, 700, 900]],
  ['Noto TC', 'noto-sans-tc-latin', [500, 700, 900]],
].flatMap(([fam, file, ws]) => ws.map((w) =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('file://${FONTS}/${file}-${w}-normal.woff2') format('woff2');}`)).join('\n');

const css = `${fontFaces}
:root{--yellow:#FFC93C;--red:#C8102E;--green:#0E3B2E;--ink:#141414;--cream:#F4F1EA;}
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:${W}px;height:${H}px;}
body{font-family:'Montserrat','Noto TC',sans-serif;color:#fff;background:var(--ink);overflow:hidden;position:relative;-webkit-font-smoothing:antialiased;}
.pin{display:flex;align-items:center;gap:14px;font-weight:800;font-size:30px;letter-spacing:.5px;}
.pin svg{width:30px;height:30px;flex:none;}
.shadow{text-shadow:0 2px 18px rgba(0,0,0,.45);}
.snow{position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.10) 2px,transparent 2.5px),radial-gradient(rgba(255,255,255,.06) 1.5px,transparent 2px);
  background-size:90px 90px,55px 55px;background-position:0 0,27px 40px;}
.tag{display:inline-flex;align-items:center;gap:8px;background:var(--red);color:#fff;font-family:'Noto TC';font-weight:900;font-size:24px;
  padding:8px 18px;border-radius:999px;box-shadow:0 0 0 3px #fff;letter-spacing:1px;}
.tag svg{width:26px;height:26px;}
`;
const PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.6"/></svg>`;
const TREE = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1l2 3.2h-1.2l3 4.3h-1.6l3.6 5h-2l4 5.5H4.2l4-5.5h-2l3.6-5H8.2l3-4.3H10z"/><rect x="10.6" y="19" width="2.8" height="4" rx=".6"/></svg>`;

// collage cover: headline on top, a 3x3 grid of dinners below
const gridCover = (c) => `
<style>
.wrap{position:absolute;left:72px;right:72px;top:72px;}
.eyebrow{margin-top:26px;font-weight:800;font-size:28px;letter-spacing:5px;text-transform:uppercase;color:rgba(255,255,255,.75);}
h1{margin-top:4px;font-family:'Noto TC';font-weight:900;font-size:92px;line-height:1.16;letter-spacing:2px;}
h1 span{display:block;}
h1 em{font-style:normal;color:var(--yellow);}
.formula{margin-top:24px;display:flex;align-items:center;gap:14px;font-family:'Noto TC';font-weight:900;font-size:32px;}
.formula .p{background:var(--cream);color:var(--ink);padding:10px 22px;border-radius:999px;}
.formula .plus{color:var(--yellow);font-family:'Montserrat';font-size:38px;}
.grid{position:absolute;left:40px;right:40px;bottom:40px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}
.grid div{height:278px;border-radius:22px;background-repeat:no-repeat;}
</style>
<div class="wrap">
  <div class="pin">${PIN}${esc(c.area)}</div>
  <div class="eyebrow">${esc(c.eyebrow)}</div>
  <h1>${c.title.map((t) => `<span>${t.split('*').map((x, k) => k % 2 ? `<em>${esc(x)}</em>` : esc(x)).join('')}</span>`).join('')}</h1>
  <div class="formula">${c.formula.map((f) => `<span class="p">${esc(f)}</span>`).join('<span class="plus">+</span>')}</div>
</div>
<div class="grid">${c.grid.map(([p, pos, zoom]) => `<div style="background-image:url('${url(p)}');background-position:${pos};background-size:${zoom}% auto"></div>`).join('')}</div>`;

const cover = (c) => `
<style>
.bg{position:absolute;inset:0;background:url('${url(c.photo)}') ${c.pos}/cover;}
.fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.66) 0%,rgba(0,0,0,.5) 28%,rgba(0,0,0,0) 46%);}
.wrap{position:absolute;left:80px;right:80px;top:96px;}
.eyebrow{margin-top:34px;font-weight:800;font-size:30px;letter-spacing:5px;text-transform:uppercase;color:rgba(255,255,255,.85);}
h1{margin-top:6px;font-family:'Noto TC';font-weight:900;font-size:100px;line-height:1.18;letter-spacing:2px;}
h1 span{display:block;}
.sub{margin-top:16px;font-family:'Noto TC';font-weight:900;font-size:38px;color:var(--yellow);}
.pill{margin-top:26px;display:inline-block;background:var(--yellow);color:var(--ink);font-family:'Noto TC';font-weight:900;font-size:30px;
  padding:14px 32px;border-radius:999px;text-shadow:none;}
</style>
<div class="bg"></div><div class="fade"></div>
<div class="wrap shadow">
  <div class="pin">${PIN}${esc(c.area)}</div>
  <div class="eyebrow">${esc(c.eyebrow)}</div>
  <h1>${c.title.map((t) => `<span>${esc(t)}</span>`).join('')}</h1>
  <div class="sub">${esc(c.sub)}</div>
  ${c.pill ? `<div class="pill">${esc(c.pill)}</div>` : ''}
</div>`;

const route = (stops) => `
<style>
body{background:var(--green);}
.wrap{position:absolute;inset:80px 80px 64px;}
h2{margin-top:20px;font-family:'Noto TC';font-weight:900;font-size:80px;line-height:1.1;}
.list{margin-top:40px;display:flex;flex-direction:column;gap:14px;position:relative;}
.list::before{content:'';position:absolute;left:124px;top:40px;bottom:40px;border-left:5px dotted rgba(255,201,60,.55);}
.row{display:flex;align-items:center;gap:26px;position:relative;}
.th{width:92px;height:92px;border-radius:18px;background-size:cover;flex:none;box-shadow:0 0 0 4px #fff;}
.n{width:52px;height:52px;flex:none;border-radius:50%;background:var(--yellow);color:var(--ink);font-weight:900;font-size:24px;
  display:flex;align-items:center;justify-content:center;}
.t{font-family:'Noto TC';font-weight:900;font-size:40px;line-height:1.2;}
.l{font-family:'Montserrat','Noto TC';font-weight:700;font-size:25px;color:rgba(244,241,234,.72);margin-top:4px;}
.row .tree{margin-left:auto;color:var(--yellow);width:46px;height:46px;flex:none;}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}Brisbane CBD</div>
  <h2>今天的散步路線</h2>
  <div class="list">${stops.map((s, i) => `<div class="row">
    <div class="th" style="background-image:url('${url(s.photo)}');background-position:${s.pos}"></div>
    <div class="n">${nn(i + 1)}</div>
    <div><div class="t">${esc(s.title)}</div><div class="l">${esc(s.location)}</div></div>
    ${s.tree ? `<span class="tree">${TREE}</span>` : ''}</div>`).join('')}</div>
</div>`;

const stop = (s, i) => `
<style>
.visual{position:absolute;left:0;top:0;width:${W}px;height:1060px;background:url('${url(s.photo)}') ${s.pos}/cover no-repeat;}
.topfade{position:absolute;left:0;right:0;top:0;height:240px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0));}
.botfade{position:absolute;left:0;right:0;top:880px;height:185px;background:linear-gradient(180deg,rgba(20,20,20,0),var(--ink) 95%);}
.head{position:absolute;left:80px;right:80px;top:56px;display:flex;justify-content:space-between;align-items:center;}
.num{font-weight:900;font-size:26px;letter-spacing:2px;background:var(--yellow);color:var(--ink);padding:12px 22px;border-radius:999px;}
.num b{font-size:34px;}
.text{position:absolute;left:80px;right:80px;bottom:60px;}
.titlerow{display:flex;align-items:center;gap:28px;}
h2{font-family:'Noto TC';font-weight:900;font-size:80px;line-height:1.1;letter-spacing:2px;}
.desc{margin-top:16px;font-family:'Noto TC';font-weight:500;font-size:31px;line-height:1.56;color:#EDEAE3;}
.hint{margin-top:22px;display:inline-flex;align-items:center;gap:12px;border:3px solid var(--yellow);color:var(--yellow);
  font-family:'Montserrat','Noto TC';font-weight:700;font-size:27px;padding:10px 24px;border-radius:999px;}
.mark{position:absolute;border:8px solid var(--yellow);border-radius:50%;box-shadow:0 0 0 3px rgba(0,0,0,.25),0 6px 20px rgba(0,0,0,.4);}
.marklabel{position:absolute;background:var(--yellow);color:var(--ink);font-family:'Noto TC';font-weight:900;font-size:32px;
  padding:10px 26px;border-radius:999px;box-shadow:0 8px 22px rgba(0,0,0,.45);white-space:nowrap;}
.inset{position:absolute;right:70px;top:610px;width:330px;background:#fff;padding:14px 14px 0;border-radius:6px;transform:rotate(3deg);
  box-shadow:0 14px 34px rgba(0,0,0,.5);}
.inset .ph{width:302px;height:302px;background-repeat:no-repeat;}
.inset p{font-family:'Noto TC';font-weight:900;font-size:27px;color:var(--ink);text-align:center;padding:10px 0 12px;}
</style>
<div class="visual"></div>
<div class="topfade"></div><div class="botfade"></div>
<div class="head shadow"><div class="pin">${PIN}${esc(s.location)}</div>
  <div class="num" style="text-shadow:none">${esc(data.label)} <b>${nn(i + 1)}</b></div></div>
${s.mark ? `<div class="mark" style="left:${s.mark.x - s.mark.r}px;top:${s.mark.y - s.mark.r}px;width:${2 * s.mark.r}px;height:${2 * s.mark.r}px"></div><div class="marklabel" style="left:${s.mark.lx}px;top:${s.mark.ly}px">${esc(s.mark.label)}</div>` : ''}
${s.inset ? `<div class="inset"><div class="ph" style="background-image:url('${url(s.inset.photo)}');background-size:${s.inset.zoom}% auto;background-position:${s.inset.pos}"></div><p>${esc(s.inset.caption)}</p></div>` : ''}
<div class="text">
  <div class="titlerow"><h2 class="shadow">${esc(s.title)}</h2>${s.tag ? `<span class="tag">${esc(s.tag)}</span>` : ''}</div>
  <p class="desc">${esc(s.desc)}</p>
  ${s.hint ? `<div class="hint">✏️ ${esc(s.hint)}</div>` : ''}
</div>`;

const outro = (o) => `
<style>
body{background:var(--red);}
.wrap{position:absolute;inset:80px 80px 64px;}
h2{margin-top:22px;font-family:'Noto TC';font-weight:900;font-size:72px;line-height:1.15;}
h2 b{display:block;font-family:'Montserrat';font-size:170px;line-height:1.05;color:var(--yellow);letter-spacing:-2px;}
.pol{position:absolute;right:10px;top:330px;width:330px;background:#fff;padding:14px 14px 0;border-radius:6px;transform:rotate(5deg);
  box-shadow:0 14px 34px rgba(0,0,0,.45);}
.pol .ph{width:302px;height:330px;background:url('${url('assets/steps.jpg')}') 42% 60%/150% auto no-repeat;}
.pol p{font-family:'Noto TC';font-weight:900;font-size:26px;color:var(--ink);text-align:center;padding:10px 0 12px;}
.stats{position:absolute;left:0;right:0;top:850px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;}
.st{background:rgba(255,255,255,.12);border:3px solid rgba(255,255,255,.35);border-radius:26px;padding:28px 10px;text-align:center;}
.st b{display:block;font-family:'Montserrat';font-weight:900;font-size:86px;line-height:1;color:var(--yellow);}
.st span{display:block;margin-top:12px;font-family:'Noto TC';font-weight:900;font-size:30px;}
.note{position:absolute;left:0;right:0;top:1030px;text-align:center;font-family:'Noto TC';font-weight:700;font-size:34px;}
.note b{color:var(--yellow);}
.cta{position:absolute;left:0;right:0;bottom:0;text-align:center;background:#fff;color:var(--red);font-family:'Noto TC';font-weight:900;
  font-size:44px;padding:26px 0;border-radius:24px;}
</style>
<div class="snow"></div>
<div class="wrap">
  <div class="pin">${PIN}Brisbane CBD</div>
  <h2>${esc(o.heading[0])}<b>${esc(o.heading[1])}</b>${esc(o.heading[2])}</h2>
  <div class="pol"><div class="ph"></div><p>手錶認證 ✓</p></div>
  <div class="stats">${o.stats.map(([n, l]) => `<div class="st"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('')}</div>
  ${o.note ? `<div class="note">👈 <b>${esc(o.note)}</b></div>` : ''}
  <div class="cta">${esc(o.cta)}</div>
</div>`;

(async () => {
  // the route slide shows unless "route": false; the closing slide only when "outro" is present
  const parts = [
    ['cover', data.cover.grid ? gridCover(data.cover) : cover(data.cover)],
    ...(data.route === false ? [] : [['route', route(data.stops)]]),
    ...data.stops.map((s, i) => [`stop-${s.id}`, stop(s, i)]),
    ...(data.outro ? [['outro', outro(data.outro)]] : []),
  ];
  const slides = parts.map(([n, body], i) => [`${nn(i + 1)}-${n}`, body]);
  const outDir = path.join(HERE, 'output');
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir);
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  for (const [name, body] of slides) {
    const tmp = path.join(outDir, `.${name}.html`);
    fs.writeFileSync(tmp, `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(outDir, `${name}.png`) });
    fs.rmSync(tmp);
    console.log('✓', name);
  }
  await browser.close();
})();
