// Builds data/*.json from the manufacturer snapshots in sources/ plus the curation below.
//
// Rules enforced here:
//  - every value is entered with a verbatim quote and the snapshot it was read from;
//    ev() refuses a quote that is not in that snapshot, so nothing unsupported gets in;
//  - compatibility rows come only from the article numbers a product page lists under
//    "Works with", and a row is kept only when the dispenser page lists the refill AND
//    the refill page lists the dispenser. System codes are never used to match;
//  - a field the manufacturer does not state is left out.
// Re-running overwrites data/*.json except amazon.json. Edit this file, not the output.
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadSources, checkQuote } from './lib-sources.mjs';
import { buildPages } from './seed-pages.mjs';

const sources = loadSources();
const failures = [];
const clean = (s) => String(s).replace(/[®™]/g, '').replace(/\s+/g, ' ').trim();
const pid = (sku) => `tork:product:${sku}`;
const P = (sku) => { const s = sources.get(pid(sku)); if (!s) throw new Error(`no snapshot for product ${sku}`); return s; };
const did = (a) => `tork-${a.toLowerCase()}`;
const ids = (...arts) => arts.map(did);

const MANUAL_TITLES = {
  '5510202-5510282-dispenser-mounting-template': 'Mounting template for 5510202 and 5510282 (PDF)',
  'tork-level-sensor-30-instruction-manual-va': 'Tork Level Sensor 3.0 instruction manual, an add-on sensor (PDF)',
  '552520-552528-elevation-h5-peakserve-dispenser-manual': 'PeakServe 552520 and 552528 instruction manual (PDF)',
  'tork-peakserve-standard-mini-mountingguide-final': 'PeakServe and PeakServe Mini mounting guide (PDF)',
  '552530-552538': 'PeakServe Mini 552530 and 552538 instruction manual (PDF)',
  'instruktionsmanual-552540-552548-na': 'PeakServe Automatic 552540 and 552548 operating instructions (PDF)',
  '553020-553028-h2-instruction-manual': 'Xpress 553020 and 553028 instruction manual (PDF)',
  '553020-553028-h2-mounting-guide': 'Xpress 553020 and 553028 mounting guide (PDF)',
  '552020-552028-elevation-h2-interfold-towel-dispenser-manual': 'Elevation H2 towel dispenser 552020 and 552028 manual (PDF)',
  'how-to-fix-a-dislodged-spring-instructions-for-xpress-countertop-dispenser': 'Xpress Countertop: how to fix a dislodged spring (PDF)',
  '302020-302028-302030-main-spring-replacement-instructions': 'Xpress Countertop: main spring replacement instructions (PDF)',
  '581500-581508-mounting-instructions-na': 'Soap and sanitizer dispenser 581500 and 581508 mounting instructions (PDF)',
  '571600-571608-foam-skincare-auto-dispenser-manual': 'Automatic soap dispenser 571600 and 571608 manual (PDF)',
  '559020a-559028a-elevation-m2-centerfeed-pro-dispenser-manual': 'Centerfeed M2 559020A and 559028A service and parts manual (PDF)',
  'tork-optiserve-coreless-toilet-paper-4-roll-dispenser-instruction-manual': 'OptiServe coreless 4-roll dispenser instruction manual (PDF)',
  '555620-555628-elevation-t26-high-capacity-tissue-dispenser-manual': 'T26 dispenser 555620 and 555628 service and parts manual (PDF)',
  '555020a-555028a-elevation-t2-jrt-dispenser-manual': 'T2 Mini Jumbo dispenser 555020A and 555028A service and parts manual (PDF)',
  '351000-205525-h1-ac-power-kit-instruction-manual': 'AC power kit for the Matic Automatic (H1) instruction manual (PDF)',
  '351000-205525-h5-ac-power-kit-instruction-manual': 'AC power kit for the PeakServe Automatic (H5) instruction manual (PDF)',
};
const manualName = (url) => path.basename(new URL(url).pathname, '.pdf');
const sourceTitle = (s) => (s.kind === 'manual' ? MANUAL_TITLES[s.title] ?? s.title : clean(s.title));

// ---------------------------------------------------------------- evidence ledger
const ledger = []; const ledgerKey = new Map();
function ev(sourceId, claim, quote, extra = {}) {
  const s = sources.get(sourceId);
  const res = checkQuote(sources, sourceId, quote);
  if (!res.ok) { failures.push(`${sourceId}: ${res.why}\n      quote: ${quote}`); return 'E000'; }
  const key = `${sourceId}|${quote}`;
  if (!ledgerKey.has(key)) {
    const id = `E${String(ledger.length + 1).padStart(3, '0')}`;
    ledger.push({
      id, brand: 'Tork', publisher: 'Tork (Essity)', url: s.url, page_title: sourceTitle(s), source_kind: s.kind, source_id: sourceId, source_file: s.file,
      ...(s.kind === 'manual' ? { linked_from: [...new Set(s.linked_from.map((l) => l.product_url))] } : {}),
      claim, quote, quote_in: res.where, accessed: s.fetched_at.slice(0, 10), fetched_at: s.fetched_at, source_sha256: s.sha256,
      method: 'direct-fetch', machine_check: 'quote-found', review: 'pending-independent-review', ...extra,
    });
    ledgerKey.set(key, id);
  }
  return ledgerKey.get(key);
}
const fact = (v, sourceId, claim, quote, extra) => ({ v, ev: [ev(sourceId, claim, quote, extra)] });
const M = (name) => `tork:manual:${name}`;
const A = (slug) => `tork:article:${slug}`;

// ---------------------------------------------------------------- curation: dispensers in scope
// category and lookup aliases are editorial; every product fact below comes from a snapshot.
const D = {
  '5510282': { cat: 'hand-towel-roll', aliases: ['55 10 282', '551028'] },
  '5510202': { cat: 'hand-towel-roll', aliases: ['55 10 202'] },
  '5511284': { cat: 'hand-towel-roll', aliases: ['55 11 284'] },
  '5511204': { cat: 'hand-towel-roll', aliases: ['55 11 204'] },
  '552528': { cat: 'hand-towel-continuous' }, '552520': { cat: 'hand-towel-continuous' },
  '552538': { cat: 'hand-towel-continuous' }, '552530': { cat: 'hand-towel-continuous' },
  '552548': { cat: 'hand-towel-continuous' }, '552540': { cat: 'hand-towel-continuous' },
  '553028': { cat: 'hand-towel-folded' }, '553020': { cat: 'hand-towel-folded' },
  '302028': { cat: 'hand-towel-folded' }, '302030': { cat: 'hand-towel-folded' }, '302020': { cat: 'hand-towel-folded' },
  '581508': { cat: 'soap-sanitizer' }, '581500': { cat: 'soap-sanitizer' },
  '571608': { cat: 'soap-sanitizer' }, '571600': { cat: 'soap-sanitizer' },
  '559028A': { cat: 'centerfeed', aliases: ['559028'] }, '559020A': { cat: 'centerfeed', aliases: ['559020'] },
  '473628': { cat: 'toilet-paper' }, '473620': { cat: 'toilet-paper' },
  '555628': { cat: 'toilet-paper' }, '555620': { cat: 'toilet-paper' },
  '555028A': { cat: 'toilet-paper', aliases: ['555028'] }, '555020A': { cat: 'toilet-paper', aliases: ['555020'] },
};

