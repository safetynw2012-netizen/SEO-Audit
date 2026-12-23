// Real-browser checks: every page at desktop and phone size, then the tool flows.
// Writes deliverables/browser-check.json and exits 1 on any failure.
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT, loadDb } from './lib.mjs';
import { startServer } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const db = loadDb();
const server = await startServer(0);
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();
const results = []; const failures = [];
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); if (!ok) failures.push(`${name}${detail ? ': ' + detail : ''}`); };

const VIEWPORTS = { desktop: { width: 1280, height: 800 }, mobile: { width: 390, height: 844, isMobile: true, hasTouch: true } };
async function open(vp, js = true) {
  const { isMobile, hasTouch, ...viewport } = VIEWPORTS[vp];
  const context = await browser.newContext({ viewport, isMobile: !!isMobile, hasTouch: !!hasTouch, javaScriptEnabled: js });
  const page = await context.newPage();
  const problems = [];
  page.on('console', (m) => { if (m.type() === 'error') problems.push('console: ' + m.text()); });
  page.on('pageerror', (e) => problems.push('script error: ' + e.message));
  page.on('requestfailed', (r) => problems.push('request failed: ' + r.url()));
  page.on('request', (r) => { if (!r.url().startsWith(base) && !r.url().startsWith('data:')) problems.push('off-site request: ' + r.url()); });
  page.on('response', (r) => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
  return { context, page, problems };
}

// ---- 1. every page, both sizes
for (const vp of Object.keys(VIEWPORTS)) {
  const { context, page, problems } = await open(vp);
  for (const p of db.pages) {
    problems.length = 0;
    const res = await page.goto(base + p.path, { waitUntil: 'load' });
    if (await page.$('script[src="/assets/app.js"]')) await page.waitForFunction(() => document.documentElement.dataset.appReady === '1', null, { timeout: 5000 }).catch(() => problems.push('app.js did not finish'));
    const m = await page.evaluate(() => {
      const de = document.documentElement;
      const h1 = document.querySelector('h1');
      const small = [...document.querySelectorAll('button, input:not([type=checkbox]), select, .site-header nav a')].filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height < 40; }).map((el) => `${el.tagName.toLowerCase()} ${Math.round(el.getBoundingClientRect().height)}px`);
      const wide = [...document.querySelectorAll('main *')].filter((el) => !el.closest('.table-scroll') && el.getBoundingClientRect().right > de.clientWidth + 1).map((el) => el.tagName.toLowerCase() + '.' + el.className).slice(0, 3);
      const tiny = [...document.querySelectorAll('main p, main li, main td, main dd')].filter((el) => parseFloat(getComputedStyle(el).fontSize) < 12).length;
      return { overflow: de.scrollWidth - de.clientWidth, h1: h1 ? h1.getBoundingClientRect().width > 0 : false, small, wide, tiny, title: document.title };
    });
    const label = `${vp} ${p.path}`;
    check(`${label} loads`, res.status() === 200 && m.title === p.title, `status ${res.status()}`);
    check(`${label} has no console, script or network errors`, problems.length === 0, problems.join(' | '));
    check(`${label} has no sideways scrolling`, m.overflow <= 0 && m.wide.length === 0, `${m.overflow}px ${m.wide.join(' ')}`);
    check(`${label} shows its heading`, m.h1);
    check(`${label} text is readable size`, m.tiny === 0, `${m.tiny} elements under 12px`);
    if (vp === 'mobile') check(`${label} controls are finger sized`, m.small.length === 0, m.small.slice(0, 4).join(', '));
  }
  await context.close();
}

