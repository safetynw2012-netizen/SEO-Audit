// Builds data/*.json from the raw evidence collections in research-raw/ plus
// the curation below. Curation rules:
//  - a value is entered only when the collection attributes it to a Tork US page
//    and the collectors did not flag it as conflicting or unclear;
//  - compatibility rows are taken only from explicit article-number listings;
//  - anything flagged is left out and listed in deliverables/outstanding-issues.md.
// Re-running overwrites data/*.json (except amazon.json and pages edits made by hand
// should be made here, not in the generated files).
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT } from './lib.mjs';

const ACCESSED = '2026-12-22';
const raw = {};
for (const f of ['h1', 'towels', 'toilet', 'soap_centerfeed']) raw[f] = JSON.parse(readFileSync(path.join(ROOT, 'research-raw', `${f}.json`), 'utf8'));
const rawD = new Map(); const rawR = new Map();
for (const set of Object.values(raw)) {
  for (const d of set.dispensers) if (!rawD.has(d.article)) rawD.set(d.article, d);
  for (const r of set.refills) if (!rawR.has(r.article) || (!rawR.get(r.article).url && r.url)) rawR.set(r.article, r);
}
const US = /^https:\/\/www\.torkglobal\.com\/us\/en\//i;
const canon = (u) => u.replace(/^https:\/\/www\.torkglobal\.com\/US\/en\//, 'https://www.torkglobal.com/us/en/');

// ---------------------------------------------------------------- evidence ledger
const ledger = []; const ledgerKey = new Map();
function ev(url, pageTitle, claim, extra = {}) {
  url = canon(url);
  if (!US.test(url)) throw new Error(`not a Tork US page: ${url}`);
  const key = `${url}|${claim}`;
  if (!ledgerKey.has(key)) {
    const id = `E${String(ledger.length + 1).padStart(3, '0')}`;
    ledger.push({ id, brand: 'Tork', publisher: 'Tork (Essity)', url, page_title: pageTitle, claim, accessed: ACCESSED, method: 'search-relay', review: 'pending-direct-check', ...extra });
    ledgerKey.set(key, id);
  }
  return ledgerKey.get(key);
}
const fact = (v, url, title, claim) => ({ v, ev: [ev(url, title, claim)] });

// ---------------------------------------------------------------- curation: dispensers
const D = {
  // --- Tork Matic (manual) ---
  '5510282': { cat: 'hand-towel-roll', name: 'Tork Matic Paper Hand Towel Roll Dispenser Black H1', color: 'Black', sys: 'H1', dims: '14.65 in high, 13.20 in wide, 8.10 in deep', indicator: ['Refill indicator and viewing window'], aliases: ['55 10 282', '551028'] },
  '5510202': { cat: 'hand-towel-roll', name: 'Tork Matic Paper Hand Towel Roll Dispenser White H1', color: 'White', sys: 'H1', dims: '14.65 in high, 13.20 in wide, 8.10 in deep', indicator: ['Refill indicator and viewing window'], aliases: ['55 10 202'] },
  // --- Tork Matic Automatic ---
  '5511284': { cat: 'hand-towel-roll', name: 'Tork Matic Automatic Hand Towel Roll Dispenser Black H1', color: 'Black', sys: 'H1', power: 'Battery powered, sensor operated',
    battery: { type: 'Duracell MN1300DBK 1.5V alkaline (the battery Tork names in its battery-life figure)', life: 'Up to 6 years, or more than 220,000 towels, per battery set' }, aliases: ['55 11 284'] },
  '5511204': { cat: 'hand-towel-roll', name: 'Tork Matic Automatic Hand Towel Roll Dispenser White H1', color: 'White', sys: 'H1', power: 'Battery powered, sensor operated', indicator: ['Refill indicator and viewing window'],
    battery: { type: 'Duracell MN1300DBK 1.5V alkaline (the battery Tork names in its battery-life figure)', life: 'Up to 6 years per battery set, measured by Tork with refill 290095 at 18 rolls a year' }, aliases: ['55 11 204'] },
  // --- PeakServe ---
  '552528': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Continuous Paper Hand Towel Dispenser Black H5', color: 'Black', sys: 'H5', capacity: 'Over 2,100 towels', dims: '28.74 in high, 14.57 in wide, 3.98 in deep' },
  '552520': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Continuous Paper Hand Towel Dispenser White H5', color: 'White', sys: 'H5', capacity: 'Over 2,100 towels' },
  '552538': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Mini Continuous Paper Hand Towel Dispenser Black H5', color: 'Black', sys: 'H5', capacity: '1,230 towels', dims: '19.30 in high, 14.44 in wide, 3.97 in deep' },
  '552530': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Mini Continuous Paper Hand Towel Dispenser White H5', color: 'White', sys: 'H5', capacity: '1,230 towels' },
  '552548': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Automatic Continuous Paper Hand Towel Dispenser Black H5', color: 'Black', sys: 'H5', power: 'Battery powered',
    battery: { life: 'At least 500,000 towels per battery set, measured by Tork with refill 105065' } },
  '552540': { cat: 'hand-towel-continuous', name: 'Tork PeakServe Automatic Continuous Paper Hand Towel Dispenser White H5', color: 'White', sys: 'H5', power: 'Battery powered',
    battery: { life: 'At least 500,000 towels per battery set, measured by Tork with refill 105065' } },
  // --- Xpress wall mounted ---
  '553028': { cat: 'hand-towel-folded', name: 'Tork Xpress Multifold Hand Towel Dispenser', sys: 'H2', key: 'Lockable (Tork\'s page does not state the key type)' },
  '553020': { cat: 'hand-towel-folded', name: 'Tork Xpress Multifold Hand Towel Dispenser', sys: 'H2' },
  // --- Xpress countertop ---
  '302028': { cat: 'hand-towel-folded', name: 'Tork Xpress Countertop Multifold Hand Towel Dispenser Black H2', color: 'Black', sys: 'H23 - Standard Multifold Towel (the page title says H2)', dims: '7.92 in high, 12.68 in wide, 4.56 in deep', mounting: 'Countertop' },
  '302030': { cat: 'hand-towel-folded', name: 'Tork Xpress Countertop Multifold Hand Towel Dispenser H2', sys: 'H23 - Standard Multifold Towel (the page title says H2)', mounting: 'Countertop' },
  '302020': { cat: 'hand-towel-folded', name: 'Tork Xpress Countertop Multifold Hand Towel Dispenser White H2', color: 'White', sys: 'H23 - Standard Multifold Towel (the page title says H2)', dims: '7.92 in high, 12.68 in wide, 4.56 in deep', mounting: 'Countertop', indicator: ['Refill indicator and viewing window'] },
  // --- Soap and sanitizer ---
  '581508': { cat: 'soap-sanitizer', name: 'Tork Soap and Sanitizer Dispenser Black S4', color: 'Black', sys: 'S4', power: 'Manual', capacity: 'One refill serves up to 1,650 visitors', key: 'Lockable (Tork\'s page does not state the key type)', indicator: ['Transparent window to check refill type and level'],
    replaces: [['570028A', 'https://www.torkglobal.com/us/en/products/soaps-sanitizers/dispensers', 'Soaps & Sanitizers Dispensers'], ['571508', 'https://www.torkglobal.com/us/en/products/soaps-sanitizers/dispensers', 'Soaps & Sanitizers Dispensers']] },
  '581500': { cat: 'soap-sanitizer', name: 'Tork Soap and Sanitizer Dispenser White S4', color: 'White', sys: 'S4', power: 'Manual', replaces: [['570020A'], ['571501']] },
  '571608': { cat: 'soap-sanitizer', name: 'Tork Automatic Soap and Sanitizer Dispenser Black S4', color: 'Black', sys: 'S4', power: 'Sensor operated', dims: '10.90 in high, 4.41 in wide, 5.04 in deep', indicator: ['LED refill indicator that shows when maintenance is needed'], aliases: ['Tork Intuition Sensor Skincare Dispenser Black S4'] },
  '571600': { cat: 'soap-sanitizer', name: 'Tork Automatic Soap and Sanitizer Dispenser White S4', color: 'White', sys: 'S4', dims: '10.90 in high, 4.41 in wide, 5.04 in deep' },
  // --- Centerfeed ---
  '559028A': { cat: 'centerfeed', name: 'Tork Industrial Centerfeed Towel Dispenser Black M2', color: 'Black', sys: 'M2', dims: '14.39 in high, 9.42 in wide, 8.95 in long', key: 'Lockable (Tork\'s page does not state the key type)', aliases: ['559028'] },
  '559020A': { cat: 'centerfeed', name: 'Tork Centerfeed Towel Dispenser White M2', color: 'White', sys: 'M2', mounting: 'Wall mounted', aliases: ['559020'] },
  // --- Toilet paper ---
  '473628': { cat: 'toilet-paper', name: 'Tork OptiServe 4-Roll Coreless Toilet Paper Dispenser Black T7/T5', color: 'Black', sys: 'T7/T5', capacity: 'Holds 4 compact rolls; Tork says that serves up to 312 guests', dims: '12.71 in high, 12.60 in wide, 6.85 in long', key: 'Lockable (Tork\'s page does not state the key type)' },
  '473620': { cat: 'toilet-paper', name: 'Tork OptiServe 4-Roll Coreless Toilet Paper Dispenser White T7/T5', color: 'White', sys: 'T7/T5' },
  '555628': { cat: 'toilet-paper', name: 'Tork Twin Toilet Paper Dispenser Black T26', color: 'Black', sys: 'T26', capacity: 'Holds 60% more tissue than conventional bath tissue dispensers', dims: '14.20 in high, 6.30 in wide, 6.46 in deep', key: 'Lockable (Tork\'s page does not state the key type)', replaces: [['555628A']] },
  '555028A': { cat: 'toilet-paper', name: 'Tork Mini Jumbo Toilet Paper Roll Dispenser Black T2', color: 'Black', sys: 'T2 - Mini Jumbo', dims: '10.79 in high, 13.58 in long, 5.20 in wide', aliases: ['555028'] },
  '555020A': { cat: 'toilet-paper', name: 'Tork Mini Jumbo Toilet Paper Roll Dispenser White T2', color: 'White', sys: 'T2 - Mini Jumbo', dims: '10.80 in high, 13.60 in wide, 5.20 in deep', capacity: 'Holds one mini jumbo roll, with a stub-roll holder so the old roll can be used up', key: 'Has a lock (Tork\'s page does not state the key type)', indicator: ['See-through window shows when a refill is needed'], aliases: ['555020'] },
  '555620': { cat: 'toilet-paper', name: 'Tork Twin Toilet Paper Roll Dispenser White T26', color: 'White', sys: 'T26', capacity: 'Holds 60% more tissue than conventional bath tissue dispensers' },
};