// Statements quoted from the product page text or record. [value, verbatim quote]
const CAPACITY = {
  '552528': ['Over 2,100 towels', 'the system has a very high capacity of over 2100 towels'],
  '552520': ['Over 2,100 towels', 'the system has a very high capacity of over 2100 towels'],
  '552538': ['1,230 towels', 'the system has a very high capacity of 1230 towels'],
  '552530': ['1,230 towels', 'the system has a very high capacity of 1230 towels'],
  '552548': ['1,230 towels', 'the system has a very high capacity of 1230 towels'],
  '552540': ['1,230 towels', 'the system has a very high capacity of 1230 towels'],
  '581508': ['One refill serves up to 1,650 visitors', 'Serves up to 1,650 visitors'],
  '581500': ['One refill serves up to 1,650 visitors', 'Serves up to 1,650 visitors'],
  '473628': ['Holds 4 compact rolls; Tork says that serves up to 312 guests', 'holds 4 compact rolls that serve up to 312 guests'],
  '473620': ['Holds 4 compact rolls; Tork says that serves up to 312 guests', 'holds 4 compact rolls that serve up to 312 guests'],
  '555628': ['Holds 60% more tissue than conventional bath tissue dispensers', 'It holds 60 % more tissue than conventional bath tissue dispensers'],
  '555620': ['Holds 60% more tissue than conventional bath tissue dispensers', 'It holds 60 % more tissue than conventional bath tissue dispensers'],
};
// Indicator statements. [value, source id, quote, extra]
const T2M = M('555020a-555028a-elevation-t2-jrt-dispenser-manual');
const T26M = M('555620-555628-elevation-t26-high-capacity-tissue-dispenser-manual');
const M2M = M('559020a-559028a-elevation-m2-centerfeed-pro-dispenser-manual');
const PSA = M('instruktionsmanual-552540-552548-na');
const H1KIT = M('351000-205525-h1-ac-power-kit-instruction-manual');
const INDICATOR = (sku) => {
  const out = [];
  const r = P(sku).record;
  const kb = r.keyBenefits.find((k) => k.short === 'Refill indicator');
  if (kb) out.push(['Refill indicator and viewing window', pid(sku), `Key benefit: Refill indicator - ${kb.long}`]);
  if (['552548', '552540'].includes(sku)) {
    out.push(['Red indicator light flashing: replace the batteries', PSA, 'Replace batteries when red indicator light flashes.']);
    out.push(['Yellow indicator light: the manual shows it under the heading "Paper", followed by the steps for adding towels', PSA, 'Yellow', { basis: 'diagram', note: 'Manual page 13 is a diagram: the heading "Paper", a yellow light on the dispenser, then the loading steps. Only the word is in the text layer.' }]);
  }
  if (['571608', '571600'].includes(sku)) out.push(['LED refill indicator that shows when maintenance is needed', pid(sku), 'LED refill indicator that shows when maintance is needed']);
  if (['581508', '581500'].includes(sku)) out.push(['Transparent window keeps the refill visible', pid(sku), 'Transparent window makes refill always visible']);
  if (['555028A', '555020A'].includes(sku)) {
    out.push(['See-through window shows when it is time to refill', pid(sku), "See-through window indicates when it's time to refill"]);
    out.push(['A red mark printed on the back of the dispenser becomes visible when the roll can be moved to the stub-roll spindle', T2M, 'When the red mark printed on the back of the dispenser is visible, the roll may be moved onto the stub']);
  }
  if (['302028', '302020'].includes(sku)) out.push(['Refill indicator shows when a new refill is close to being needed', pid(sku), 'refill indicator that shows when a new refill is close to being needed']);
  return out;
};
// Battery details. Only where a Tork manual or product page states them for that dispenser.
const ACC351 = pid('351004');
const BATTERY = {
  '552548': {
    type: ['D alkaline (LR20, 1.5 V); Tork says not to use rechargeable batteries', PSA, 'Alkaline Battery: 6V DC 4x LR20/Type D 1.5V'],
    quantity: ['4', PSA, 'Dispenser shall be powered with four (4) "D" type'],
    life: ['At least 500,000 towels per battery set, measured by Tork with refill 105065', pid('552548'), 'dispenses at least 500,000 paper hand towels per battery set using refill article 105065'],
  },
  '552540': {
    type: ['D alkaline (LR20, 1.5 V); Tork says not to use rechargeable batteries', PSA, 'Alkaline Battery: 6V DC 4x LR20/Type D 1.5V'],
    quantity: ['4', PSA, 'Dispenser shall be powered with four (4) "D" type'],
    life: ['At least 500,000 towels per battery set, measured by Tork with refill 105065', pid('552540'), 'dispenses at least 500,000 paper hand towels per battery set using refill article 105065'],
  },
  '5511284': {
    type: ['D alkaline', H1KIT, 'reverse order (four (4) D type Alkaline batteries)', { note: 'From the AC power kit manual for the Tork Matic Automatic Hand Towel Roll Dispenser (H1). Tork\'s adapter page names 5511284 and 5511204.' }],
    quantity: ['4', H1KIT, 'reverse order (four (4) D type Alkaline batteries)'],
    life: ['More than 220,000 towels, or up to 6 years, per battery set (Tork tested with refill 290095 and Duracell MN1300DBK 1.5V alkaline batteries)', pid('5511284'), 'Tested using refill 290095, 25 cm sheet length , Duracell MN1300DBK 1.5V alkaline batteries'],
  },
  '5511204': {
    type: ['D alkaline', H1KIT, 'reverse order (four (4) D type Alkaline batteries)'],
    quantity: ['4', H1KIT, 'reverse order (four (4) D type Alkaline batteries)'],
    life: ['More than 220,000 towels, or up to 6 years, per battery set (Tork tested with refill 290095 and Duracell MN1300DBK 1.5V alkaline batteries)', pid('5511204'), 'Tested using refill 290095, 25 cm sheet length , Duracell MN1300DBK 1.5V alkaline batteries'],
  },
};
const BATTERY_EXTRA = { // further quotes that back the same fields
  '5511284': { life: [[pid('5511284'), 'Dispenses more than 220,000 hand towels per battery set'], [pid('5511284'), 'One set of batteries lasts up 6 years']], type: [[H1KIT, 'AC Power kit for Tork Matic® Automatic Hand Towel Roll Dispenser'], [ACC351, 'Compatible with 552540, 552548, 5511284, 5511204']] },
  '5511204': { life: [[pid('5511204'), 'Dispenses more than 220,000 hand towels per battery set'], [pid('5511204'), 'One set of batteries lasts up 6 years']], type: [[H1KIT, 'AC Power kit for Tork Matic® Automatic Hand Towel Roll Dispenser'], [ACC351, 'Compatible with 552540, 552548, 5511284, 5511204']] },
  '552548': { type: [[PSA, 'Do not use re-chargeable']] }, '552540': { type: [[PSA, 'Do not use re-chargeable']] },
};
// Key part number: only where the manual for that dispenser names it.
const KEY_PART = {
  '555028A': ['200260', T2M, '200260 KEY METAL KEY FOR TORK DISPENSERS'], '555020A': ['200260', T2M, '200260 KEY METAL KEY FOR TORK DISPENSERS'],
  '555628': ['200260', T26M, 'Tork Key 200260 KEY'], '555620': ['200260', T26M, 'Tork Key 200260 KEY'],
  '559028A': ['200260', M2M, '200260 KEY FOR ALL TORK DISPENSERS'], '559020A': ['200260', M2M, '200260 KEY FOR ALL TORK DISPENSERS'],
};
// Replacement parts named in the service manual for that dispenser. [article, name, note, source, quote]
const PARTS = {
  '555020A': [['200260', 'Metal key for Tork dispensers', '', T2M, '200260 KEY METAL KEY FOR TORK DISPENSERS'], ['225550', 'T2 hood, white', 'Tork says the hood can be replaced; its tabbed pivot lines up with the notched hole when the cover is open about 45 degrees', T2M, 'T2 HOOD WHITE 225550'], ['205502', 'Elevation lock, white', 'Replaced by pressing the plastic tabs on each side to free the lock from the opening', T2M, 'ELEVATION LOCK - 205502 WHITE']],
  '555028A': [['200260', 'Metal key for Tork dispensers', '', T2M, '200260 KEY METAL KEY FOR TORK DISPENSERS'], ['225551', 'T2 hood, black', 'Tork says the hood can be replaced; its tabbed pivot lines up with the notched hole when the cover is open about 45 degrees', T2M, 'T2 HOOD BLACK 225551'], ['205503', 'Elevation lock, black', 'Replaced by pressing the plastic tabs on each side to free the lock from the opening', T2M, 'ELEVATION LOCK - 205503 BLACK']],
  '555620': [['200260', 'Tork key', '', T26M, 'Tork Key 200260 KEY'], ['200262-20', 'Tork lock assembly', 'Remove the lock retainer clip with pliers or a screwdriver, swap the lock, refit the clip', T26M, 'Insert a new lock (P/N 200262-20)'], ['225566N', 'Hood assembly, white (hood, 2 E-clips, 2 hinge pins)', '', T26M, 'Hood Assembly 225566N'], ['T26-E2WN', 'Mandrel (spindle), white', '', T26M, 'T26-E2WN Mandrel (White)']],
  '555628': [['200260', 'Tork key', '', T26M, 'Tork Key 200260 KEY'], ['200262-20', 'Tork lock assembly', 'Remove the lock retainer clip with pliers or a screwdriver, swap the lock, refit the clip', T26M, 'Insert a new lock (P/N 200262-20)'], ['225567N', 'Hood assembly, black (hood, 2 E-clips, 2 hinge pins)', '', T26M, '225567N (Black)'], ['T26-E2BN', 'Mandrel (spindle), black', '', T26M, 'T26-E2BN Mandrel (Black)']],
  '559020A': [['200260', 'Key for Tork dispensers', '', M2M, '200260 KEY FOR ALL TORK DISPENSERS'], ['225592P', 'M2 Elevation hood, white', 'Removed without tools with the cover open about 45 degrees', M2M, 'M2 ELEV HOOD (White) 225592P'], ['205502', 'Elevation lock, white', 'Press the plastic tabs on each side to free the lock; a new one snaps in', M2M, 'ELEVATION LOCK 205502 (White)'], ['225596P', 'Elevation M2 Pro assembly, white', '', M2M, 'ELEVATION M2 PRO 225596P ASSEMBLY (White)'], ['225599F', 'Torx T20 wrench', 'For the dispensing-tension adjustment. Tork says it supplies this wrench at no charge on request', M2M, 'TORX T20 WRENCH 225599F']],
  '559028A': [['200260', 'Key for Tork dispensers', '', M2M, '200260 KEY FOR ALL TORK DISPENSERS'], ['225593P', 'M2 Elevation hood, black', 'Removed without tools with the cover open about 45 degrees', M2M, 'M2 ELEV HOOD (Black) 225593P'], ['205503', 'Elevation lock, black', 'Press the plastic tabs on each side to free the lock; a new one snaps in', M2M, 'ELEVATION LOCK 205503 (Black)'], ['225597P', 'Elevation M2 Pro assembly, black', '', M2M, 'ELEVATION M2 PRO 225597P ASSEMBLY (Black)'], ['225599F', 'Torx T20 wrench', 'For the dispensing-tension adjustment. Tork says it supplies this wrench at no charge on request', M2M, 'TORX T20 WRENCH 225599F']],
};
// Wording in the same manual that backs the note shown beside a part.
const PART_NOTES = {
  [`${T2M}|225550`]: ['The hood can be replaced. There is a tabbed pivot on the hood that should be', 'cover is open approximately 45 degrees.'],
  [`${T2M}|225551`]: ['The hood can be replaced. There is a tabbed pivot on the hood that should be', 'cover is open approximately 45 degrees.'],
  [`${T2M}|205502`]: ['The lock can be replaced by pressing the plastic tabs on each side to free the lock'],
  [`${T2M}|205503`]: ['The lock can be replaced by pressing the plastic tabs on each side to free the lock'],
  [`${T26M}|200262-20`]: ['Remove the lock retainer clip with pliers or a'],
  [`${M2M}|225592P`]: ['The hood for the 559020A or 559028A can be removed without any tools. Open'],
  [`${M2M}|225593P`]: ['The hood for the 559020A or 559028A can be removed without any tools. Open'],
  [`${M2M}|205502`]: ['from the opening. A new lock can be snapped in place.'],
  [`${M2M}|205503`]: ['from the opening. A new lock can be snapped in place.'],
  [`${M2M}|225599F`]: ['Essity will provide a Torx T20 wrench (part number is 225599F) for adjusting these dispensers at no'],
};
// Installation and mounting statements. [value, source, quote]
const INSTALL = {
  '555028A': [['Mount the dispenser 27.5 in (70 cm) above the finished floor for standard access', T2M, 'Mount dispenser 27.5” (70cm) above finished floor.'], ['An installation sheet and mounting template come in the carton', T2M, 'Installation instruction sheet and mounting template are provided inside each carton.']],
  '555628': [['Mount the bottom of the dispenser 27.5 in (70 cm) above the finished floor for standard access', T26M, 'Mount the bottom of the dispenser 27.5” (70cm) above the finished floor for standard access.'], ['A full-size 11 x 17 in mounting template is in the original packaging', T26M, 'A full sized 11” x 17” copy of the mounting template is included in the original packaging.']],
  '559028A': [['Bottom of the dispenser 47.25 in (120 cm) above the finished floor for standard access', M2M, 'Bottom of towel dispenser to be located 47.25” (120cm) above finished floor.'], ['An installation sheet and mounting template come in the carton', M2M, 'Installation instruction sheet and mounting template are provided inside each carton.']],
  '552548': [['Not for outdoor or wet locations; it is not water-resistant', PSA, 'This dispenser is not suitable for installation outdoors'], ['Install where the temperature stays between 41 and 86°F (5 to 30°C)', PSA, 'temperatures between 41 and 86°F (5 – 30°C).']],
};
for (const [a, b] of [['555020A', '555028A'], ['555620', '555628'], ['559020A', '559028A'], ['552540', '552548']]) INSTALL[a] = INSTALL[b];

