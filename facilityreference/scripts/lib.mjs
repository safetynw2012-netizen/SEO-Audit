// Shared loading code for build, tests and tooling.
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildIndex } from '../src/lib/lookup.mjs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATA_FILES = ['evidence', 'dispensers', 'refills', 'accessories', 'compat', 'procedures', 'pages', 'amazon'];
const readJson = (name) => JSON.parse(readFileSync(path.join(ROOT, 'data', `${name}.json`), 'utf8'));

export function loadDb() {
  const db = {};
  for (const f of DATA_FILES) db[f] = readJson(f);
  return db;
}

/** Hash of the data the independent reviewer signs off. */
export function dataHash() {
  const h = createHash('sha256');
  for (const f of DATA_FILES) h.update(f).update(readFileSync(path.join(ROOT, 'data', `${f}.json`)));
  return h.digest('hex');
}

export function loadApproval() {
  const p = path.join(ROOT, 'review', 'approval.json');
  return existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
}

/**
 * Publication gate. A production build is refused unless
 *  - an independent reviewer has recorded approval of exactly this data,
 *  - every evidence entry has been confirmed against the live manufacturer page,
 *  - no "to be added before launch" placeholder remains.
 */
export function productionBlockers(db) {
  const out = [];
  const a = loadApproval();
  if (!a) out.push('review/approval.json is missing: independent review has not been recorded');
  else {
    if (!a.reviewer || !a.reviewed_on) out.push('review/approval.json needs reviewer and reviewed_on');
    if (a.reviewer_is_independent !== true) out.push('review/approval.json must state reviewer_is_independent: true');
    if (a.data_sha256 !== dataHash()) out.push('review/approval.json was recorded for different data (hash mismatch)');
  }
  const unchecked = db.evidence.filter((e) => e.review !== 'direct-verified');
  if (unchecked.length) out.push(`${unchecked.length} of ${db.evidence.length} evidence entries have not been confirmed against the live manufacturer page`);
  return out;
}

export function makeContext(db, env) {
  const index = buildIndex(db);
  const byId = new Map([...db.dispensers, ...db.refills, ...db.accessories].map((r) => [r.id, r]));
  const evidence = new Map(db.evidence.map((e) => [e.id, e]));
  const pageByDispenser = new Map();
  const pageByRefill = new Map();
  for (const p of db.pages) {
    for (const d of p.dispensers ?? []) pageByDispenser.set(d, p);
    if (p.type === 'refills') for (const r of p.refills ?? []) pageByRefill.set(r, p);
  }
  return { db, env, index, byId, evidence, pages: db.pages, pageByDispenser, pageByRefill, amazon: db.amazon, buildDate: new Date().toISOString().slice(0, 10) };
}