// ---------------------------------------------------------------- curation: refills
// [article, category, name, units_per_case, unit_label, ply, per_unit[]]
const R = [
  ['290088', 'hand-towel-roll', 'Tork Universal Matic Hand Towel Roll, 1-Ply', 6, 'rolls', '1-ply', ['700 ft per roll', '884 towels per roll in the Tork Matic dispenser', '1,050 towels per roll at the Intuition 8-inch setting']],
  ['290089', 'hand-towel-roll', 'Tork Universal Matic Hand Towel Roll, 1-Ply', 6, 'rolls', '1-ply', ['700 ft per roll', '884 towels per roll in the Tork Matic dispenser', '1,050 towels per roll at the Intuition 8-inch setting']],
  ['290094', 'hand-towel-roll', 'Tork Premium Extra Soft Matic Hand Towel Roll', 6, 'rolls', '2-ply', []],
  ['290095', 'hand-towel-roll', 'Tork Advanced Soft Matic Hand Towel Roll, 1-Ply', 6, 'rolls', '1-ply', ['900 ft per roll', '1,136 towels per roll in the Tork Matic dispenser', '1,350 towels per roll at the Intuition 8-inch setting']],
  ['290096', 'hand-towel-roll', 'Tork Premium Soft Matic Hand Towel Roll, 2-Ply', 6, 'rolls', '2-ply', ['575 ft per roll', '726 towels per roll in the Tork Matic dispenser', '862 towels per roll at the Intuition 8-inch setting']],
  ['105065', 'hand-towel-continuous', 'Tork Advanced PeakServe Continuous Hand Towel', 12, 'bundles', '1-ply', ['410 towels per bundle']],
  ['105066', 'hand-towel-continuous', 'Tork PeakServe Continuous Paper Hand Towels White H5', 12, 'bundles', '1-ply', ['270 towels per bundle']],
  ['101293', 'hand-towel-folded', 'Tork Advanced Xpress Multifold Hand Towel, 3-Panel', 16, 'packs', '2-ply', ['189 towels per pack']],
  ['101298', 'hand-towel-folded', 'Tork Xpress Soft Multifold Hand Towel, 4-Panel', 16, 'packs', '2-ply', ['94 towels per pack']],
  ['MB579', 'hand-towel-folded', 'Tork Premium Soft Xpress Multifold Hand Towel', null, null, null, []],
  ['420580', 'hand-towel-folded', 'Tork Multifold Hand Towel White H2', 12, 'packs', '1-ply', ['250 towels per pack']],
  ['424824', 'hand-towel-folded', 'Tork Multifold Hand Towel White H2', null, null, '1-ply', ['250 towels per pack']],
  ['420590', 'hand-towel-folded', 'Tork Xpress Compressed Multifold Hand Towel White H2', null, null, null, []],
  ['424834', 'hand-towel-folded', 'Tork Xpress Compressed Multifold Hand Towel White H2, 3-Panel', null, null, null, []],
  ['MB540A', 'hand-towel-folded', 'Tork Universal Multifold Hand Towel', null, null, '1-ply', ['250 towels per pack']],
  ['MK520A', 'hand-towel-folded', 'Tork Multifold Hand Towel Natural H2', null, null, null, []],
  ['MK530A', 'hand-towel-folded', 'Tork Multifold Hand Towel Natural H2', null, null, null, []],
  ['472882', 'toilet-paper', 'Tork OptiServe Coreless Toilet Paper White T7', 36, 'rolls', '2-ply', ['1,100 sheets per roll', '366.67 ft per roll']],
  ['472884', 'toilet-paper', 'Tork OptiServe Soft Coreless Toilet Paper White T7', 36, 'rolls', '2-ply', ['750 sheets per roll', '250 ft per roll']],
  ['472887', 'toilet-paper', 'Tork OptiServe Coreless High Capacity Toilet Paper', 18, 'rolls', '2-ply', ['1,500 sheets per roll', '500 ft per roll']],
  ['12024402', 'toilet-paper', 'Tork Advanced Mini Jumbo Bath Tissue Roll, 2-Ply', 12, 'rolls', '2-ply', ['751 ft per roll', '7.40 in roll diameter', '3.48 in roll width']],
  ['110292A', 'toilet-paper', 'Tork Advanced High Capacity Bath Tissue Roll', 36, 'rolls', '2-ply', ['1,000 sheets per roll', '312.5 ft per roll']],
  ['401811', 'soap-sanitizer', 'Tork Extra Mild Hand Washing Foam Soap', 6, 'bottles', null, ['1,005.48 ml per bottle']],
  ['401815', 'soap-sanitizer', 'Tork Antimicrobial Hand Washing Foam Soap', 6, 'bottles', null, ['1,005.48 ml per bottle']],
  ['401813', 'soap-sanitizer', 'Tork Hand Sanitizing Alcohol-Free Foam S4', 6, 'bottles', null, ['34 oz per bottle']],
  ['401800', 'soap-sanitizer', 'Tork Clarity Hand Soap Foam S4', 6, 'bottles', null, ['34 oz per bottle']],
  ['400020', 'soap-sanitizer', 'Tork Odor-Control Hand Washing Liquid Soap', 6, 'bottles', null, ['1,005.48 ml per bottle']],
  ['400031', 'soap-sanitizer', 'Tork Extra Mild Hand Washing Liquid Soap', null, null, null, []],
  ['400032', 'soap-sanitizer', 'Tork Luxury Hand Washing Liquid Soap', null, null, null, []],
  ['400217', 'soap-sanitizer', 'Tork Hand Sanitizing Alcohol Foam', 6, 'bottles', null, []],
  ['400033', 'soap-sanitizer', 'Tork Hair & Body Wash', null, null, null, []],
  ['121211', 'centerfeed', 'Tork Advanced Soft Centerfeed Hand Towel', 6, 'rolls', '2-ply', ['590 ft per roll', '600 sheets per roll']],
  ['100230', 'centerfeed', 'Tork Centerfeed Paper Wiper White M2', 6, 'rolls', '1-ply', ['299.92 ft per roll', '305 sheets per roll']],
  ['121202', 'centerfeed', 'Tork Centerfeed Paper Towel White M2', null, null, null, []],
];
// Where Tork prints the case quantity in towels rather than packs, the ledger says so.
const CASE_CLAIM = {
  '105065': "Units per case: 4,920 towels, in 12 bundles of 410",
  '105066': "Units per case: 3,240 towels at 270 towels per bundle, which is 12 bundles; Tork's PeakServe adapter pages also show 'Units per case: 12' for this refill",
  '101293': 'Units per case: 3,024 towels, in 16 packs of 189',
  '101298': 'Units per case: 1,504 towels, in 16 bundles of 94',
  '420580': 'Units per case: 3,000 towels, in 12 packs of 250',
};
const REFILL_SYS = { 'hand-towel-roll': 'H1', 'hand-towel-continuous': 'H5', 'soap-sanitizer': 'S4' }; // only where every refill page in the group printed the same label
// Pairs the collectors recorded but that rest on weaker statements; kept out of the site.
const EXCLUDE_PAIRS = new Set([]);