// ---------------------------------------------------------------- build dispensers
const LABELS = { Height: 'Height', Width: 'Width', Depth: 'Depth', Length: 'Length' };
function productBase(sku, category, aliases = []) {
  const s = P(sku); const r = s.record;
  const rec = { id: did(sku), brand: 'Tork', article: sku, aliases, category, source_url: s.url };
  rec.name = fact(clean(r.productName), pid(sku), `Product name on Tork's page for ${sku}`, `Product name: ${r.productName.trim()}`);
  return { rec, r, s };
}
const dispensers = Object.entries(D).map(([sku, cur]) => {
  const { rec, r, s } = productBase(sku, cur.cat, cur.aliases ?? []);
  const src = pid(sku);
  if (r.color[0]) rec.color = fact(r.color[0], src, `Color listed for ${sku}`, `Color: ${r.color[0]}`);
  if (r.systems.length) rec.system_label = { v: r.systems.map((x) => x.name).join('; '), ev: r.systems.map((x) => ev(src, `System Tork assigns to ${sku}`, `System: ${x.name}`)) };
  rec.system_codes = r.systems.map((x) => x.code);
  const sensor = r.keyBenefits.find((k) => k.short === 'Sensor');
  if (sensor) rec.power = fact('Sensor operated (touch-free)', src, `Tork lists a sensor for ${sku}`, `Key benefit: Sensor - ${sensor.long}`);
  else if (r.dispenserType === 'Manual') rec.power = fact('Manual', src, `Dispenser type listed for ${sku}`, 'Dispenser type: Manual');
  if (CAPACITY[sku]) rec.capacity = fact(CAPACITY[sku][0], src, `Capacity statement on Tork's page for ${sku}`, CAPACITY[sku][1]);
  const dims = r.productDataAttributes.filter((a) => LABELS[a.name]);
  if (dims.length) rec.dimensions = { v: `${dims.map((a) => `${a.name} ${a.value}`).join(', ')} (as listed by Tork)`, ev: dims.map((a) => ev(src, `${a.name} listed for ${sku}`, `Spec ${a.name}: ${a.value}`)) };
  const mat = r.productDataAttributes.find((a) => a.name === 'Material');
  if (mat) rec.material = fact(mat.value, src, `Material listed for ${sku}`, `Spec Material: ${mat.value}`);
  if (r.dispenserPlacement?.[0]) rec.mounting = fact(r.dispenserPlacement[0] === 'Wall' ? 'Wall mounted' : r.dispenserPlacement[0] === 'Counter' ? 'Countertop' : r.dispenserPlacement[0], src, `Placement listed for ${sku}`, `Dispenser placement: ${r.dispenserPlacement[0]}`);
  const lock = r.keyBenefits.find((k) => k.short === 'Lockable');
  if (lock) rec.key = fact('Lockable', src, `Tork lists ${sku} as lockable`, `Key benefit: Lockable - ${lock.long}`);
  if (KEY_PART[sku]) rec.key_part_number = fact(KEY_PART[sku][0], KEY_PART[sku][1], `Key part number in the service manual for ${sku}`, KEY_PART[sku][2]);
  if (BATTERY[sku]) {
    rec.battery = {};
    for (const k of ['type', 'quantity', 'life']) {
      const [v, sid, q, extra] = BATTERY[sku][k];
      rec.battery[k] = fact(v, sid, `Battery ${k} for ${sku}`, q, extra);
      for (const [sid2, q2] of BATTERY_EXTRA[sku]?.[k] ?? []) rec.battery[k].ev.push(ev(sid2, `Battery ${k} for ${sku} (supporting statement)`, q2));
    }
  }
  rec.indicator = INDICATOR(sku).map(([v, sid, q, extra]) => fact(v, sid, `Indicator on ${sku}`, q, extra));
  rec.installation = (INSTALL[sku] ?? []).map(([v, sid, q]) => fact(v, sid, `Installation statement for ${sku}`, q));
  // Manufacturer documents listed on the product page.
  rec.manuals = [];
  for (const d of r.productDocuments) {
    if (d.type === 'Safety Data Sheet') continue; // an EC declaration for other article numbers, not a manual
    const name = manualName(d.url);
    rec.manuals.push({ title: MANUAL_TITLES[name] ?? name, type: d.type === 'Drilling Template' ? 'Mounting template' : 'Manual', url: d.url, ev: [ev(src, `Document linked from Tork's page for ${sku}`, `Document [${d.type}]: ${d.url}`)] });
  }
  for (const d of r.downloads) if (/VIDEO/i.test(d.title)) rec.manuals.push({ title: 'Mounting instructions video', type: 'Video', url: d.url.replace(/^http:/, 'https:'), ev: [ev(src, `Video linked from Tork's page for ${sku}`, `Download [${d.title}]: ${d.url}`)] });
  rec.components = (PARTS[sku] ?? []).map(([article, name, note, sid, q]) => ({ article, name, note, kind: 'replacement-part', ev: [ev(sid, `Replacement part in the service manual for ${sku}`, q), ...(PART_NOTES[`${sid}|${article}`] ?? []).map((nq) => ev(sid, `Replacement instruction for part ${article}`, nq))] }));
  // Lifecycle
  const lc = {};
  if (r.productStatus === 'soon_to_be_discontinued') lc.status = fact('Tork says this product will be discontinued soon and is available while supplies last', src, `Status notice on Tork's page for ${sku}`, 'This product will be discontinued soon. Available while supplies last.');
  if (r.isDiscontinued) lc.status = fact('Discontinued', src, `Status on Tork's page for ${sku}`, 'Discontinued: yes');
  if (r.replacingProductIds?.length) lc.replaces = r.replacingProductIds.map((x) => ({ article: x, ev: [ev(src, `Tork's page for ${sku} says it replaces ${x}`, `This product replaces: [${x}]`)] }));
  if (r.successorProductIds?.length) lc.replaced_by = { article: r.successorProductIds[0], ev: [ev(src, `Successor named on Tork's page for ${sku}`, `Replaced by: [${r.successorProductIds[0]}]`)] };
  if (Object.keys(lc).length) rec.lifecycle = lc;
  void s;
  return rec;
});
const dById = new Map(dispensers.map((d) => [d.article, d]));

