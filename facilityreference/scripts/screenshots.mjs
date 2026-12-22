// Full-page screenshots of every page at desktop and phone width, plus the tools in use.
import { mkdirSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, loadDb } from './lib.mjs';
import { startServer } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const db = loadDb();
const out = path.join(ROOT, 'deliverables', 'screenshots');
rmSync(out, { recursive: true, force: true });
for (const d of ['desktop', 'mobile', 'tools-in-use']) mkdirSync(path.join(out, d), { recursive: true });
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/\//g, '--'));
const ready = (page) => page.waitForFunction(() => !document.querySelector('script[src="/assets/app.js"]') || document.documentElement.dataset.appReady === '1');
const SIZES = { desktop: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 }, mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } };
let n = 0;
for (const [name, opts] of Object.entries(SIZES)) {
  const context = await browser.newContext(opts);
  const page = await context.newPage();
  for (const [i, p] of db.pages.entries()) {
    await page.goto(base + p.path); await ready(page);
    await page.screenshot({ path: path.join(out, name, `${String(i + 1).padStart(2, '0')}-${slug(p.path)}.png`), fullPage: true }); n++;
  }
  // tools in use
  const shot = async (file) => { await page.screenshot({ path: path.join(out, 'tools-in-use', `${name}-${file}.png`), fullPage: true }); n++; };
  await page.goto(base + '/tools/refill-finder/?q=5510282'); await ready(page); await shot('finder-dispenser-to-refills');
  await page.fill('#finder-q', '290095'); await shot('finder-refill-to-dispensers');
  await page.fill('#finder-q', '55 10 282'); await shot('finder-spaced-model-number');
  await page.fill('#finder-q', '9999999'); await shot('finder-no-match');
  await page.fill('#finder-q', '');
  for (const a of ['552528', '552530', '552548']) await page.check(`[data-shared] input[value="tork-${a}"]`);
  await page.locator('[data-shared]').scrollIntoViewIfNeeded(); await shot('shared-supplies-three-dispensers');
  await page.goto(base + '/tork/matic-hand-towel-roll-dispenser/'); await ready(page);
  const calc = page.locator('[data-calc]');
  await calc.locator('[name=refill]').selectOption('tork-290095');
  for (const [k, v] of Object.entries({ dispensers: 10, rate: 2.5, weeks: 4, onHand: 7 })) await calc.locator(`[name=${k}]`).fill(String(v));
  await calc.scrollIntoViewIfNeeded(); await shot('model-page-case-calculator');
  await page.goto(base + '/tools/case-calculator/'); await ready(page);
  const rs = page.locator('[data-restock]');
  for (const [refill, v] of [['tork-290095', { dispensers: 6, rate: 1, weeks: 4, onHand: 0 }], ['tork-110292a', { dispensers: 8, rate: 3, weeks: 4, onHand: 0 }], ['tork-401811', { dispensers: 6, rate: 0.25, weeks: 4, onHand: 2 }]]) {
    await rs.locator('[name=refill]').selectOption(refill);
    for (const [k, val] of Object.entries(v)) await rs.locator(`[name=${k}]`).fill(String(val));
    await rs.locator('button[type=submit]').click();
  }
  await shot('restock-list-three-lines');
  await context.close();
}
await browser.close(); server.close();
// The pages are flat colour and text, so an indexed palette keeps them sharp at a fraction of the size.
// Skipped quietly when Python with Pillow is not installed.
const shrink = spawnSync('python3', ['-c', `
import sys, pathlib
from PIL import Image
for f in pathlib.Path(sys.argv[1]).rglob('*.png'):
    im = Image.open(f).convert('RGB').quantize(colors=128, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    im.save(f, optimize=True)
`, out], { encoding: 'utf8' });
if (shrink.status !== 0) console.log('Screenshots left at full size (Pillow not available).');
console.log(`${n} screenshots -> deliverables/screenshots/`);