// ---------------------------------------------------------------- build products
const did = (a) => `tork-${a.toLowerCase()}`;
const dispensers = [];
for (const [article, c] of Object.entries(D)) {
  const r = rawD.get(article);
  if (!r) throw new Error(`no raw record for dispenser ${article}`);
  const url = canon(r.url); const t = c.name;
  const rec = { id: did(article), brand: 'Tork', article, aliases: c.aliases ?? [], category: c.cat, source_url: url,
    name: fact(c.name, url, t, `Product page title: ${c.name}`) };
  if (c.color) rec.color = fact(c.color, url, t, `Colour: ${c.color}`);
  if (c.sys) rec.system_label = fact(c.sys, url, t, `System shown on the page: ${c.sys}`);
  if (c.power) rec.power = fact(c.power, url, t, `Dispenser type / power: ${c.power}`);
  if (c.capacity) rec.capacity = fact(c.capacity, url, t, `Capacity statement: ${c.capacity}`);
  if (c.dims) rec.dimensions = fact(c.dims, url, t, `Product specifications, size: ${c.dims}`);
  if (c.mounting) rec.mounting = fact(c.mounting, url, t, `Mounting: ${c.mounting}`);
  if (c.key) rec.key = fact(c.key, url, t, 'Key benefits list the dispenser as lockable; no key type or key part number is given');
  if (c.indicator) rec.indicator = c.indicator.map((x) => fact(x, url, t, `Feature: ${x}`));
  if (c.battery) rec.battery = { type: c.battery.type ? fact(c.battery.type, url, t, `Battery named on the page: ${c.battery.type}`) : null, quantity: null, life: c.battery.life ? fact(c.battery.life, url, t, `Battery life statement: ${c.battery.life}`) : null };
  if (c.replaces) rec.lifecycle = { status: null, replaces: c.replaces.map(([a, u, ti]) => ({ article: a, ev: [ev(u ?? url, ti ?? t, `${article} replaces ${a}`)] })), replaced_by: null };
  rec.manuals = []; rec.components = [];
  dispensers.push(rec);
}
const refills = [];
for (const [article, cat, name, upc, unit, ply, per] of R) {
  const r = rawR.get(article);
  if (!r?.url) throw new Error(`no raw US url for refill ${article}`);
  const url = canon(r.url);
  const specUrl = canon(r.per_unit?.source_url && US.test(canon(r.per_unit.source_url)) ? r.per_unit.source_url : r.url);
  const rec = { id: did(article), brand: 'Tork', article, aliases: [], category: cat, source_url: url, name: fact(name, url, name, `Product page title: ${name}`) };
  if (REFILL_SYS[cat]) rec.system_label = fact(REFILL_SYS[cat], url, name, `System shown on the page: ${REFILL_SYS[cat]}`);
  if (upc) { rec.units_per_case = fact(upc, specUrl, name, CASE_CLAIM[article] ?? `Case quantity: ${upc} ${unit} per case`); rec.unit_label = unit; }
  if (ply) rec.ply = fact(ply, url, name, `Ply: ${ply}`);
  rec.per_unit = per.map((p) => fact(p, specUrl, name, `Product specifications: ${p}`));
  refills.push(rec);
}
const refillSet = new Set(refills.map((r) => r.article));
const dispSet = new Set(dispensers.map((d) => d.article));

