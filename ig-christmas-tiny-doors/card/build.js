// English Christmas card (5 x 7 in) made from the 16 tiny door photos.
// Writes output/front.png and output/inside.png (1500 x 2100 = 5 x 7 in at 300 dpi);
// make_pdf.py then puts them into output/christmas-card.pdf for printing.
// Usage (from ig-christmas-tiny-doors/): NODE_PATH=$(npm root -g) node card/build.js [card-department.json]
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const HERE = __dirname;
const ROOT = path.join(HERE, '..');
// optional argument: another wording file, e.g. card-department.json -> output/department/
const cardFile = process.argv[2] || 'card.json';
const card = JSON.parse(fs.readFileSync(path.join(HERE, cardFile), 'utf8'));
const OUT = path.join(HERE, 'output', cardFile === 'card.json' ? '' : cardFile.replace(/^card-|\.json$/g, ''));
const doors = JSON.parse(fs.readFileSync(path.join(ROOT, 'slides.json'), 'utf8')).doors;
const W = 1500, H = 2100;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const f = (name) => `file://${path.join(ROOT, 'fonts', name)}`;
const img = (p) => `file://${path.join(ROOT, p.replace('assets/', 'assets/framed/'))}`;

const css = `
@font-face{font-family:'Playfair';font-weight:400 900;src:url('${f('playfair-display-latin-700-normal.woff2')}') format('woff2');}
@font-face{font-family:'Playfair';font-style:italic;font-weight:400 900;src:url('${f('playfair-display-latin-500-italic.woff2')}') format('woff2');}
@font-face{font-family:'Script';font-weight:400 700;src:url('${f('dancing-script-latin-700-normal.woff2')}') format('woff2');}
@font-face{font-family:'Montserrat';font-weight:800;src:url('${f('montserrat-latin-800-normal.woff2')}') format('woff2');}
:root{--green:#0E3B2E;--red:#B3122B;--gold:#F2C55C;--cream:#FBF7EE;}
*{margin:0;padding:0;box-sizing:border-box;}
html,body{width:${W}px;height:${H}px;}
body{position:relative;overflow:hidden;-webkit-font-smoothing:antialiased;}
.snow{position:absolute;inset:0;pointer-events:none;
  background-image:radial-gradient(rgba(255,255,255,.13) 3px,transparent 3.5px),radial-gradient(rgba(255,255,255,.07) 2px,transparent 2.5px);
  background-size:120px 120px,74px 74px;background-position:0 0,37px 52px;}
.border{position:absolute;inset:44px;border:3px solid var(--gold);border-radius:28px;opacity:.75;}
`;

const front = (c) => `
<style>
body{background:var(--green);color:#fff;}
.head{position:absolute;left:0;right:0;top:118px;text-align:center;}
.eyebrow{font-family:'Montserrat';font-weight:800;font-size:34px;letter-spacing:9px;text-transform:uppercase;color:var(--gold);}
.script{margin-top:22px;font-family:'Script';font-weight:700;font-size:190px;line-height:.9;color:var(--gold);}
h1{margin-top:-6px;font-family:'Playfair';font-weight:900;font-size:172px;line-height:1;letter-spacing:2px;}
.grid{position:absolute;left:150px;right:150px;top:600px;display:grid;grid-template-columns:repeat(4,1fr);gap:24px;}
.grid div{height:270px;border-radius:18px;background-size:cover;background-position:center;box-shadow:0 0 0 6px var(--cream),0 14px 30px rgba(0,0,0,.35);}
.foot{position:absolute;left:0;right:0;bottom:170px;text-align:center;font-family:'Playfair';font-style:italic;font-weight:500;font-size:44px;color:var(--cream);}
.foot b{display:block;margin:0 auto 26px;width:120px;height:3px;background:var(--gold);}
</style>
<div class="snow"></div><div class="border"></div>
<div class="head">
  <div class="eyebrow">${esc(c.eyebrow)}</div>
  <div class="script">${esc(c.script)}</div>
  <h1>${esc(c.title)}</h1>
</div>
<div class="grid">${doors.map((d) => `<div style="background-image:url('${img(d.photo)}')"></div>`).join('')}</div>
<div class="foot"><b></b>${esc(c.footer)}</div>`;

const inside = (c) => `
<style>
body{background:var(--cream);color:#2A2A2A;}
.border{border-color:var(--red);opacity:.55;}
.wrap{position:absolute;left:170px;right:170px;top:330px;}
.star{text-align:center;color:var(--red);font-size:64px;line-height:1;}
h2{margin-top:36px;text-align:center;font-family:'Script';font-weight:700;font-size:150px;line-height:1;color:var(--red);}
.rule{margin:54px auto 60px;width:140px;height:3px;background:var(--green);opacity:.6;}
p{font-family:'Playfair';font-style:italic;font-weight:500;font-size:50px;line-height:1.5;text-align:center;color:#2E2E2E;}
p+p{margin-top:36px;}
.sign{margin-top:70px;padding-right:40px;text-align:right;}
.sign .so{font-family:'Playfair';font-style:italic;font-weight:500;font-size:48px;}
.sign .nm{margin-top:6px;font-family:'Script';font-weight:700;font-size:120px;line-height:1;color:var(--green);}
.holly{position:absolute;left:0;right:0;bottom:120px;text-align:center;font-family:'Montserrat';font-weight:800;font-size:26px;letter-spacing:8px;color:var(--green);opacity:.55;}
</style>
<div class="border"></div>
<div class="wrap">
  <div class="star">✦</div>
  <h2>${esc(c.greeting)}</h2>
  <div class="rule"></div>
  ${c.paragraphs.map((t) => `<p>${esc(t).replace(/\n/g, '<br>')}</p>`).join('')}
  <div class="sign"><div class="so">${esc(c.signoff)}</div><div class="nm">${esc(c.name)}</div></div>
</div>
<div class="holly">BRISBANE · 2026</div>`;

// local fonts and photos only load from a file:// page, so render through a temp file
const load = async (page, html) => {
  const tmp = path.join(OUT, '.page.html');
  fs.writeFileSync(tmp, html);
  await page.goto('file://' + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForLoadState('networkidle');
  fs.rmSync(tmp);
};

(async () => {
  const out = OUT;
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pages = [['front', front(card.front)], ['inside', inside(card.inside)]];
  for (const [name, body] of pages) {
    await load(page, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log(`${name}.png`);
  }
  await browser.close();
})();
