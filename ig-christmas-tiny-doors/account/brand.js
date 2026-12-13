// Renders the account kit for @brisbane.littlefinds: avatar, highlight covers, profile preview.
// Usage (from ig-christmas-tiny-doors/): NODE_PATH=$(npm root -g) node account/brand.js
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(__dirname, 'output');
const fileUrl = (p) => 'file://' + path.join(ROOT, p);

const fontFaces = [
  ['Montserrat', 'montserrat-latin', [700, 800, 900]],
  ['Noto TC', 'noto-sans-tc-chinese-traditional', [500, 700, 900]],
  ['Noto TC', 'noto-sans-tc-latin', [500, 700, 900]],
].flatMap(([fam, file, ws]) => ws.map((w) =>
  `@font-face{font-family:'${fam}';font-weight:${w};src:url('${fileUrl(`fonts/${file}-${w}-normal.woff2`)}') format('woff2');}`)).join('\n');

const C = { yellow: '#FFC93C', red: '#C8102E', green: '#0E3B2E', cream: '#F4F1EA', ink: '#141414' };

const ACCOUNT = {
  username: 'brisbane.littlefinds',
  name: '布里斯本小發現｜Brisbane Little Finds',
  bio: ['📍 Brisbane, QLD', '👟 用雙腳收集布里斯本的小驚喜', '🎉 活動｜散步路線｜免費景點｜在地美食', '🎄 聖誕小門 16/16 全收集 ↓'],
  highlights: ['tiny-doors', 'events', 'walks', 'free', 'food'],
  posts: ['output/01-cover.png'],
};
// Option B: reuse the existing account @pmcareerlife ("a PM's life in Brisbane")
const PM_ACCOUNT = {
  username: 'pmcareerlife',
  name: 'PM可live｜一個 PM 的布里斯本生活',
  bio: ['📍 Brisbane, QLD', '💼 PM 的職涯 × 生活紀錄', '🗺️ 用 PM 的方式規劃週末：活動｜散步路線｜美食', '🎄 聖誕小門 16/16 全收集 ↓'],
  highlights: ['career', 'tiny-doors', 'events', 'walks', 'food'],
  posts: ['post2-christmas-walk/output/01-cover.png', 'output/01-cover.png'], // newest first, like the IG grid
};

// Santa hat (same drawing as the carousel), as an SVG group placed by transform
const hat = (t) => `<g transform="${t}">
  <path d="M8 44 C12 24 26 8 46 6 C53 6 57 11 54 17 C48 15 42 21 44 44 Z" fill="#D7192F"/>
  <path d="M30 12 C26 20 22 30 20 44 L14 44 C17 30 22 20 30 12 Z" fill="#A50F22" opacity=".55"/>
  <rect x="2" y="39" width="52" height="15" rx="7.5" fill="#fff"/>
  <circle cx="55" cy="15" r="7.5" fill="#fff"/></g>`;

const arch = (cx, halfW, topY, bottomY) =>
  `M${cx - halfW} ${bottomY} V${topY + halfW} A${halfW} ${halfW} 0 0 1 ${cx + halfW} ${topY + halfW} V${bottomY} Z`;

// shoe print pointing "up" (-y), rotated to walking direction
const print = (x, y, deg, fill, k = 1) => `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${k})" fill="${fill}">
  <ellipse cx="0" cy="-12" rx="15" ry="24"/><ellipse cx="0" cy="24" rx="11" ry="12"/></g>`;

// ---------- avatar: red tiny door with footprints walking up to it ----------
const avatar = (xmas) => {
  const steps = [[352, 948, 0], [420, 862, 1], [500, 790, 0]]
    .map(([x, y, side]) => print(x + (side ? 20 : -20), y + (side ? 20 : -20), 42, C.cream, 1.25)).join('');
  return `<svg viewBox="0 0 1080 1080" width="1080" height="1080">
  <defs><radialGradient id="g" cx="50%" cy="42%" r="70%"><stop offset="0" stop-color="#17533F"/><stop offset="1" stop-color="${C.green}"/></radialGradient></defs>
  <rect width="1080" height="1080" fill="url(#g)"/>
  <g transform="translate(0 -60)">
  <path d="${arch(540, 175, 300, 770)}" fill="${C.yellow}"/>
  <path d="${arch(540, 140, 335, 770)}" fill="${C.red}"/>
  <path d="M470 560 V740 M540 540 V740 M610 560 V740" stroke="#9E0B22" stroke-width="10" stroke-linecap="round"/>
  <circle cx="540" cy="455" r="50" fill="${C.yellow}"/>
  <path d="M540 405 V505 M490 455 H590" stroke="${C.red}" stroke-width="10"/>
  <circle cx="628" cy="640" r="17" fill="${C.yellow}"/>
  <rect x="345" y="770" width="390" height="32" rx="16" fill="${C.cream}"/></g>
  ${steps}
  ${xmas ? hat('translate(455 115) rotate(-14) scale(3.6)') : ''}
</svg>`;
};

