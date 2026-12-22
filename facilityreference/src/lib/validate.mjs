// Data validation. Every rule here is build-blocking: scripts/build.mjs
// refuses to write a site when validateData() returns any error.
import { normalize } from './lookup.mjs';

export const MANUFACTURER_SOURCES = {
  Tork: { publisher: 'Tork (Essity)', urlPattern: /^https:\/\/www\.torkglobal\.com\/us\/en\//i },
};
export const PAGE_LIMIT = 25;
export const FACT_KEYS = ['name', 'color', 'system_label', 'power', 'capacity', 'dimensions', 'mounting', 'key', 'units_per_case', 'ply', 'note'];

const isFact = (x) => x && typeof x === 'object' && !Array.isArray(x) && 'v' in x;

export function validateData(db) {
  const errors = [];
  const err = (m) => errors.push(m);
  const { evidence = [], dispensers = [], refills = [], accessories = [], compat = [], procedures = [], pages = [], amazon = {} } = db;

  // --- evidence ledger -------------------------------------------------
  const ev = new Map();
  for (const e of evidence) {
    if (!/^E\d{3,}$/.test(e.id ?? '')) err(`evidence: bad id ${JSON.stringify(e.id)}`);
    if (ev.has(e.id)) err(`evidence: duplicate id ${e.id}`);
    ev.set(e.id, e);
    for (const k of ['brand', 'url', 'claim', 'accessed', 'method', 'review']) if (!e[k]) err(`evidence ${e.id}: missing ${k}`);
    const src = MANUFACTURER_SOURCES[e.brand];
    if (!src) err(`evidence ${e.id}: brand ${e.brand} has no registered manufacturer source`);
    else if (!src.urlPattern.test(e.url ?? '')) err(`evidence ${e.id}: ${e.url} is not a ${src.publisher} US page`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(e.accessed ?? '')) err(`evidence ${e.id}: accessed must be YYYY-MM-DD`);
  }
  const used = new Set();
  const checkEv = (where, list) => {
    if (!Array.isArray(list) || list.length === 0) return err(`${where}: no manufacturer evidence`);
    for (const id of list) {
      if (!ev.has(id)) err(`${where}: evidence ${id} not in ledger`);
      used.add(id);
    }
  };
  const checkFact = (where, fact) => {
    if (fact === null || fact === undefined) return; // unsupported fields stay empty
    if (!isFact(fact)) return err(`${where}: must be {v, ev} or null`);
    if (fact.v === null || fact.v === undefined || fact.v === '') return err(`${where}: empty value (use null for the whole field)`);
    checkEv(where, fact.ev);
  };
  const checkBrandEv = (where, brand, list) => {
    for (const id of list ?? []) if (ev.has(id) && ev.get(id).brand !== brand) err(`${where}: evidence ${id} is from ${ev.get(id).brand}, not ${brand}`);
  };

  // --- products --------------------------------------------------------
  const ids = new Map();
  const aliasOwner = new Map();
  const product = (kind, rec) => {
    const w = `${kind} ${rec.id}`;
    if (!rec.id || ids.has(rec.id)) err(`${w}: missing or duplicate id`);
    ids.set(rec.id, kind);
    for (const k of ['brand', 'article', 'category']) if (!rec[k]) err(`${w}: missing ${k}`);
    if (!isFact(rec.name)) err(`${w}: name must be an evidenced fact`);
    for (const a of [rec.article, ...(rec.aliases ?? [])]) {
      const k = normalize(a);
      if (!k) { err(`${w}: alias ${JSON.stringify(a)} normalises to nothing`); continue; }
      if (aliasOwner.has(k) && aliasOwner.get(k) !== rec.id) err(`${w}: alias ${a} collides with ${aliasOwner.get(k)}`);
      aliasOwner.set(k, rec.id);
    }
    for (const k of FACT_KEYS) if (k in rec) { checkFact(`${w}.${k}`, rec[k]); if (rec[k]) checkBrandEv(`${w}.${k}`, rec.brand, rec[k].ev); }
    for (const k of ['indicator', 'per_unit']) for (const [i, f] of (rec[k] ?? []).entries()) { checkFact(`${w}.${k}[${i}]`, f); }
    if (rec.battery) for (const k of ['type', 'quantity', 'life']) checkFact(`${w}.battery.${k}`, rec.battery[k]);
    for (const [i, m] of (rec.manuals ?? []).entries()) {
      if (!m.title || !m.url) err(`${w}.manuals[${i}]: title and url required`);
      checkEv(`${w}.manuals[${i}]`, m.ev);
    }
    for (const [i, c] of (rec.components ?? []).entries()) {
      if (!c.article || !c.name) err(`${w}.components[${i}]: article and name required`);
      checkEv(`${w}.components[${i}]`, c.ev);
    }
    const lc = rec.lifecycle;
    if (lc) {
      checkFact(`${w}.lifecycle.status`, lc.status);
      for (const [i, r] of (lc.replaces ?? []).entries()) { if (!r.article) err(`${w}.lifecycle.replaces[${i}]: article required`); checkEv(`${w}.lifecycle.replaces[${i}]`, r.ev); }
      if (lc.replaced_by) { if (!lc.replaced_by.article) err(`${w}.lifecycle.replaced_by: article required`); checkEv(`${w}.lifecycle.replaced_by`, lc.replaced_by.ev); }
    }
  };
  dispensers.forEach((d) => product('dispenser', d));
  refills.forEach((r) => product('refill', r));
  accessories.forEach((a) => product('accessory', a));
  for (const r of refills) {
    if (r.units_per_case && !(Number.isInteger(r.units_per_case.v) && r.units_per_case.v > 0)) err(`refill ${r.id}: units_per_case must be a positive integer`);
    if (r.units_per_case && !r.unit_label) err(`refill ${r.id}: unit_label required with units_per_case`);
  }

  // --- compatibility ---------------------------------------------------
  const seen = new Set();
  for (const row of compat) {
    const w = `compat ${row.dispenser} x ${row.refill}`;
    if (ids.get(row.dispenser) !== 'dispenser') err(`${w}: unknown dispenser`);
    if (ids.get(row.refill) !== 'refill') err(`${w}: unknown refill`);
    if (seen.has(w)) err(`${w}: duplicate row`);
    seen.add(w);
    checkEv(w, row.ev);
    if (!Array.isArray(row.sides) || row.sides.length === 0 || row.sides.some((s) => !['dispenser_page', 'refill_page'].includes(s))) err(`${w}: sides must list dispenser_page and/or refill_page`);
    if (row.basis && /system|family|infer|assum/i.test(row.basis)) err(`${w}: compatibility may not rest on a system code or an assumption`);
  }

  // --- procedures (opening, loading, troubleshooting ...) --------------
  const TOPICS = ['opening', 'no_key', 'loading', 'troubleshooting', 'battery', 'indicator', 'installation', 'maintenance'];
  const procIds = new Set();
  for (const p of procedures) {
    const w = `procedure ${p.id}`;
    if (!p.id || procIds.has(p.id)) err(`${w}: missing or duplicate id`);
    procIds.add(p.id);
    if (!TOPICS.includes(p.topic)) err(`${w}: topic ${p.topic} not allowed`);
    if (!p.title) err(`${w}: title required`);
    if (!p.scope) err(`${w}: scope (what the manufacturer says it applies to) required`);
    if (!Array.isArray(p.steps) || p.steps.length === 0) err(`${w}: steps required`);
    checkEv(w, p.ev);
    const a = p.applies_to ?? {};
    if (!(a.dispensers?.length || a.categories?.length)) err(`${w}: applies_to must name dispensers or categories`);
    for (const d of a.dispensers ?? []) if (ids.get(d) !== 'dispenser') err(`${w}: unknown dispenser ${d}`);
  }

  // --- amazon mapping --------------------------------------------------
  for (const [pid, m] of Object.entries(amazon.products ?? {})) {
    const w = `amazon ${pid}`;
    if (!ids.has(pid)) err(`${w}: unknown product`);
    if (m.status === 'verified') {
      if (!/^[A-Z0-9]{10}$/.test(m.asin ?? '')) err(`${w}: verified entry needs a 10-character ASIN`);
      for (const k of ['verified_on', 'verified_by', 'listing_title', 'pack_matches_case_quantity']) if (m[k] === undefined || m[k] === '') err(`${w}: verified entry missing ${k}`);
    } else if (m.status === 'candidate') {
      if (!m.observed_at || !m.observed_via) err(`${w}: candidate needs observed_at and observed_via`);
    } else if (m.status !== 'unverified') err(`${w}: status must be unverified, candidate or verified`);
  }
  if (amazon.links_active && !amazon.associate_tag) err('amazon: links_active requires associate_tag');

  // --- page inventory --------------------------------------------------
  const TYPES = ['home', 'brand', 'model', 'refills', 'tool-finder', 'tool-calculator', 'keys', 'systems', 'trust'];
  if (pages.length !== PAGE_LIMIT) err(`pages: launch scope is ${PAGE_LIMIT} pages, inventory has ${pages.length}`);
  const paths = new Set(); const titles = new Set(); const h1s = new Set(); const descs = new Set();
  const paged = new Set();
  for (const p of pages) {
    const w = `page ${p.path}`;
    if (!/^\/([a-z0-9-]+\/)*$/.test(p.path ?? '')) err(`${w}: path must be lower-case with a trailing slash`);
    if (paths.has(p.path)) err(`${w}: duplicate path`); paths.add(p.path);
    if (!TYPES.includes(p.type)) err(`${w}: unknown type ${p.type}`);
    for (const [k, set, min, max] of [['title', titles, 20, 65], ['description', descs, 70, 165], ['h1', h1s, 10, 90]]) {
      const v = p[k] ?? '';
      if (v.length < min || v.length > max) err(`${w}: ${k} length ${v.length} outside ${min}-${max}`);
      if (set.has(v.toLowerCase())) err(`${w}: duplicate ${k}`); set.add(v.toLowerCase());
    }
    if (p.type === 'model') {
      if (!p.dispensers?.length) err(`${w}: model page lists no dispensers`);
      if (!p.question) err(`${w}: model page needs the visitor question it answers`);
      for (const d of p.dispensers ?? []) {
        if (ids.get(d) !== 'dispenser') err(`${w}: unknown dispenser ${d}`);
        if (paged.has(d)) err(`${w}: dispenser ${d} appears on two pages`);
        paged.add(d);
      }
    }
    if (p.type === 'refills') for (const r of p.refills ?? []) if (ids.get(r) !== 'refill') err(`${w}: unknown refill ${r}`);
  }
  for (const d of dispensers) if (!paged.has(d.id)) err(`dispenser ${d.id}: not assigned to a model page (no automatic pages are generated)`);

  // --- ledger hygiene --------------------------------------------------
  for (const e of evidence) if (!used.has(e.id)) err(`evidence ${e.id}: not referenced by any field`);

  return errors;
}