// ---------------------------------------------------------------- refills and compatibility
const refillCat = new Map();
const pairs = [];
const dropped = [];
for (const d of dispensers) {
  for (const c of P(d.article).record.compatibleProducts ?? []) {
    const rs = sources.get(pid(c));
    if (!rs) { dropped.push(`${d.article} x ${c}: no snapshot of the refill page`); continue; }
    if (!(rs.record.compatibleProducts ?? []).includes(d.article)) { dropped.push(`${d.article} x ${c}: the refill page does not list the dispenser`); continue; }
    if (rs.record.productType !== 'Refill') { dropped.push(`${d.article} x ${c}: ${c} is not a refill`); continue; }
    if (!refillCat.has(c)) refillCat.set(c, d.category);
    pairs.push([d.article, c]);
  }
}
const UNIT = { 'hand-towel-roll': 'rolls', 'hand-towel-continuous': 'packs', 'hand-towel-folded': 'packs', 'soap-sanitizer': 'bottles', centerfeed: 'rolls', 'toilet-paper': 'rolls' };
const pda = (r, re) => r.productDataAttributes.find((a) => re.test(a.name));
const refills = [...refillCat.keys()].sort().map((sku) => {
  const cat = refillCat.get(sku);
  const { rec, r } = productBase(sku, cat);
  const src = pid(sku);
  const sys = pda(r, /^System$/);
  if (sys) rec.system_label = fact(sys.value, src, `System listed for refill ${sku}`, `Spec System: ${sys.value}`);
  rec.system_codes = r.systems.map((x) => x.code);
  if (Number.isInteger(r.trP_CON) && r.trP_CON > 0 && r.trP_Pieces_formatted) {
    rec.units_per_case = fact(r.trP_CON, src, `Case (transport unit) contents for ${sku}`, `Transport unit: ${r.trP_Pieces_formatted}`);
    rec.unit_label = UNIT[cat];
  }
  const ply = pda(r, /^Ply$/);
  if (ply) rec.ply = fact(`${ply.value}-ply`, src, `Ply listed for ${sku}`, `Spec Ply: ${ply.value}`);
  rec.per_unit = [];
  const add = (v, claim, quote) => rec.per_unit.push(fact(v, src, claim, quote));
  const len = pda(r, /^Roll length$/i); if (len) add(`${len.value} per roll`, `Roll length listed for ${sku}`, `Spec ${len.name}: ${len.value}`);
  const sheets = pda(r, /^Number of sheets$/i); if (sheets) add(`${Number(sheets.value).toLocaleString('en-US')} sheets per roll`, `Sheets per roll listed for ${sku}`, `Spec ${sheets.name}: ${sheets.value}`);
  const dia = pda(r, /^Roll diameter$/i); if (dia) add(`${dia.value} roll diameter`, `Roll diameter listed for ${sku}`, `Spec ${dia.name}: ${dia.value}`);
  const bundle = pda(r, /^Sheets per bundle$/i); if (bundle) add(`${Number(bundle.value).toLocaleString('en-US')} towels per pack`, `Sheets per pack listed for ${sku}`, `Spec ${bundle.name}: ${bundle.value}`);
  if (bundle && r.trP_Pieces) add(`${Number(r.trP_Pieces).toLocaleString('en-US')} towels per case`, `Towels per case listed for ${sku}`, `Pieces per transport unit: ${r.trP_Pieces}`);
  const soapType = r.attributes.find((a) => a.code === 'soap-type'); if (soapType) add(soapType.value, `Product type listed for ${sku}`, `Attribute Type of product: ${soapType.value}`);
  const lc = {};
  if (r.productStatus === 'soon_to_be_discontinued') lc.status = fact('Tork says this product will be discontinued soon and is available while supplies last', src, `Status notice on Tork's page for ${sku}`, 'This product will be discontinued soon. Available while supplies last.');
  if (r.replacingProductIds?.length) lc.replaces = r.replacingProductIds.filter((x) => x !== sku).map((x) => ({ article: x, ev: [ev(src, `Tork's page for ${sku} says it replaces ${x}`, `This product replaces: [${x}]`)] }));
  if (lc.status || lc.replaces?.length) rec.lifecycle = lc;
  return rec;
});
const compat = pairs.map(([da, ra]) => ({
  dispenser: did(da), refill: did(ra),
  ev: [ev(pid(da), `Tork's page for dispenser ${da} lists refill ${ra} under "Works with"`, `Works with: [${ra}]`), ev(pid(ra), `Tork's page for refill ${ra} lists dispenser ${da} under "Works with"`, `Works with: [${da}]`)],
  sides: ['dispenser_page', 'refill_page'], confidence: 'both-sides',
})).sort((a, b) => a.dispenser.localeCompare(b.dispenser) || a.refill.localeCompare(b.refill));