// ---- 2. tool flows, both sizes
for (const vp of Object.keys(VIEWPORTS)) {
  const { context, page, problems } = await open(vp);
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  const T = (n) => `${vp} flow: ${n}`;
  const ready = () => page.waitForFunction(() => document.documentElement.dataset.appReady === '1');
  const refillsShown = (article) => page.$$eval(`.result[data-article="${article}"] li[data-refill]`, (els) => els.map((e) => e.dataset.refill).sort());
  const expectRefills = (article) => db.compat.filter((c) => c.dispenser === `tork-${article.toLowerCase()}`).map((c) => db.refills.find((r) => r.id === c.refill).article).sort();
  const expectDisp = (article) => db.compat.filter((c) => c.refill === `tork-${article.toLowerCase()}`).map((c) => db.dispensers.find((d) => d.id === c.dispenser).article).sort();

  await page.goto(base + '/tools/refill-finder/'); await ready();
  await page.fill('#finder-q', '5510282');
  check(T('dispenser number shows its refills'), JSON.stringify(await refillsShown('5510282')) === JSON.stringify(expectRefills('5510282')), (await refillsShown('5510282')).join(','));
  await page.fill('#finder-q', '55 10 282');
  check(T('spaced model number resolves to the same dispenser'), JSON.stringify(await refillsShown('5510282')) === JSON.stringify(expectRefills('5510282')));
  await page.fill('#finder-q', 'Tork 559028');
  check(T('number without its suffix letter resolves'), (await page.$$('.result[data-article="559028A"]')).length === 1);
  await page.fill('#finder-q', '290095');
  const disp = await page.$$eval('.result[data-article="290095"] li[data-dispenser]', (els) => els.map((e) => e.dataset.dispenser).sort());
  check(T('refill number shows its dispensers'), JSON.stringify(disp) === JSON.stringify(expectDisp('290095')), disp.join(','));
  await page.fill('#finder-q', 'peakserve mini');
  check(T('name search finds the PeakServe Mini'), (await page.$$('.result[data-article="552538"]')).length === 1);
  await page.fill('#finder-q', '9999999');
  check(T('unknown number says so instead of guessing'), (await page.$$('.result')).length === 0 && (await page.textContent('.result-none')).includes('Nothing on this site matches'));
  await page.fill('#finder-q', '<img src=x onerror=alert(1)>');
  check(T('typed markup is shown as text'), (await page.$$('[data-finder-results] img')).length === 0);
  await page.fill('#finder-q', '110292A'); await page.press('#finder-q', 'Enter');
  check(T('search is kept in the address'), page.url().endsWith('?q=110292A'));
  await page.goto(base + '/tools/refill-finder/?q=581508'); await ready();
  check(T('a linked search opens with results'), JSON.stringify(await refillsShown('581508')) === JSON.stringify(expectRefills('581508')));
  await page.click('.result[data-article="581508"] h3 a');
  check(T('result links to the dispenser page'), new URL(page.url()).pathname === '/tork/soap-and-sanitizer-dispenser-s4/');

  // shared supplies
  await page.goto(base + '/tools/refill-finder/'); await ready();
  const tick = (a) => page.check(`[data-shared] input[value="tork-${a}"]`);
  await tick('552528'); await tick('552530');
  const all = await page.$$eval('[data-shared-all] li', (els) => els.map((e) => e.dataset.refill).sort());
  check(T('two PeakServe dispensers share both refills'), JSON.stringify(all) === '["105065","105066"]', all.join(','));
  await tick('581508');
  check(T('towel plus soap dispenser share nothing, and it says so'), (await page.$$('[data-shared-all-none]')).length === 1 && (await page.$$('[data-shared-some] li')).length > 0);

  // home search hands over to the finder
  await page.goto(base + '/'); await ready();
  await page.fill('#q', '473628'); await page.press('#q', 'Enter'); await page.waitForURL('**/tools/refill-finder/?q=473628'); await ready();
  check(T('home page search opens the finder with results'), (await refillsShown('473628')).length === expectRefills('473628').length);

  // case calculator on a model page
  await page.goto(base + '/tork/matic-hand-towel-roll-dispenser/'); await ready();
  const calc = page.locator('[data-calc]');
  const setCalc = async (v) => { for (const [k, val] of Object.entries(v)) await calc.locator(`[name=${k}]`).fill(String(val)); };
  await calc.locator('[name=refill]').selectOption('tork-290095');
  await setCalc({ dispensers: 4, rate: 1, weeks: 4, onHand: 0 });
  check(T('4 dispensers x 1 roll x 4 weeks at 6 per case = 3 cases'), (await calc.locator('[data-calc-out]').getAttribute('data-cases')) === '3', await calc.locator('[data-calc-out]').innerText());
  await setCalc({ dispensers: 10, rate: 2.5, weeks: 4, onHand: 7 });
  check(T('10 x 2.5 x 4 minus 7 on hand at 6 per case = 16 cases'), (await calc.locator('[data-calc-out]').getAttribute('data-cases')) === '16');
  await setCalc({ onHand: 500 });
  check(T('enough stock on hand gives zero cases'), (await calc.locator('[data-calc-out]').innerText()).startsWith('No order needed'));
  await setCalc({ dispensers: '' });
  check(T('an empty box asks for a number instead of showing a result'), (await calc.locator('[data-calc-out]').getAttribute('data-cases')) === '');

  // restock list builder
  await page.goto(base + '/tools/case-calculator/'); await ready();
  const rs = page.locator('[data-restock]');
  const add = async (refill, v) => { await rs.locator('[name=refill]').selectOption(refill); for (const [k, val] of Object.entries(v)) await rs.locator(`[name=${k}]`).fill(String(val)); await rs.locator('button[type=submit]').click(); };
  await add('tork-290095', { dispensers: 6, rate: 1, weeks: 4, onHand: 0 });
  await add('tork-110292a', { dispensers: 8, rate: 3, weeks: 4, onHand: 0 });
  await add('tork-401811', { dispensers: 6, rate: 0.25, weeks: 4, onHand: 2 });
  check(T('restock list totals 4 + 3 + 1 = 8 cases'), (await rs.locator('[data-total-cases]').innerText()) === '8' && (await rs.locator('tr[data-line]').count()) === 3, await rs.locator('[data-total-cases]').innerText());
  await add('tork-290095', { dispensers: 12, rate: 1, weeks: 4, onHand: 0 });
  check(T('re-adding a refill replaces its line'), (await rs.locator('tr[data-line]').count()) === 3 && (await rs.locator('[data-total-cases]').innerText()) === '12');
  await rs.locator('[data-restock-copy]').click();
  await page.waitForFunction(() => document.querySelector('[data-restock]').dataset.lastCopy);
  const copied = await rs.getAttribute('data-last-copy');
  check(T('copied list has article numbers and case counts'), /8 cases - Tork 290095/.test(copied) && /3 cases - Tork 110292A/.test(copied), copied);
  await rs.locator('tr[data-line="110292A"] [data-remove]').click();
  check(T('removing a line updates the total'), (await rs.locator('[data-total-cases]').innerText()) === '9');
  await rs.locator('[data-restock-clear]').click();
  check(T('clear empties the list'), (await rs.locator('tr[data-line]').count()) === 0 && (await rs.locator('[data-restock-copy]').isDisabled()));

  // navigation
  await page.goto(base + '/');
  await page.click('.site-header nav a[href="/tork/"]');
  check(T('main navigation works'), new URL(page.url()).pathname === '/tork/');
  await page.click('main a[href="/tork/automatic-soap-and-sanitizer-dispenser-s4/"]');
  await page.click('main a[href="#src-1"]');
  check(T('footnote jumps to its source'), page.url().endsWith('#src-1') && (await page.locator('#src-1').isVisible()));
  check(T('no affiliate link on screen'), (await page.$$('a[href*="amazon."], a[href*="amzn.to"]')).length === 0 && (await page.$$('[data-affiliate="pending"]')).length > 0);
  check(T('flows ran without errors'), problems.length === 0, problems.join(' | '));
  await context.close();
}

