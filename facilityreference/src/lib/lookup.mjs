// Lookup engine shared by the build, the tests and the browser.
// Pure functions over plain data; no DOM, no Node APIs.
//
// Compatibility comes ONLY from explicit rows in compat (each row carries
// manufacturer evidence). Nothing here infers a match from a system code,
// a product family or a name.

/** Normalise a model / article number or free text for matching. */
export function normalize(input) {
  return String(input ?? '')
    .toUpperCase()
    .replace(/[®™©]/g, '')
    .replace(/\b(TORK|ESSITY|ITEM|ARTICLE|ART|MODEL|NO|NUMBER|SKU)\b\.?/g, ' ')
    .replace(/[^A-Z0-9]+/g, '');
}

function tokens(input) {
  return String(input ?? '')
    .toLowerCase()
    .replace(/[®™©]/g, '')
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length > 1);
}

const fv = (fact) => (fact && typeof fact === 'object' && 'v' in fact ? fact.v : fact ?? null);

/**
 * Build an index over the database.
 * data = { dispensers, refills, compat, accessories }
 */
export function buildIndex(data) {
  const entities = new Map(); // id -> { kind, record }
  const alias = new Map(); // normalised alias -> Set(id)
  const add = (key, id) => {
    const k = normalize(key);
    if (!k) return;
    if (!alias.has(k)) alias.set(k, new Set());
    alias.get(k).add(id);
  };
  const kinds = { dispensers: 'dispenser', refills: 'refill', accessories: 'accessory' };
  for (const [key, kind] of Object.entries(kinds)) {
    for (const rec of data[key] ?? []) {
      entities.set(rec.id, { kind, record: rec });
      add(rec.article, rec.id);
      for (const a of rec.aliases ?? []) add(a, rec.id);
    }
  }
  const byDispenser = new Map();
  const byRefill = new Map();
  for (const row of data.compat ?? []) {
    if (!entities.has(row.dispenser) || !entities.has(row.refill)) continue;
    if (!Array.isArray(row.ev) || row.ev.length === 0) continue; // never use an unevidenced row
    if (!byDispenser.has(row.dispenser)) byDispenser.set(row.dispenser, []);
    if (!byRefill.has(row.refill)) byRefill.set(row.refill, []);
    byDispenser.get(row.dispenser).push(row);
    byRefill.get(row.refill).push(row);
  }
  return { entities, alias, byDispenser, byRefill };
}

export function getEntity(index, id) {
  return index.entities.get(id) ?? null;
}

/** Exact lookup by article number or alias. Returns entity ids. */
export function resolveAlias(index, query) {
  const k = normalize(query);
  return k && index.alias.has(k) ? [...index.alias.get(k)] : [];
}

/**
 * Free search: exact alias first, then alias prefix, then name words.
 * Returns [{ id, kind, record, match: 'exact'|'prefix'|'name', score }]
 */
export function search(index, query, { limit = 12 } = {}) {
  const out = new Map();
  const put = (id, match, score) => {
    const cur = out.get(id);
    if (!cur || cur.score < score) {
      const e = index.entities.get(id);
      out.set(id, { id, kind: e.kind, record: e.record, match, score });
    }
  };
  const k = normalize(query);
  if (!k) return [];
  for (const id of resolveAlias(index, query)) put(id, 'exact', 100);
  if (k.length >= 3) {
    for (const [a, ids] of index.alias) {
      if (a !== k && a.startsWith(k)) for (const id of ids) put(id, 'prefix', 60 - Math.min(20, a.length - k.length));
    }
  }
  const q = tokens(query);
  if (q.length) {
    for (const [id, e] of index.entities) {
      const hay = new Set(tokens(`${e.record.brand ?? ''} ${fv(e.record.name) ?? ''} ${fv(e.record.color) ?? ''} ${fv(e.record.system_label) ?? ''}`));
      const hits = q.filter((t) => hay.has(t)).length;
      if (hits === q.length) put(id, 'name', 30 + Math.min(10, hits));
    }
  }
  return [...out.values()].sort((a, b) => b.score - a.score || a.record.article.localeCompare(b.record.article)).slice(0, limit);
}

/** Dispenser -> refills the manufacturer lists for it. */
export function refillsForDispenser(index, dispenserId) {
  return (index.byDispenser.get(dispenserId) ?? []).map((row) => ({
    refill: index.entities.get(row.refill).record,
    ev: row.ev,
    sides: row.sides ?? [],
  }));
}