// ---------- highlight cover icons (yellow line icons on green) ----------
const S = `fill="none" stroke="${C.yellow}" stroke-width="38" stroke-linecap="round" stroke-linejoin="round"`;
const icons = {
  'tiny-doors': `<path d="${arch(540, 150, 330, 790)}" ${S}/><circle cx="615" cy="590" r="22" fill="${C.yellow}"/>
    <path d="M360 790 H720" ${S}/>${hat('translate(450 215) rotate(-14) scale(3)')}`,
  'events': `<rect x="320" y="350" width="440" height="420" rx="48" ${S}/><path d="M320 470 H760 M430 300 V390 M650 300 V390" ${S}/>
    <path d="M540 535 l30 60 66 9 -48 46 12 66 -60 -32 -60 32 12 -66 -48 -46 66 -9 z" fill="${C.yellow}" stroke="${C.yellow}" stroke-width="10" stroke-linejoin="round"/>`,
  'walks': `<path d="M320 800 C420 800 400 690 500 690 S600 650 620 640" ${S} stroke-dasharray="1 66"/>
    <path d="M700 470 c0-75-55-125-120-125 s-120 50-120 125 c0 90 120 200 120 200 s120-110 120-200z" transform="translate(60 -40)" ${S}/>
    <circle cx="640" cy="425" r="34" fill="${C.yellow}"/>`,
  'free': `<path d="M310 400 H770 V490 a50 50 0 0 0 0 100 V680 H310 V590 a50 50 0 0 0 0 -100 Z" ${S}/>
    <text x="540" y="566" text-anchor="middle" font-family="Montserrat" font-weight="900" font-size="94" fill="${C.yellow}" letter-spacing="2">FREE</text>`,
  'career': `<rect x="300" y="430" width="480" height="330" rx="48" ${S}/><path d="M450 430 V395 a35 35 0 0 1 35 -35 H595 a35 35 0 0 1 35 35 V430 M300 570 H780" ${S}/>
    <rect x="510" y="540" width="60" height="60" rx="12" fill="${C.yellow}"/>`,
  'food': `<path d="M350 470 H680 V600 a140 140 0 0 1 -140 140 H490 a140 140 0 0 1 -140 -140 Z" ${S}/>
    <path d="M680 510 h30 a60 60 0 0 1 0 120 h-40" ${S}/><path d="M320 800 H720" ${S}/>
    <path d="M450 300 c-30 40 30 60 0 100 M530 290 c-30 40 30 60 0 100 M610 300 c-30 40 30 60 0 100" fill="none" stroke="${C.cream}" stroke-width="24" stroke-linecap="round"/>`,
};
const LABELS = { 'career': 'PM 職涯', 'tiny-doors': '聖誕小門', 'events': '季節活動', 'walks': '散步路線', 'free': '免費景點', 'food': '在地美食' };
const cover = (k) => `<svg viewBox="0 0 1080 1080" width="1080" height="1080"><rect width="1080" height="1080" fill="${C.green}"/>${icons[k]}</svg>`;

// ---------- profile preview (phone-width mock, not a real app screenshot) ----------
const preview = (A) => `
<style>
body{background:#fff;color:${C.ink};font-family:'Noto TC',sans-serif;}
.top{display:flex;align-items:center;gap:60px;padding:56px 48px 0;}
.av{width:250px;height:250px;border-radius:50%;overflow:hidden;flex:none;box-shadow:0 0 0 6px #fff,0 0 0 10px #E1306C;}
.av img{width:100%;height:100%;}
.user{font-family:'Montserrat';font-weight:800;font-size:46px;}
.tag{margin-top:14px;font-size:28px;color:#666;font-weight:500;}
.name{padding:34px 48px 0;font-weight:900;font-size:36px;}
.bio{padding:8px 48px 0;font-size:33px;line-height:1.55;font-weight:500;}
.hl{display:flex;gap:34px;padding:44px 48px 0;}
.hl div{width:170px;text-align:center;font-size:26px;font-weight:700;}
.hl img{width:150px;height:150px;border-radius:50%;box-shadow:0 0 0 5px #fff,0 0 0 8px #ddd;margin-bottom:14px;}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin-top:48px;}
.grid div{aspect-ratio:3/4;background:#f0f0f0 center/cover;display:flex;align-items:center;justify-content:center;font-size:30px;color:#999;font-weight:700;}
</style>
<div class="top"><div class="av"><img src="avatar-xmas.png"></div>
  <div><div class="user">${A.username}</div><div class="tag">個人檔案預覽（示意）</div></div></div>
<div class="name">${A.name}</div>
<div class="bio">${A.bio.join('<br>')}</div>
<div class="hl">${A.highlights.map((k) => `<div><img src="highlight-${k}.png">${LABELS[k]}</div>`).join('')}</div>
<div class="grid">${[0, 1, 2].map((i) => A.posts[i] ? `<div style="background-image:url('${fileUrl(A.posts[i])}')"></div>` : '<div>下一篇</div>').join('')}</div>`;

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT);
  const browser = await chromium.launch();
  const shoot = async (name, body, w, h) => {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const tmp = path.join(OUT, `.${name}.html`);
    fs.writeFileSync(tmp, `<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><style>${fontFaces}
      *{margin:0;padding:0;box-sizing:border-box;}html,body{width:${w}px;height:${h}px;overflow:hidden;}svg{display:block;}</style></head><body>${body}</body></html>`);
    await page.goto('file://' + tmp);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: path.join(OUT, `${name}.png`) });
    fs.rmSync(tmp);
    await page.close();
    console.log('✓', name);
  };
  await shoot('avatar', avatar(false), 1080, 1080);
  await shoot('avatar-xmas', avatar(true), 1080, 1080);
  for (const k of Object.keys(LABELS)) await shoot(`highlight-${k}`, cover(k), 1080, 1080);
  await shoot('profile-preview', preview(ACCOUNT), 1080, 1500);
  await shoot('profile-preview-pmcareerlife', preview(PM_ACCOUNT), 1080, 1500);
  await browser.close();
})();