// ---------------------------------------------------------------- accessories
const accessory = (sku, category, noteV, noteQ) => {
  const { rec } = productBase(sku, category);
  rec.note = fact(noteV, pid(sku), `What Tork says ${sku} is for`, noteQ);
  return rec;
};
const accessories = [
  accessory('351004', 'power-adapter', 'Wall-plug alternative to batteries. Tork lists it for 552540, 552548, 5511284 and 5511204', 'Compatible with 552540, 552548, 5511284, 5511204'),
  accessory('555123', 'adapter', 'For Xpress dispensers 553020, 553028, 553120 and 553128 made before 2019 with an oval mouth, so they can take compressed towels 424834 and 420590', 'compatible with H2 Elevation dispensers 553020, 553028, 553120, 553128 manufactured before 2019 that feature an oval mouth'),
];
accessories[0].lifecycle = { replaces: [{ article: '351000', ev: [ev(pid('351004'), "Tork's page for 351004 says it replaces 351000", 'This product replaces: [351000]')] }] };
accessories[0].note.ev.push(ev(pid('351004'), 'What Tork says 351004 is', 'Wall plug solution as alternative to battery use'));
accessories[1].note.ev.push(ev(pid('555123'), 'Towels the adapter is for', 'Tork Xpress Compressed Multifold Hand Towels (424834 and 420590)'));
const attach = (arts, acc, note) => { for (const a of arts) dById.get(a).components.push({ article: acc.article, name: acc.name.v, note, kind: 'accessory', ev: [...acc.note.ev] }); };
attach(['5511284', '5511204', '552548', '552540'], accessories[0], 'Wall-plug alternative to batteries. Tork says the batteries must be removed before connecting it');
dById.get('5511284').components.at(-1).ev.push(ev(H1KIT, 'Battery removal before using the AC kit', 'Batteries must be removed prior to'));
attach(['553028', '553020'], accessories[1], 'Only for dispensers made before 2019 with an oval mouth, when using compressed towels 424834 or 420590');