// ---- 3. with JavaScript switched off the answers are still on the page
{
  const { context, page } = await open('mobile', false);
  await page.goto(base + '/tools/refill-finder/');
  check('no-JS: finder page still lists every dispenser with its refills', (await page.locator('main table.data tbody tr').count()) >= db.dispensers.length);
  await page.goto(base + '/tork/matic-hand-towel-roll-dispenser/');
  check('no-JS: model page shows refills and the formula', (await page.locator('.answer table tbody tr').count()) === db.compat.filter((c) => c.dispenser === 'tork-5510282').length && (await page.locator('[data-calc-out]').innerText()).includes('rounded up'));
  await page.goto(base + '/'); await page.fill('#q', '5510282'); await page.press('#q', 'Enter'); await page.waitForURL('**/tools/refill-finder/?q=5510282');
  check('no-JS: home search still reaches the finder page', true);
  await context.close();
}

await browser.close(); server.close();
mkdirSync(path.join(ROOT, 'deliverables'), { recursive: true });
writeFileSync(path.join(ROOT, 'deliverables', 'browser-check.json'), JSON.stringify({ ran: new Date().toISOString(), browser: 'Chromium (Playwright)', viewports: VIEWPORTS, checks: results.length, passed: results.filter((r) => r.ok).length, failed: failures.length, results }, null, 1));
console.log(`${results.length} browser checks: ${results.length - failures.length} passed, ${failures.length} failed`);
for (const f of failures) console.log('  FAIL ' + f);
process.exit(failures.length ? 1 : 0);