// ---------------------------------------------------------------- compatibility (explicit listings only)
const pairs = new Map(); // "disp|refill" -> { sides:Set, sources: Map(url -> side) }
const addPair = (da, ra, src, side) => {
  if (!dispSet.has(da) || !refillSet.has(ra) || !src) return;
  src = canon(src);
  if (!US.test(src) || EXCLUDE_PAIRS.has(`${da}|${ra}`)) return;
  const k = `${da}|${ra}`;
  if (!pairs.has(k)) pairs.set(k, { sides: new Set(), sources: new Map() });
  pairs.get(k).sides.add(side); pairs.get(k).sources.set(src, side);
};
for (const set of Object.values(raw)) {
  for (const d of set.dispensers) for (const w of d.works_with ?? []) {
    const side = canon(w.source_url ?? '') === canon(d.url ?? '') ? 'dispenser_page' : 'refill_page';
    addPair(d.article, w.article, w.source_url, side);
  }
  for (const r of set.refills) for (const w of r.works_with_dispensers ?? []) {
    const side = r.url && canon(w.source_url ?? '') === canon(r.url) ? 'refill_page' : 'dispenser_page';
    addPair(w.article, r.article, w.source_url, side);
  }
}
// One ledger entry per source page, listing everything that page was reported to name.
const bySource = new Map();
for (const [k, p] of pairs) for (const [src, side] of p.sources) {
  if (!bySource.has(src)) bySource.set(src, { side, items: new Set() });
  const [da, ra] = k.split('|');
  bySource.get(src).items.add(side === 'dispenser_page' ? ra : da);
}
const titleOf = (url) => { for (const d of dispensers) if (d.source_url === url) return d.name.v; for (const r of refills) if (r.source_url === url) return r.name.v; return 'Tork US product page'; };
const srcEv = new Map();
for (const [src, { side, items }] of bySource) {
  const listed = [...items].sort().join(', ');
  const owner = [...dispensers, ...refills].find((x) => x.source_url === src)?.article;
  const claim = side === 'dispenser_page'
    ? `Compatible refills named on the page${owner ? ` for ${owner}` : ''}: ${listed}`
    : `Compatible dispensers named on the page${owner ? ` for refill ${owner}` : ''}: ${listed}`;
  srcEv.set(src, ev(src, titleOf(src), claim));
}
const compat = [...pairs.entries()].map(([k, p]) => {
  const [da, ra] = k.split('|');
  return { dispenser: did(da), refill: did(ra), ev: [...p.sources.keys()].map((s) => srcEv.get(s)).sort(), sides: [...p.sides].sort(), confidence: p.sides.size === 2 ? 'both-sides' : 'one-side' };
}).sort((a, b) => a.dispenser.localeCompare(b.dispenser) || a.refill.localeCompare(b.refill));

// ---------------------------------------------------------------- accessories / components
const A351 = 'https://www.torkglobal.com/us/en/product/351004'; const A351T = 'AC Power Adapter for Tork Matic Dispenser with Intuition Sensor and Tork PeakServe Automatic Dispenser';
const A555 = 'https://www.torkglobal.com/us/en/product/555123'; const A555T = 'Tork Xpress Adapter for Compressed Multifold Hand Towels';
const accessories = [
  { id: 'tork-351004', brand: 'Tork', article: '351004', aliases: [], category: 'power-adapter', source_url: A351, name: fact(A351T, A351, A351T, `Product page title: ${A351T}`),
    note: fact('Wall-plug alternative to batteries. Tork lists it for 5511284, 5511204, 552548 and 552540, and says it replaces 351000', A351, A351T, 'Compatible dispensers: 552540, 552548, 5511284, 5511204; replaces 351000') },
  { id: 'tork-555123', brand: 'Tork', article: '555123', aliases: [], category: 'adapter', source_url: A555, name: fact(A555T, A555, A555T, `Product page title: ${A555T}`),
    note: fact('For Xpress dispensers 553020, 553028, 553120 and 553128 made before 2019 with an oval mouth; needed to use compressed towels 424834 and 420590', A555, A555T, 'Compatible with H2 Elevation dispensers 553020, 553028, 553120, 553128 manufactured before 2019 that feature an oval mouth; for compressed towels 424834 and 420590') },
];
const comp = (arts, acc, note) => { for (const a of arts) dispensers.find((d) => d.article === a).components.push({ article: acc.article, name: acc.name.v, note, ev: [...acc.note.ev] }); };
comp(['5511284', '5511204', '552548', '552540'], accessories[0], 'Wall-plug alternative to batteries');
comp(['553028', '553020'], accessories[1], 'Only for dispensers made before 2019 with an oval mouth, when using compressed towels 424834 or 420590');