// ---------------------------------------------------------------- procedures (Tork's own guides and manuals)
const ART = {
  towel: A('how-to-open-and-maintain-a-paper-towel-dispenser'), nokey: A('how-to-open-a-tork-paper-hand-towel-dispenser-without-a-key'),
  tp: A('how-to-open-and-maintain-a-toilet-paper-dispenser'), coreless: A('how-to-refill-a-tork-coreless-toilet-paper-holder'),
  soap: A('how-to-open-and-refill-a-soap-dispenser'), soapInstall: A('how-to-install-a-tork-soap-dispenser'), centerfeed: A('how-to-install-and-refill-a-tork-centerfeed-dispenser'),
};
const SPRING_FIX = M('how-to-fix-a-dislodged-spring-instructions-for-xpress-countertop-dispenser');
const SPRING_NEW = M('302020-302028-302030-main-spring-replacement-instructions');
const PSMINI = M('552530-552538');
const q = (sid, quote, claim = 'Statement in Tork\'s guide') => ev(sid, claim, quote);
const MATIC_MANUAL = ['5510282', '5510202'];
const MATIC = [...MATIC_MANUAL, '5511284', '5511204'];
const PEAK = ['552528', '552520', '552538', '552530'];
const PEAK_AUTO = ['552548', '552540'];
const WALL_TOWEL = [...MATIC, ...PEAK, ...PEAK_AUTO, '553028', '553020'];
const COUNTERTOP = ['302028', '302030', '302020'];
const TP_KEYED = ['555628', '555620', '555028A', '555020A'];
const TP = ['473628', '473620', ...TP_KEYED];
const SOAP = ['581508', '581500', '571608', '571600'];
const SOAP_AUTO = ['571608', '571600'];
const M2 = ['559028A', '559020A'];
const ALL = Object.keys(D);
const procedures = [
  { id: 'lost-key', audience: 'Any Tork dispenser', topic: 'no_key', title: 'Lost key: what Tork says to do', applies_to: { dispensers: ids(...ALL.filter((x) => !COUNTERTOP.includes(x))) },
    steps: ['Try the key from another Tork dispenser in the building.', 'If you have no other Tork key, contact Tork for support.'],
    scope: 'Tork\'s guidance for any of its dispensers that lock with a key. Tork does not publish a way to open a locked dispenser without a key.',
    ev: [q(ART.tp, 'If you have lost the key for any of our dispensers, no need to worry. You can use a key from another Tork dispenser or contact us for support.'), q(ART.nokey, 'try to use the key you might have from other Tork dispensers in your facility')] },
  { id: 'do-not-force', audience: 'Paper towel dispensers', topic: 'no_key', title: 'Do not force the lock', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Do not force the lock or try to take the dispenser apart, especially the locking mechanism.', 'On a touchless (sensor) dispenser, forcing the cover can damage the sensors, and that can mean replacing the whole dispenser.'],
    scope: 'Tork\'s guidance for its paper hand towel dispensers in general.',
    ev: [q(ART.nokey, 'refrain from forcing locks or trying to disassemble your Tork paper towel dispenser or parts of your product, particularly the locking mechanism'), q(ART.nokey, 'if you try to force your way into a touchless dispenser, you could damage the sensors, which may result in you having to replace the whole dispenser')] },
  { id: 'towel-open-key', audience: 'Paper towel dispensers', topic: 'opening', title: 'Open with the key (the dispenser stays lockable)', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Insert the dispenser key into the keyhole.', 'Turn the key clockwise to open the cover.', 'To close, turn the key back to its original position.'],
    scope: 'Tork\'s guide for its paper towel dispensers in general. It does not list article numbers.',
    ev: [q(ART.towel, 'insert the dispenser key into the unit’s keyhole and turn it clockwise. To close, just turn the key back to its original position.')] },
  { id: 'towel-open-push', audience: 'Paper towel dispensers', topic: 'opening', title: 'Switch to push-button opening (no key needed afterwards)', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Insert the key into the keyhole and turn it counter-clockwise.', 'Remove the key.', 'Push in the lock to open the cover. Tork says this method both opens and unlocks the dispenser.'],
    scope: 'Tork says this method works on most of its paper towel dispensers. It leaves the dispenser unlocked.',
    ev: [q(ART.towel, 'You can also open most Tork paper towel dispensers using the built-in push button method. This will open and unlock the dispenser.'), q(ART.towel, 'insert the key into the dispenser keyhole, turn it counter-clockwise, remove the key, and push in the lock to open')] },
  { id: 'matic-feed', audience: 'Tork Matic', topic: 'loading', title: 'Towels are loaded but nothing comes out', applies_to: { dispensers: ids(...MATIC_MANUAL) },
    steps: ['Find the arrows embossed on the cassette cover. They show where the paper should be loaded.', 'Check that the towel is sitting between the rollers.', 'Push the bar to feed the paper through the mechanism.'],
    scope: 'Tork\'s guide names the Tork Matic paper hand towel dispenser for these steps. They describe pushing a bar, so they are shown for the manual version only.',
    ev: [q(ART.towel, 'Locate the arrows embossed on the cassette cover to show where the paper should be loaded. Next, make sure the paper towels are placed between the rollers. Then, push the bar to feed through the mechanism.')] },
  { id: 'matic-jam', audience: 'Tork Matic', topic: 'troubleshooting', title: 'Paper jam in a Tork Matic', applies_to: { dispensers: ids(...MATIC_MANUAL) },
    steps: ['Open the cassette cover and place your fingers on both sides of the cassette.', 'Find the raised tabs and pull the cover towards you and down.', 'Clear any paper from the dispenser.'],
    scope: 'Tork\'s guide names the Tork Matic paper hand towel dispenser for these steps.',
    ev: [q(ART.towel, 'Open the cassette cover and place your fingers on both sides of the cassette. Then, locate the raised tabs and pull the cover towards you and down. Finally, clear any paper from the dispenser.')] },
  { id: 'matic-cut', audience: 'Tork Matic', topic: 'troubleshooting', title: 'Towel not fully cut, or very little towel showing', applies_to: { dispensers: ids(...MATIC_MANUAL) },
    steps: ['Open the dispenser and check the large spring for the cylinder.', 'Check the small spring on the paper break arm.', 'If either is broken, it needs replacing. Tork says to get the part from your distributor and follow the dispenser manual.', 'If the dispenser does not work at all, Tork says the cassette needs to be replaced; contact the distributor you bought it from.'],
    scope: 'Tork\'s guide for its paper towel dispensers, in the section that names the Tork Matic. Tork notes that not every fix applies to every model.',
    ev: [q(ART.towel, 'The large spring for the cylinder'), q(ART.towel, 'The small spring on the paper break arm'), q(ART.towel, 'Once you have the replacement from your distributor, just follow the instructions in your Tork paper towel dispenser manual.'), q(ART.towel, 'the cassette will need to be replaced')] },
  { id: 'towel-model-help', audience: 'Paper towel dispensers', topic: 'troubleshooting', title: 'Find the fix for your exact model', applies_to: { dispensers: ids(...WALL_TOWEL) },
    steps: ['Scan the QR code on the dispenser with a phone. Tork links it to videos with tips for that model.'],
    scope: 'Tork\'s general guide for paper towel dispensers. Tork notes that its troubleshooting steps do not apply to every model.',
    ev: [q(ART.towel, 'scan the QR code on your dispenser with your smartphone to find helpful videos with more specific tips')] },
  { id: 'towel-dust', audience: 'Paper towel dispensers', topic: 'maintenance', title: 'Clear paper dust before it causes jams', applies_to: { dispensers: ids(...MATIC) },
    steps: ['Open the dispenser and take out the towels.', 'Clear loose paper and dust from the feed assembly with a vacuum or a soft microfiber cloth.', 'Add a mild detergent to the cloth if more cleaning is needed, then wipe dry.', 'Put the towels back, close the dispenser and wipe the outside.', 'Do this about once a year, and sooner whenever paper dust builds up.'],
    scope: 'Tork\'s general guide for its paper towel dispensers.',
    ev: [q(ART.towel, 'Clear any loose paper and dust from the feed assembly. You can do this with a vacuum or a soft microfiber cloth.'), q(ART.towel, 'dispensers should be cleaned approximately once a year even if there are no visible paper build-ups'), q(ART.towel, 'Add a mild detergent to the cloth if extra cleaning is needed.'), q(ART.towel, 'Put the paper towels back in and close the dispenser. Wipe the outside.')] },
  { id: 'peak-dust', audience: 'PeakServe dispensers', topic: 'maintenance', title: 'Cleaning a PeakServe Mini', applies_to: { dispensers: ids('552538', '552530') },
    steps: ['Dust the dispenser with a soft, lint-free cloth. Do not use abrasive materials or paper, which scratch the surface.', 'Clean with a damp cloth, or mild soap and water.', 'At least once a month, remove paper dust from inside with a vacuum or compressed air. Wear eye protection with compressed air.'],
    scope: 'From the Tork instruction manual for the PeakServe Mini 552530 and 552538.',
    ev: [q(PSMINI, 'At least once per month it is recommended to remove paper dust from inside the dispenser', 'Statement in the PeakServe Mini manual'), q(PSMINI, 'Dispensers should be dusted with a soft, lint-free cloth.', 'Statement in the PeakServe Mini manual')] },
  { id: 'psa-battery', audience: 'PeakServe Automatic', topic: 'battery', title: 'Change the batteries', applies_to: { dispensers: ids(...PEAK_AUTO) },
    steps: ['Replace the batteries when the red indicator light flashes.', 'Use four D alkaline batteries. Do not use rechargeable batteries.', 'Insert all four with the positive terminal facing left.', 'Do not mix makes, date codes, or new and used batteries.', 'Take the batteries out if the dispenser will sit unused for a long time.'],
    scope: 'From the Tork operating instructions for the PeakServe Automatic 552540 and 552548.',
    ev: [q(PSA, 'Replace batteries when red indicator light flashes.', 'Statement in the PeakServe Automatic manual'), q(PSA, 'compartment with positive terminal facing left.', 'Statement in the PeakServe Automatic manual'), q(PSA, 'Do not mix batteries from different manufacturers.', 'Statement in the PeakServe Automatic manual'), q(PSA, 'Model: 552540, 552548', 'Models the manual covers')] },
  { id: 'psa-clean', audience: 'PeakServe Automatic', topic: 'maintenance', title: 'Cleaning a PeakServe Automatic', applies_to: { dispensers: ids(...PEAK_AUTO) },
    steps: ['Dust the outside daily with a soft, lint-free cloth.', 'Clean the inside at least once a month, or when paper dust is visible, with a vacuum or compressed air.', 'Do not spray liquid or cleaners into the dispenser, and never clean it with a water jet.'],
    scope: 'From the Tork operating instructions for the PeakServe Automatic 552540 and 552548.',
    ev: [q(PSA, 'The inside of the dispenser should be cleaned at least once per month, or when paper dust is visible.', 'Statement in the PeakServe Automatic manual'), q(PSA, 'Do not spray liquid or cleaners into the dispenser.', 'Statement in the PeakServe Automatic manual')] },
  { id: 'matic-auto-adapter', audience: 'Matic Automatic', topic: 'battery', title: 'Switching between batteries and the AC adapter', applies_to: { dispensers: ids('5511284', '5511204') },
    steps: ['Remove the batteries before connecting the AC power supply.', 'To go back to batteries, follow the adapter instructions in reverse and fit four D alkaline batteries.'],
    scope: 'From the Tork manual for the AC power kit for the Matic Automatic Hand Towel Roll Dispenser (H1). Tork\'s page for the adapter names 5511284 and 5511204.',
    ev: [q(H1KIT, 'Batteries must be removed prior to', 'Statement in the AC power kit manual'), q(H1KIT, 'reverse order (four (4) D type Alkaline batteries)', 'Statement in the AC power kit manual')] },
  { id: 'countertop-open', audience: 'Xpress Countertop', topic: 'opening', title: 'Open the Xpress Countertop dispenser', applies_to: { dispensers: ids(...COUNTERTOP) },
    steps: ['Push the buttons on the top of the dispenser to release the cartridge.'],
    scope: 'From Tork\'s spring instructions for the Xpress Countertop dispenser, linked from the pages for 302020, 302028 and 302030.',
    ev: [q(SPRING_NEW, 'Open the dispenser by pushing the buttons on the top of the dispenser to release the cartridge.', 'Statement in the main spring replacement instructions')] },
  { id: 'countertop-spring', audience: 'Xpress Countertop', topic: 'troubleshooting', title: 'Dispenser looks broken out of the box: dislodged spring', applies_to: { dispensers: ids(...COUNTERTOP) },
    steps: ['Open the dispenser by pushing the buttons on top to release the cartridge.', 'If the spring has come loose, push it back into the indented area at the bottom.', 'Lay the dispenser on its side and push the green refill indicator tabs to the top.', 'Put the cartridge in, leaving room for your hand, and push each side of the spring plate behind the green refill indicator tabs.', 'Press on the cartridge: the refill indicator should move from red to green.'],
    scope: 'From Tork\'s "How to fix a dislodged spring" sheet for the Xpress Countertop dispenser. Tork says the spring or spring plate can shift in shipping.',
    ev: [q(SPRING_FIX, 'just an issue with the spring or spring plate becoming slightly dislodged in shipping', 'Statement in the dislodged spring sheet'), q(SPRING_FIX, 'To fix the dislodged spring, simply push it back into the indented area at the bottom', 'Statement in the dislodged spring sheet'), q(SPRING_FIX, 'push each side of the spring plate BEHIND the green refill indicator tabs', 'Statement in the dislodged spring sheet'), q(SPRING_FIX, 'seeing the refill indicator move from red', 'Statement in the dislodged spring sheet')] },
  { id: 'tp-open', audience: 'Toilet paper dispensers', topic: 'opening', title: 'Open with the key', applies_to: { dispensers: ids(...TP_KEYED) },
    steps: ['Find the keyhole on the dispenser.', 'Insert the key that came with the dispenser.', 'Turn it clockwise to unlock.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers. It does not list article numbers.',
    ev: [q(ART.tp, 'Locate the keyhole on your dispenser.'), q(ART.tp, 'Turn clockwise to unlock.')] },
  { id: 'coreless-refill', audience: 'Coreless toilet paper dispensers', topic: 'loading', title: 'Refill a Tork coreless toilet paper dispenser', applies_to: { dispensers: ids('473628', '473620') },
    steps: ['Insert the key into the lock on the top of the unit and turn it clockwise until the cover pulls open.', 'Remove any loose pieces of toilet paper caught inside.',
      'With the dispenser fully open, find the lower spindle at the back. Swing it forward, pull it towards you and extend the mandrel.',
      'Slide a new coreless roll onto the spindle so the paper feeds from the top and hangs over the front, then push the spindle and roll up until they click into place above the existing roll.',
      'If both rolls are empty: remove the spindle, load the first roll and put the spindle in the top slot, then add the second roll below and click it into place.',
      'Push the cover up until it clicks, then insert the key and turn it counterclockwise to lock.'],
    scope: 'Tork\'s guide to refilling its coreless toilet paper holders. These are the steps it gives for vertical 2-roll and 4-roll models; it does not list article numbers.',
    ev: [q(ART.coreless, 'insert the key into the lock on the top of the unit and turn it clockwise until you can pull the cover open'), q(ART.coreless, 'For the vertical 2-roll and 4-roll models, when the dispenser is fully open, locate the lower spindle at the back of the unit. Swing it forward, pull the spindle towards you, and extend the mandrel.'), q(ART.coreless, 'Push the spindle and toilet paper roll upward until they click into place above the existing roll.'), q(ART.coreless, 'If replacing both rolls: Remove the spindle completely.'), q(ART.coreless, 'check for any loose toilet paper pieces that may have gotten stuck inside the dispenser and remove them'), q(ART.coreless, 'push the cover up until it clicks into place, then insert the key and turn it counterclockwise until the unit is locked')] },
  { id: 't2-stub', audience: 'Mini Jumbo dispenser', topic: 'loading', title: 'Using the stub-roll position', applies_to: { dispensers: ids('555028A', '555020A') },
    steps: ['Watch for the red mark printed on the back of the dispenser.', 'When the red mark is visible, move the part-used roll onto the stub-roll spindle.', 'Put a new, full roll on the main spindle.'],
    scope: 'From the Tork service and parts manual for the T2 Mini Jumbo dispenser 555020A and 555028A.',
    ev: [q(T2M, 'When the red mark printed on the back of the dispenser is visible, the roll may be moved onto the stub', 'Statement in the T2 service manual'), q(T2M, 'roll spindle and a new, full roll may be replaced on the main spindle.', 'Statement in the T2 service manual')] },
  { id: 'tp-fault', audience: 'Toilet paper dispensers', topic: 'troubleshooting', title: 'If the dispenser stops working properly', applies_to: { dispensers: ids(...TP) },
    steps: ['Open the dispenser and note the date code on the inside.', 'Call Essity, the maker of Tork, on 1-866-722-8675 and press option 6.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers. The guide gives no jam-clearing steps.',
    ev: [q(ART.tp, 'Take note of the date code on the inside of the dispenser.'), q(ART.tp, 'Call Essity at 1-866-722-8675.'), q(ART.tp, 'Press option 6.')] },
  { id: 'tp-clean', audience: 'Toilet paper dispensers', topic: 'maintenance', title: 'How often to clean inside', applies_to: { dispensers: ids(...TP) },
    steps: ['Wipe the outside daily.', 'Clean the inside weekly in heavily used restrooms, or once or twice a year where traffic is light.', 'To clean inside: open the dispenser, remove the roll, clear dust and fiber with a soft microfiber cloth (mild detergent only if needed), then close it and wipe the outside.'],
    scope: 'Tork\'s general guide for its toilet paper dispensers.',
    ev: [q(ART.tp, 'heavily used dispensers could require weekly internal cleaning, while those in slower traffic areas may only need to be cleaned on the inside once or twice a year'), q(ART.tp, 'Clear away dust and fiber residues with a soft microfiber cloth.'), q(ART.tp, 'The outside of the dispenser, on the other hand, should usually get cleaned every day.')] },
  { id: 'soap-open', audience: 'Soap dispensers', topic: 'opening', title: 'Open with the key', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Insert the Tork key into the keyhole at the top of the dispenser.', 'Turn the key clockwise.', 'Pull the front of the dispenser down.'],
    scope: 'Tork\'s guide for most of its wall-mounted soap dispensers. It does not list article numbers, and points to the mounting instructions on each product page for details on a specific dispenser.',
    ev: [q(ART.soap, 'insert your Tork key into the keyhole at the top of the dispenser, turning it clockwise. Then, just pull down the front of the dispenser.'), q(ART.soap, 'For details on opening a specific dispenser, please check the Mounting Instructions Manual available on each hand soap dispenser product page.')] },
  { id: 'soap-load', audience: 'Soap dispensers', topic: 'loading', title: 'Load a new S4 bottle', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Check the refill packaging: Tork prints the nozzle type (S1 or S4) on it.', 'Twist the S4 nozzle counterclockwise until you hear a click.', 'Load the bottle with the nozzle facing down and the label facing forward so that it sits securely.', 'Push the front cover back up and turn the Tork key counterclockwise to lock it.'],
    scope: 'Tork\'s guide for most of its wall-mounted soap dispensers. It does not list article numbers.',
    ev: [q(ART.soap, 'You can tell which type of soap nozzle you’re dealing with by simply checking on the packaging.'), q(ART.soap, 'To insert the thick S4 nozzle, you twist it counterclockwise until you hear a click.'), q(ART.soap, 'load the bottle into the dispenser with the nozzle facing down. It should sit securely in place, with the label facing forward.'), q(ART.soap, 'push the front cover back up and lock it by turning the Tork key counterclockwise')] },
  { id: 'soap-cover', audience: 'Soap dispensers', topic: 'troubleshooting', title: 'The cover will not close', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Do not force it. Tork says a cover that needs force means the refill is not seated properly.', 'Readjust the bottle so that it is properly aligned, then close the cover.'],
    scope: 'Tork\'s guide for most of its wall-mounted soap dispensers.',
    ev: [q(ART.soap, 'if it feels like you have to force the cover shut, take a moment to readjust the refill and ensure it is properly aligned')] },
  { id: 'soap-lights', audience: 'Sensor soap dispensers', topic: 'indicator', title: 'What the yellow and red lights mean', applies_to: { dispensers: ids(...SOAP_AUTO) },
    steps: ['Flashing yellow: the refill is nearly empty.', 'Steady yellow: the refill is empty.', 'Flashing red: the batteries are nearly out of charge.', 'Steady red: the batteries have no charge left.'],
    scope: 'Tork\'s guide for its soap dispensers with an Intuition sensor. The guide does not list article numbers, and Tork\'s pages for 571608 and 571600 do not use the Intuition name, so confirm against the lights on your unit.',
    ev: [q(ART.soap, 'If the indicator flashes yellow, your refill is nearly empty. Once it becomes steady yellow, it\'s completely empty'), q(ART.soap, 'A flashing red light means your sensor is nearly out of charge, and a steady red light means there is none left.')] },
  { id: 'soap-battery', audience: 'Sensor soap dispensers', topic: 'battery', title: 'Change the batteries', applies_to: { dispensers: ids(...SOAP_AUTO) },
    steps: ['Remove the dispenser\'s front panel to reach the battery section.', 'Replace the old batteries with four new C batteries.', 'Press the battery pack back in until it clicks, then close the dispenser.'],
    scope: 'Tork\'s guides for its soap dispensers with an Intuition sensor. Tork\'s product pages for 571608 and 571600 do not state a battery type, so check the marking in the battery compartment before buying.',
    ev: [q(ART.soap, 'replace the old batteries with 4 new C batteries and reseal the dispenser'), q(ART.soapInstall, 'fill the battery pack with four Type-C batteries, then press it into the dispenser until it clicks')] },
  { id: 'soap-install', audience: 'Soap dispensers', topic: 'installation', title: 'Mounting on a wall or mirror', applies_to: { dispensers: ids(...SOAP) },
    steps: ['Leave at least 6 inches of clear space between the bottom of the dispenser and anything below it.', 'If the wall has no matching holes, use the drilling template that comes with the dispenser to mark the wall and drill.', 'Line the back of the dispenser up with the template and fix it with four screws.', 'Mirror mounting with the adhesive tape: the surface must be flat, clean and dry. Press the dispenser in place for 30 seconds.'],
    scope: 'Tork\'s installation guide for its wall-mounted soap dispensers. It gives no mounting height above the floor.',
    ev: [q(ART.soapInstall, 'allow at least 6 inches of space between the bottom of the dispenser and anything below it'), q(ART.soapInstall, 'align the back of the dispenser with the template, and use a screwdriver to secure it with four screws'), q(ART.soapInstall, 'make sure that the mirror surface you chose is flat, clean, and dry'), q(ART.soapInstall, 'hold it in place for 30 seconds')] },
  { id: 'centerfeed-load', audience: 'Centerfeed dispensers', topic: 'loading', title: 'Load a roll in the M2 centerfeed dispenser', applies_to: { dispensers: ids(...M2) },
    steps: ['Remove the core from the center of the roll: find the end of the cardboard, peel the corner up and pull straight up. Tear off the first sheet attached to the core.', 'Place the roll on the towel tray inside the dispenser, feed the first sheet into the oval hole in the tray and push it down between the rollers.', 'Seat the roll on the tray, keeping the towel between the rollers, and close the cover.', 'Turn the knob on the bottom right of the dispenser clockwise to advance the paper tail.', 'Pull one sheet through from the bottom so the next towel is the right length.'],
    scope: 'From the Tork service and parts manual for the M2 centerfeed dispenser 559020A and 559028A.',
    ev: [q(M2M, 'Remove core from center of roll. Find end of cardboard, peel corner up and pull straight up.', 'Statement in the M2 service manual'), q(M2M, 'Advance paper tail through Pro assembly by turning knob on bottom right of dispenser in a', 'Statement in the M2 service manual'), q(M2M, '559020A White; 559028A Black', 'Models the manual covers')] },
  { id: 'm2-tear', audience: 'Centerfeed dispensers', topic: 'troubleshooting', title: 'Towel will not tear at the perforation', applies_to: { dispensers: ids(...M2) },
    steps: ['Check which paper is loaded. Tork says perforation strength can cause dispensing problems.', 'The dispenser is factory-set for Tork 2-ply towels. For 1-ply towels, adjust the tension: open the cover and insert a Torx T20 driver into the opening on the bottom right of the tray.', 'Hold the turn knob on the bottom of the dispenser and turn the driver about a quarter to half a turn counter-clockwise.', 'Remove the driver, reload the paper and check dispensing. The adjustment is fine, so do not overturn the screw.', 'If the screw will not adjust, you are probably not holding the turn knob: the mechanism has an anti-reverse setting and turns as a whole.'],
    scope: 'From the Tork service and parts manual for the M2 centerfeed dispenser 559020A and 559028A.',
    ev: [q(M2M, 'Problem: Towel not tearing at the perforation or Towel not tearing at all.', 'Statement in the M2 service manual'), q(M2M, 'The M2 dispenser is factory-adjusted to dispense Tork 2-ply towels.', 'Statement in the M2 service manual'), q(M2M, 'Turn approximately ¼ to ½ turn counter-clockwise,', 'Statement in the M2 service manual'), q(M2M, 'The Pro feature has an anti-reverse setting.', 'Statement in the M2 service manual')] },
  { id: 'm2-clean', audience: 'Centerfeed dispensers', topic: 'maintenance', title: 'Cleaning the M2 dispenser', applies_to: { dispensers: ids(...M2) },
    steps: ['Clean whenever paper dust builds up heavily; otherwise about once a year.', 'Open the dispenser, remove the roll and clear all paper from the Pro assembly.', 'Remove dust by vacuuming, compressed air (wear safety glasses) or a damp cloth.', 'Clean the cover with a gentle cloth and an all-purpose cleaner that is safe for plastics. Do not use paper on the cover; it can scratch the gloss surface.'],
    scope: 'From the Tork service and parts manual for the M2 centerfeed dispenser 559020A and 559028A.',
    ev: [q(M2M, 'Open the dispenser and remove the roll of paper. Clear all paper from the Pro assembly.', 'Statement in the M2 service manual'), q(M2M, 'approximately every year is a good frequency for cleanings', 'Statement in the M2 service manual')] },
  { id: 't26-lock', audience: 'Twin toilet paper dispenser', topic: 'troubleshooting', title: 'Replace a damaged lock or hood', applies_to: { dispensers: ids('555628', '555620') },
    steps: ['Lock: remove the lock retainer clip with pliers or a screwdriver and take out the old lock. Insert the new lock (part 200262-20) and refit the clip.', 'Hood: remove the E-clips from the hinge pins with pliers or a screwdriver, then remove the hinge pins. Fit the new hood, install the hinge pins and refit the E-clips.'],
    scope: 'From the Tork service and parts manual for the T26 dispenser 555620 and 555628.',
    ev: [q(T26M, 'Remove the lock retainer clip with pliers or a', 'Statement in the T26 service manual'), q(T26M, 'Insert a new lock (P/N 200262-20) and install', 'Statement in the T26 service manual'), q(T26M, 'Remove hood, replace with new hood, and', 'Statement in the T26 service manual'), q(T26M, 'T26 System: 555620 (White), 555628 (Black)', 'Models the manual covers')] },
];

// ---------------------------------------------------------------- pages and output
const pages = buildPages(ids);
if (failures.length) {
  console.error(`${failures.length} quote(s) were not found in their source. Nothing was written.\n  - ${failures.join('\n  - ')}`);
  process.exit(1);
}
const out = (name, data) => writeFileSync(path.join(ROOT, 'data', `${name}.json`), `${JSON.stringify(data, null, 2)}\n`);
out('evidence', ledger); out('dispensers', dispensers); out('refills', refills); out('accessories', accessories); out('compat', compat); out('procedures', procedures); out('pages', pages);
console.log(`evidence ${ledger.length}, dispensers ${dispensers.length}, refills ${refills.length}, compat ${compat.length}, procedures ${procedures.length}, pages ${pages.length}`);
if (dropped.length) console.log(`compatibility pairs left out (${dropped.length}):\n  ${dropped.join('\n  ')}`);
