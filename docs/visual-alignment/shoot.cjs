// Renders the prototype at the reference's CSS viewport and image scale, then writes a side-by-side
// (reference | prototype) image and a 50/50 overlay. See docs/visual-alignment.md.
//
// Setup (once, outside the app's dependencies):  npm i --no-save playwright-core pngjs
// Usage (with `npm run dev` running):
//   REF_IMAGE=path/to/reference.png node docs/visual-alignment/shoot.cjs / home [cssWidth=2493] [cssHeight=1108] [scale=0.594]
// Uses the installed Google Chrome; set CHROME_PATH if it lives elsewhere.
const { chromium } = require('playwright-core');
const { PNG } = require('pngjs');
const fs = require('fs');
const path = require('path');

const [route = '/', prefix = 'proto', W = '2493', H = '1108', S = '0.594', CROP = '2000'] = process.argv.slice(2);
const REF = process.env.REF_IMAGE;
const OUT_DIR = process.env.OUT_DIR || process.cwd();
const cssW = Number(W), cssH = Number(H), scale = Number(S), cropH = Number(CROP);

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const page = await browser.newPage({ viewport: { width: cssW, height: cssH }, deviceScaleFactor: scale });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('http://localhost:5173' + route, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const out = path.join(OUT_DIR, `${prefix}.png`);
  await page.screenshot({ path: out, fullPage: true });
  const metrics = await page.evaluate(() => ({ innerWidth, innerHeight, scrollWidth: document.documentElement.scrollWidth }));
  await browser.close();

  if (!REF) { console.log(JSON.stringify({ shot: out, metrics, errors })); return; }
  const ref = PNG.sync.read(fs.readFileSync(REF));
  const mine = PNG.sync.read(fs.readFileSync(out));
  const w = ref.width, h = Math.min(cropH, ref.height);
  const side = new PNG({ width: w * 2 + 10, height: h });
  const blend = new PNG({ width: w, height: h });
  side.data.fill(255);
  const get = (img, x, y) => {
    if (x >= img.width || y >= img.height) return [255, 255, 255];
    const i = (img.width * y + x) << 2;
    return [img.data[i], img.data[i + 1], img.data[i + 2]];
  };
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = get(ref, x, y), b = get(mine, x, y);
      const put = (img, xx, c) => { const i = (img.width * y + xx) << 2; img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255; };
      put(side, x, a);
      put(side, x + w + 10, b);
      put(blend, x, a.map((v, k) => Math.round((v + b[k]) / 2)));
    }
  fs.writeFileSync(path.join(OUT_DIR, `${prefix}_side.png`), PNG.sync.write(side));
  fs.writeFileSync(path.join(OUT_DIR, `${prefix}_blend.png`), PNG.sync.write(blend));
  console.log(JSON.stringify({ shot: `${mine.width}x${mine.height}`, metrics, errors }));
})();