/** Refill -> dispensers the manufacturer lists it for. */
export function dispensersForRefill(index, refillId) {
  return (index.byRefill.get(refillId) ?? []).map((row) => ({
    dispenser: index.entities.get(row.dispenser).record,
    ev: row.ev,
    sides: row.sides ?? [],
  }));
}

/**
 * Supplies shared across several dispensers.
 * Returns { all: refills listed for every selected dispenser,
 *           some: refills listed for part of the selection with coverage }.
 */
export function sharedSupplies(index, dispenserIds) {
  const ids = [...new Set(dispenserIds)].filter((id) => index.entities.get(id)?.kind === 'dispenser');
  const count = new Map();
  for (const id of ids) {
    for (const { refill } of refillsForDispenser(index, id)) {
      if (!count.has(refill.id)) count.set(refill.id, []);
      count.get(refill.id).push(id);
    }
  }
  const all = [];
  const some = [];
  for (const [rid, fits] of count) {
    const item = { refill: index.entities.get(rid).record, fits, coverage: fits.length, of: ids.length };
    (ids.length > 0 && fits.length === ids.length ? all : some).push(item);
  }
  const order = (a, b) => b.coverage - a.coverage || a.refill.article.localeCompare(b.refill.article);
  return { all: all.sort(order), some: some.sort(order) };
}

/** Other dispensers that take at least one of the same refills. */
export function relatedDispensers(index, dispenserId) {
  const mine = new Set(refillsForDispenser(index, dispenserId).map((r) => r.refill.id));
  const rel = new Map();
  for (const rid of mine) {
    for (const { dispenser } of dispensersForRefill(index, rid)) {
      if (dispenser.id === dispenserId) continue;
      if (!rel.has(dispenser.id)) rel.set(dispenser.id, { dispenser, shared: [] });
      rel.get(dispenser.id).shared.push(rid);
    }
  }
  return [...rel.values()].sort((a, b) => b.shared.length - a.shared.length || a.dispenser.article.localeCompare(b.dispenser.article));
}

/**
 * Case quantity calculation.
 *   unitsPerCase            rolls / packs / bottles in one case (manufacturer figure)
 *   dispensers              how many dispensers are being stocked
 *   unitsPerDispenserPerWeek refills one dispenser goes through per week
 *   weeks                   period to cover
 *   onHand                  units already in the store room
 * Returns null when an input is missing or invalid (never guesses).
 */
export function casesNeeded({ unitsPerCase, dispensers, unitsPerDispenserPerWeek, weeks, onHand = 0 }) {
  const n = [unitsPerCase, dispensers, unitsPerDispenserPerWeek, weeks, onHand].map(Number);
  if (n.some((x) => !Number.isFinite(x))) return null;
  const [upc, d, rate, w, have] = n;
  if (upc <= 0 || d < 0 || rate < 0 || w < 0 || have < 0) return null;
  const unitsUsed = d * rate * w;
  const unitsToBuy = Math.max(0, unitsUsed - have);
  const cases = Math.max(0, Math.ceil(unitsToBuy / upc - 1e-9)) + 0;
  return {
    unitsUsed: round2(unitsUsed),
    unitsToBuy: round2(unitsToBuy),
    cases,
    unitsOrdered: cases * upc,
    unitsLeftOver: round2(cases * upc - unitsToBuy),
    weeksCovered: d * rate > 0 ? round2((cases * upc + have) / (d * rate)) : null,
  };
}
const round2 = (x) => Math.round(x * 100) / 100;

/**
 * Restock list for a set of lines: [{ refillId, dispensers, unitsPerDispenserPerWeek, weeks, onHand }]
 * Lines whose refill has no manufacturer case quantity are returned with cases = null.
 */
export function restockList(index, lines) {
  return lines.map((line) => {
    const e = index.entities.get(line.refillId);
    if (!e || e.kind !== 'refill') return { ...line, error: 'unknown refill' };
    const upc = fv(e.record.units_per_case);
    const calc = upc ? casesNeeded({ ...line, unitsPerCase: upc }) : null;
    return { refill: e.record, unitsPerCase: upc ?? null, ...line, result: calc };
  });
}