// ---------------------------------------------------------------- procedures (from Tork's own guides)
const G = {
  towelOpen: ['https://www.torkglobal.com/us/en/about/blog/how-to-open-and-maintain-a-paper-towel-dispenser', 'How to Open and Maintain a Paper Towel Dispenser'],
  towelNoKey: ['https://www.torkglobal.com/us/en/about/blog/how-to-open-a-tork-paper-hand-towel-dispenser-without-a-key', 'How to open a Tork paper hand towel dispenser without a key'],
  tpOpen: ['https://www.torkglobal.com/us/en/about/blog/how-to-open-and-maintain-a-toilet-paper-dispenser', 'How to Open and Maintain a Toilet Paper Dispenser'],
  coreless: ['https://www.torkglobal.com/us/en/about/blog/how-to-refill-a-tork-coreless-toilet-paper-holder', 'How to Refill a Tork Coreless Toilet Paper Holder'],
  soapOpen: ['https://www.torkglobal.com/us/en/about/blog/how-to-open-and-refill-a-soap-dispenser', 'How to Open and Refill a Commercial Soap Dispenser'],
  soapInstall: ['https://www.torkglobal.com/us/en/about/blog/how-to-install-a-tork-soap-dispenser', 'How to Install a Tork Soap Dispenser'],
  centerfeed: ['https://www.torkglobal.com/us/en/about/blog/how-to-install-and-refill-a-tork-centerfeed-dispenser', 'How to Install and Refill a Tork Centerfeed Dispenser'],
};
const g = (k, claim) => ev(G[k][0], G[k][1], claim);
const ids = (...arts) => arts.map(did);
const MATIC = ['5510282', '5510202', '5511284', '5511204'];
// Tork's guide describes pushing the bar to feed paper, which is the manual dispenser. The sensor
// version is left out until someone confirms the same steps apply to it.
const MATIC_MANUAL = ['5510282', '5510202'];
const WALL_TOWEL = [...MATIC, '552528', '552520', '552538', '552530', '552548', '552540', '553028', '553020'];
const SENSOR_TOWEL = ['5511284', '5511204', '552548', '552540'];
const TP = ['473628', '473620', '555628', '555620', '555028A', '555020A'];
const SOAP = ['581508', '581500', '571608', '571600'];
const SOAP_AUTO = ['571608', '571600'];
const ALL = Object.keys(D);
const procedures = [
  { id: 'lost-key', audience: 'Any Tork dispenser', topic: 'no_key', title: 'Lost key: what Tork says to do', applies_to: { dispensers: ids(...ALL) },
    steps: ['Try the key from another Tork dispenser in the building.', 'If you have no other Tork key, contact Tork for support.'],
    scope: 'Tork\'s guidance for any of its dispensers. Tork does not publish a way to open a locked dispenser without a key, and does not give a key part number on these pages.',
    ev: [g('tpOpen', 'If you have lost the key for any of our dispensers, you can use a key from another Tork dispenser or contact us for support'), g('towelNoKey', 'If the key is lost, use the key you might have from other Tork dispensers in your facility')] },
  { id: 'do-not-force', audience: 'Paper towel dispensers', topic: 'no_key', title: 'Do not force the lock', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Do not force the lock or try to take the dispenser apart, especially the locking mechanism.', 'On a touchless (sensor) dispenser, forcing the cover can damage the sensors, and that can mean replacing the whole dispenser.'],
    scope: 'Tork\'s guidance for its paper hand towel dispensers in general.',
    ev: [g('towelNoKey', 'Refrain from forcing locks or trying to disassemble the dispenser, especially the locking mechanism; forcing a touchless dispenser could damage the sensors and may mean replacing the whole dispenser')] },
  { id: 'towel-open-key', audience: 'Paper towel dispensers', topic: 'opening', title: 'Open with the key (the dispenser stays lockable)', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Insert the dispenser key into the keyhole.', 'Turn the key clockwise to open the cover.', 'To close, shut the cover and turn the key back to its starting position.'],
    scope: 'Tork\'s guide for its paper towel dispensers in general. It does not list article numbers.',
    ev: [g('towelOpen', 'Key method: insert the dispenser key into the unit\'s keyhole and turn it clockwise to open; to close, turn the key back to its original position')] },
  { id: 'towel-open-push', audience: 'Paper towel dispensers', topic: 'opening', title: 'Switch to push-button opening (no key needed afterwards)', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Insert the key into the keyhole and turn it counter-clockwise.', 'Remove the key.', 'Push in the lock to open the cover. The dispenser now opens whenever the lock button is pressed.'],
    scope: 'Tork says this method applies to most of its paper towel dispensers. It leaves the dispenser unlocked.',
    ev: [g('towelOpen', 'Push-button method: insert the key into the dispenser keyhole, turn it counter-clockwise, remove the key, and push in the lock to open')] },
  { id: 'matic-feed', audience: 'Tork Matic', topic: 'loading', title: 'Towels are loaded but nothing comes out', applies_to: { dispensers: ids(...MATIC_MANUAL) },
    steps: ['Find the arrows embossed on the cassette cover. They show where the paper should run.', 'Check that the towel is sitting between the rollers.', 'Push the bar to feed the paper through the mechanism.'],
    scope: 'Tork\'s guide names the Tork Matic hand towel roll dispenser for these steps.',
    ev: [g('towelOpen', 'Tork Matic: locate the arrows embossed on the cassette cover, make sure the paper towels are placed between the rollers, then push the bar to feed the paper through the mechanism')] },
  { id: 'matic-jam', audience: 'Tork Matic', topic: 'troubleshooting', title: 'Still not feeding, or jammed', applies_to: { dispensers: ids(...MATIC_MANUAL) },
    steps: ['Open the cassette cover.', 'Clear any paper caught inside.', 'Look for broken parts. Tork says a dispenser that does not work at all may need a new cassette.'],
    scope: 'Tork\'s guide names the Tork Matic hand towel roll dispenser for these steps.',
    ev: [g('towelOpen', 'If that does not work, open the cassette cover, clear any paper, and check for broken parts; a dispenser that does not work at all may need a new cassette')] },
  { id: 'towel-model-help', audience: 'Paper towel dispensers', topic: 'troubleshooting', title: 'Towels tear badly or feed poorly', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Scan the QR code on the dispenser. Tork links it to videos for that exact model.', 'Check the internal components. Tork says worn parts are often the cause in older or heavily used dispensers.'],
    scope: 'Tork\'s general guide for paper towel dispensers. Tork notes that not every fix applies to every model.',
    ev: [g('towelOpen', 'Some fixes do not apply to every model; scan the QR code on the dispenser for model-specific videos; for towels that are not fully cut or feed poorly, check internal components')] },
  { id: 'towel-dust', audience: 'Roll towel dispensers', topic: 'maintenance', title: 'Clear paper dust before it causes jams', applies_to: { dispensers: ids(...MATIC) },
    steps: ['Remove the paper roll.', 'Clear loose paper and dust from the feed assembly with a vacuum or a microfiber cloth. Use mild detergent only if needed.', 'Reload the towels, close the dispenser and wipe the outside.', 'Repeat about once a year, and sooner in busy restrooms where dust builds up.'],
    scope: 'Tork\'s general guide for paper towel dispensers. The steps describe a roll dispenser.',
    ev: [g('towelOpen', 'Paper dust can cause blockages and jams; clean about once a year and whenever dust builds up: remove the roll, clear dust from the feed assembly with a vacuum or microfiber cloth, mild detergent if needed, reload, close, wipe the outside')] },
  { id: 'tp-open', audience: 'Toilet paper dispensers', topic: 'opening', title: 'Open with the key', applies_to: { dispensers: ids('555628', '555620', '555028A', '555020A') },
    steps: ['Find the keyhole. Tork\'s guide says it is on the front of the dispenser.', 'Insert the key that came with the dispenser and turn it clockwise to unlock.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers. It does not list article numbers.',
    ev: [g('tpOpen', 'The dispenser is opened with the key that ships with the unit: insert the key in the keyhole and turn it clockwise to unlock')] },
  { id: 'coreless-refill', audience: 'Coreless toilet paper dispensers', topic: 'loading', title: 'Refill a Tork coreless toilet paper dispenser', applies_to: { dispensers: ids('473628', '473620') },
    steps: ['Turn the key in the lock on top of the dispenser and open the cover.', 'Remove any loose pieces of toilet paper caught inside. Coreless rolls leave no core to take out.',
      'Vertical 2-roll and 4-roll models: swing the lower spindle forward and extend the mandrel. Slide a new roll on so the paper feeds from the top and hangs over the front, then push the spindle up until it clicks above the roll already in place. If both rolls are empty, load the first roll in the top slot and add the second below it.',
      'Horizontal models: slide the roll shelf from the right side to the left until it clicks, slide the door to the empty side, put the new roll on the spindle flat side first, and open the glue seal so the tail hangs down.',
      'Push the cover up until it clicks, then insert the key and turn it counterclockwise to lock.'],
    scope: 'Tork\'s guide to refilling its coreless toilet paper dispensers. It covers horizontal and vertical models and does not list article numbers.',
    ev: [g('coreless', 'Five refill steps for coreless toilet paper holders: unlock with the key on top, remove loose paper, position the shelf or spindle (horizontal and vertical variants), load the roll, close and lock by turning the key counterclockwise')] },
  { id: 'tp-fault', audience: 'Toilet paper dispensers', topic: 'troubleshooting', title: 'If the dispenser stops working properly', applies_to: { dispensers: ids(...TP) },
    steps: ['Open the dispenser and note the date code printed inside.', 'Call Essity, the maker of Tork, on 1-866-722-8675 with that code.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers. The guide gives no jam-clearing steps.',
    ev: [g('tpOpen', 'If a unit malfunctions, note the date code inside the dispenser and call Essity at 1-866-722-8675')] },
  { id: 'tp-clean', audience: 'Toilet paper dispensers', topic: 'maintenance', title: 'How often to clean inside', applies_to: { dispensers: ids(...TP) },
    steps: ['Wipe the outside daily.', 'Clean the inside weekly in heavily used restrooms, or once or twice a year where traffic is light.', 'To clean inside: open the dispenser, remove the roll, clear dust with a soft microfiber cloth (mild detergent only if needed), then close it and wipe the outside.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers.',
    ev: [g('tpOpen', 'Heavily used dispensers could require weekly internal cleaning, slower-traffic ones once or twice a year; the outside daily; open, remove the roll, clear dust with a microfiber cloth, close, wipe the outside')] },
  { id: 'soap-open', audience: 'Soap dispensers', topic: 'opening', title: 'Open with the key', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Insert the Tork key into the keyhole at the top of the dispenser.', 'Turn the key clockwise.', 'Pull the front of the dispenser down.'],
    scope: 'Tork\'s guide for its wall-mounted soap dispensers. It does not list article numbers.',
    ev: [g('soapOpen', 'Insert your Tork key into the keyhole at the top of the dispenser, turning it clockwise, then pull down the front of the dispenser')] },
  { id: 'soap-load', audience: 'Soap dispensers', topic: 'loading', title: 'Load a new bottle', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Check the refill carton: Tork prints the nozzle type (S1 or S4) on the packaging.', 'Place the bottle in the dispenser with the nozzle facing down so that it sits securely.', 'Push the front cover back up and turn the key counterclockwise to lock it.'],
    scope: 'Tork\'s guide for its wall-mounted soap dispensers. It does not list article numbers.',
    ev: [g('soapOpen', 'Check the packaging for the nozzle type (S1 or S4); place the bottle with the nozzle facing down so it sits securely; push the front cover back up and lock by turning the key counterclockwise')] },
  { id: 'soap-cover', audience: 'Soap dispensers', topic: 'troubleshooting', title: 'The cover will not close', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Do not force it. Tork says a cover that needs force means the refill is not seated properly.', 'Take the bottle out, line it up again and close the cover.'],
    scope: 'Tork\'s guide for its wall-mounted soap dispensers.',
    ev: [g('soapOpen', 'If it feels like you have to force the cover shut, readjust the refill and make sure it is properly aligned')] },
  { id: 'soap-lights', audience: 'Sensor soap dispensers', topic: 'indicator', title: 'What the red light means', applies_to: { dispensers: ids(...SOAP_AUTO) },
    steps: ['Flashing red: the batteries are nearly out of charge.', 'Steady red: the batteries have no charge left.'],
    scope: 'Tork\'s guide for its soap dispensers with an Intuition sensor. The guide does not list article numbers; an earlier Tork page for 571608 names it the Intuition Sensor Skincare Dispenser.',
    ev: [g('soapOpen', 'Intuition sensor soap dispensers: a flashing red light means the sensor is nearly out of charge; a steady red light means there is none left')] },
  { id: 'soap-battery', audience: 'Sensor soap dispensers', topic: 'battery', title: 'Change the batteries', applies_to: { dispensers: ids(...SOAP_AUTO) },
    steps: ['Remove the front panel to reach the battery section.', 'Replace the old batteries with four new C batteries.', 'Press the battery pack back into the dispenser until it clicks, then close the dispenser.'],
    scope: 'Tork\'s guides for its soap dispensers with an Intuition sensor. Tork\'s product pages for 571608 and 571600 do not state the battery type, so check the marking in the battery compartment before buying.',
    ev: [g('soapOpen', 'Intuition sensor soap dispensers: remove the front panel to reach the battery section and replace the batteries with 4 new C batteries'), g('soapInstall', 'Load four Type-C batteries into the battery pack, then press the pack into the dispenser until it clicks')] },
  { id: 'soap-install', audience: 'Soap dispensers', topic: 'installation', title: 'Mounting on a wall or mirror', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Choose a surface that is flat and plumb.', 'If the wall already has holes that match the template, reuse them. Otherwise use the template to mark the wall and drill new holes.', 'Leave at least 6 inches of clear space between the bottom of the dispenser and anything below it.', 'Mirror mounting with the adhesive tape: peel off the protective layer, press the dispenser in place for about 30 seconds, and keep the refill and batteries out for at least 30 minutes.'],
    scope: 'Tork\'s installation guide for its wall-mounted soap dispensers. It gives no mounting height above the floor.',
    ev: [g('soapInstall', 'Mounting surface should be flat and plumb; reuse matching holes or mark and drill with the template; allow at least 6 inches below the dispenser; mirror mounting: press for about 30 seconds and keep refill and batteries out for at least 30 minutes')] },
  { id: 'centerfeed-load', audience: 'Centerfeed dispensers', topic: 'loading', title: 'Refill a Tork centerfeed dispenser', applies_to: { dispensers: ids('559028A', '559020A') },
    steps: ['Open the cover and the funnel door.', 'Remove any leftover pieces of paper inside.', 'Take the cardboard core out of the new centerfeed roll.', 'Load the roll so that the paper feeds downward, then close the dispenser.'],
    scope: 'Tork\'s guide for its centerfeed dispensers. It does not list article numbers.',
    ev: [g('centerfeed', 'To refill, open the cover and funnel door, remove any leftover pieces of paper, remove the cardboard core from a fresh Centerfeed roll and load it so the paper feeds downward')] },
];
void SENSOR_TOWEL;

// ---------------------------------------------------------------- pages (the 25-page launch scope)
const M = (slug, arts, short, title, h1, description, question) => ({ path: `/tork/${slug}/`, type: 'model', dispensers: ids(...arts), short, title, h1, description, question, crumb: short });
const pages = [
  { path: '/', type: 'home', title: 'Facility Reference: Dispenser Refill Compatibility Lookup', h1: 'Find the refill that fits your dispenser', description: 'Look up a commercial dispenser by article number to see the refills its manufacturer lists, how to open and load it, and how many cases to order.' },
  { path: '/tork/', type: 'brand', title: 'Tork Dispensers: Refills, Keys and Loading by Model', h1: 'Tork dispensers and the refills that fit them', crumb: 'Tork', description: 'Tork paper towel, toilet paper and soap dispensers by US article number, with the refills Tork lists for each and links to opening and loading steps.' },
  M('matic-hand-towel-roll-dispenser', ['5510282', '5510202'], 'Tork Matic roll towel dispenser', 'Tork Matic 5510282 / 5510202: Refills, Loading and Jams', 'Tork Matic Hand Towel Roll Dispenser (5510282, 5510202): Refills and Loading', 'Refills Tork lists for the Matic roll towel dispenser 5510282 and 5510202, with case sizes, opening steps and what to do when towels stop feeding.', 'Which paper towel rolls fit the Tork Matic dispenser, and what do you do when towels stop feeding?'),
  M('matic-automatic-hand-towel-roll-dispenser', ['5511284', '5511204'], 'Tork Matic Automatic roll towel dispenser', 'Tork Matic Automatic 5511284 / 5511204: Refills, Batteries', 'Tork Matic Automatic Hand Towel Roll Dispenser (5511284, 5511204): Refills and Batteries', 'Refills Tork lists for the sensor-operated Matic Automatic 5511284 and 5511204, plus battery details, the AC adapter part number and feed fixes.', 'Which rolls fit the sensor-operated Tork Matic, and what does it need to keep running?'),
  M('peakserve-continuous-hand-towel-dispenser', ['552528', '552520', '552538', '552530'], 'Tork PeakServe and PeakServe Mini towel dispensers', 'Tork PeakServe 552528 / 552538 and Mini: Refills, Case Sizes', 'Tork PeakServe and PeakServe Mini Towel Dispensers (552528, 552520, 552538, 552530)', 'The two PeakServe towel refills Tork lists for the full-size 552528 and 552520 and the Mini 552538 and 552530, with capacity and case sizes.', 'Which towels go in a Tork PeakServe or PeakServe Mini dispenser, and how many cases cover a month?'),
  M('peakserve-automatic-continuous-hand-towel-dispenser', ['552548', '552540'], 'Tork PeakServe Automatic towel dispenser', 'Tork PeakServe Automatic 552548 / 552540: Refills, Power', 'Tork PeakServe Automatic Hand Towel Dispenser (552548, 552540): Refills and Power', 'Refills Tork lists for the PeakServe Automatic 552548 and 552540, its battery-life figure, the AC adapter part number and how to open it safely.', 'Which towels fit the PeakServe Automatic, and can it run from a wall plug?'),
  M('xpress-multifold-hand-towel-dispenser', ['553028', '553020'], 'Tork Xpress multifold towel dispenser', 'Tork Xpress Multifold 553028 / 553020: Towels That Fit', 'Tork Xpress Multifold Hand Towel Dispenser (553028, 553020): Refills and Adapter', 'Multifold towels Tork lists for the wall-mounted Xpress dispenser 553028 and 553020, pack and case sizes, and the adapter older units need.', 'Which multifold towels fit the wall-mounted Tork Xpress, and does an older unit need an adapter?'),
  M('xpress-countertop-multifold-hand-towel-dispenser', ['302028', '302030', '302020'], 'Tork Xpress Countertop towel dispenser', 'Tork Xpress Countertop 302028 / 302030 / 302020 Refills', 'Tork Xpress Countertop Multifold Hand Towel Dispenser (302028, 302030, 302020): Refills', 'Towels Tork lists for each Xpress Countertop dispenser 302028, 302030 and 302020. The lists differ between versions, so check your article number.', 'Which folded towels fit the Tork Xpress Countertop dispenser on your counter?'),
  M('soap-and-sanitizer-dispenser-s4', ['581508', '581500'], 'Tork Soap and Sanitizer Dispenser S4', 'Tork S4 Soap Dispenser 581508 / 581500: Refills, Opening', 'Tork Soap and Sanitizer Dispenser S4 (581508, 581500): Refills and Opening', 'Soap and sanitizer refills Tork lists for the manual S4 dispenser 581508 and 581500, the older models it replaces, and how to open and load it.', 'Which soap and sanitizer bottles fit the manual Tork S4 dispenser, and how does it open?'),
  M('automatic-soap-and-sanitizer-dispenser-s4', ['571608', '571600'], 'Tork Automatic Soap and Sanitizer Dispenser S4', 'Tork Automatic S4 Soap Dispenser 571608 / 571600: Refills', 'Tork Automatic Soap and Sanitizer Dispenser S4 (571608, 571600): Refills and Red Light', 'Refills Tork lists for the sensor soap dispenser 571608 and 571600, what a flashing or steady red light means, and how to change the batteries.', 'Which refills fit the Tork sensor soap dispenser, and what does the red light mean?'),
  M('centerfeed-towel-dispenser-m2', ['559028A', '559020A'], 'Tork Centerfeed towel dispenser M2', 'Tork Centerfeed 559028A / 559020A: Rolls That Fit', 'Tork Centerfeed Towel Dispenser M2 (559028A, 559020A): Refills and Loading', 'Centerfeed rolls Tork lists for dispensers 559028A and 559020A, with roll length, sheets and case size, and the steps to load a new roll.', 'Which centerfeed rolls fit the Tork M2 dispenser, and how do you load one?'),
  M('optiserve-4-roll-coreless-toilet-paper-dispenser', ['473628', '473620'], 'Tork OptiServe 4-roll coreless toilet paper dispenser', 'Tork OptiServe 4-Roll Coreless 473628 / 473620: Refills', 'Tork OptiServe 4-Roll Coreless Toilet Paper Dispenser (473628, 473620): Refills', 'Coreless toilet paper rolls Tork lists for the OptiServe 4-roll dispenser 473628 and 473620, with sheets per roll, case sizes and refill steps.', 'Which coreless rolls fit the Tork OptiServe 4-roll dispenser, and how do you refill it?'),
  M('twin-toilet-paper-dispenser-t26', ['555628', '555620'], 'Tork Twin toilet paper dispenser T26', 'Tork Twin Toilet Paper Dispenser 555628 / 555620: Refill', 'Tork Twin Toilet Paper Dispenser T26 (555628, 555620): Refill, Opening and Care', 'The bath tissue roll Tork lists for the Twin dispenser 555628 and 555620, its case size, the older 555628A it replaces, and opening and cleaning steps.', 'Which toilet paper roll fits the Tork Twin T26 dispenser?'),
  M('mini-jumbo-toilet-paper-dispenser-t2', ['555028A', '555020A'], 'Tork Mini Jumbo toilet paper dispenser T2', 'Tork Mini Jumbo Dispenser 555028A / 555020A: Roll That Fits', 'Tork Mini Jumbo Toilet Paper Roll Dispenser T2 (555028A, 555020A): Refill and Opening', 'The mini jumbo bath tissue roll Tork lists for dispensers 555028A and 555020A, with roll length, diameter and case size, plus opening and care steps.', 'Which jumbo roll fits the Tork Mini Jumbo T2 dispenser, and how big is it?'),
  { path: '/tork/matic-hand-towel-roll-refills/', type: 'refills', refills: ids('290088', '290089', '290094', '290095', '290096'), title: 'Tork Matic Paper Towel Rolls Compared: 290088 to 290096', h1: 'Tork Matic hand towel rolls compared', crumb: 'Matic towel rolls', description: 'Five Tork Matic roll towel refills side by side: feet and towels per roll, ply, rolls per case, and the dispensers Tork lists each one for.', question: 'Five Matic rolls look alike on the shelf. Here is how they differ and which dispensers Tork lists each one for.' },
  { path: '/tork/s4-soap-and-sanitizer-refills/', type: 'refills', refills: ids('401811', '401815', '401813', '401800', '400020', '400031', '400032', '400217', '400033'), title: 'Tork S4 Soap and Sanitizer Refills by Dispenser', h1: 'Tork S4 soap and sanitizer refills by dispenser', crumb: 'S4 soap refills', description: 'Tork S4 foam soap, liquid soap and sanitizer refills with bottle and case sizes, and the dispenser article numbers Tork lists for each bottle.', question: 'Foam, liquid or sanitizer: which S4 bottles does Tork list for your dispenser?' },
  { path: '/tools/refill-finder/', type: 'tool-finder', title: 'Refill Finder: Match a Dispenser and Its Refills', h1: 'Refill finder', description: 'Enter a dispenser or refill article number to see manufacturer-confirmed matches, or pick several dispensers to find one refill that fits them all.' },
  { path: '/tools/case-calculator/', type: 'tool-calculator', title: 'Case Calculator and Restock List Builder', h1: 'Case calculator and restock list', description: 'Work out how many cases of towels, tissue or soap to order from your usage, using manufacturer case sizes, and build one restock list.' },
  { path: '/tork/dispenser-keys/', type: 'keys', title: 'Tork Dispenser Keys: Opening a Locked Tork Dispenser', h1: 'Tork dispenser keys and opening a locked dispenser', crumb: 'Keys and locks', description: 'What Tork says to do when a dispenser key is lost, the two ways its towel dispensers open, and which way the key turns on towel, soap and tissue units.', question: 'The key is missing and the dispenser is empty. What does Tork say to do?' },
  { path: '/tork/system-codes/', type: 'systems', title: 'Tork System Codes (H1, H2, H5, S4, M2, T7): What They Mean', h1: 'Tork system codes: what H1, H5, S4 and the rest tell you', crumb: 'System codes', description: 'What the system code on a Tork dispenser or carton tells you, which dispensers carry each code, and why the code alone does not prove a refill fits.', question: 'Is a matching system code enough to know a refill fits?' },
  { path: '/about/', type: 'trust', title: 'About Facility Reference', h1: 'About Facility Reference', description: 'Who Facility Reference is for, what the site covers, how it is funded and why every compatibility match is tied to manufacturer documentation.' },
  { path: '/methodology/', type: 'trust', title: 'How We Verify Compatibility and Product Facts', h1: 'How we verify', crumb: 'How we verify', description: 'The rules behind every match on Facility Reference: manufacturer listings only, no matching by system code, cited sources and a second review.' },
  { path: '/affiliate-disclosure/', type: 'trust', title: 'Affiliate Disclosure for Facility Reference', h1: 'Affiliate disclosure', description: 'How Facility Reference earns commission from Amazon links, and why commission never changes which refills are shown as compatible.' },
  { path: '/privacy/', type: 'trust', title: 'Privacy Policy for Facility Reference', h1: 'Privacy policy', crumb: 'Privacy', description: 'What Facility Reference collects when you use the refill finder and case calculator, and how links to manufacturer and retailer sites behave.' },
  { path: '/contact/', type: 'trust', title: 'Contact Facility Reference and Report a Correction', h1: 'Contact and corrections', description: 'How to report a correction to Facility Reference, and the article numbers and manufacturer links that help us check it quickly.' },
];

// ---------------------------------------------------------------- write
const out = (name, data) => writeFileSync(path.join(ROOT, 'data', `${name}.json`), JSON.stringify(data, null, 2) + '\n');
out('evidence', ledger); out('dispensers', dispensers); out('refills', refills); out('accessories', accessories); out('compat', compat); out('procedures', procedures); out('pages', pages);
console.log(`evidence ${ledger.length}, dispensers ${dispensers.length}, refills ${refills.length}, compat ${compat.length} (${compat.filter((c) => c.confidence === 'both-sides').length} both-sides), procedures ${procedures.length}, pages ${pages.length}`);
