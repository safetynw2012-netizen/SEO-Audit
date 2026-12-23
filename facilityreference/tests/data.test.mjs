// Build-blocking data rules. Each rule is proven twice: the real data passes,
// and a deliberately broken copy is rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDb, sourceErrors } from '../scripts/lib.mjs';
import { loadSources } from '../scripts/lib-sources.mjs';
import { validateData, PAGE_LIMIT } from '../src/lib/validate.mjs';

const fresh = () => structuredClone(loadDb());
const errorsAfter = (mutate) => { const db = fresh(); mutate(db); return validateData(db); };
const has = (errs, re) => errs.some((e) => re.test(e));

test('the committed data passes every rule', () => {
  assert.deepEqual(validateData(loadDb()), []);
});

test(`launch scope is exactly ${PAGE_LIMIT} pages`, () => {
  assert.equal(loadDb().pages.length, PAGE_LIMIT);
  assert.ok(has(errorsAfter((db) => db.pages.push({ ...db.pages.at(-1), path: '/extra/', title: 'An extra page that is not in scope', h1: 'Extra page out of scope', description: 'x'.repeat(80) })), /launch scope is 25/));
  assert.ok(has(errorsAfter((db) => db.pages.pop()), /launch scope is 25/));
});

test('a fact without manufacturer evidence is rejected', () => {
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].name.ev = []; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].capacity = { v: 'Holds 800 towels', ev: [] }; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].key = { v: 'Key 200260' }; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].key_part_number = { v: '200260', ev: [] }; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].installation = [{ v: 'Mount 48 in above the floor', ev: [] }]; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].battery = { type: { v: '4 D cells', ev: ['E99999'] }, quantity: null, life: null }; }), /E99999 not in ledger/));
});

test('evidence must be a manufacturer US page', () => {
  assert.ok(has(errorsAfter((db) => { db.evidence[0].url = 'https://www.amazon.com/dp/B000000000'; }), /not a Tork \(Essity\) US page/));
  assert.ok(has(errorsAfter((db) => { db.evidence[0].url = 'https://www.torkglobal.com/gb/en/product/1'; }), /not a Tork \(Essity\) US page/));
  assert.ok(has(errorsAfter((db) => { db.evidence[0].url = 'https://www.webstaurantstore.com/tork'; }), /not a Tork \(Essity\) US page/));
  assert.ok(has(errorsAfter((db) => { db.evidence[0].brand = 'Acme'; }), /no registered manufacturer source/));
});

test('compatibility rows need evidence and may not rest on a system code', () => {
  assert.ok(has(errorsAfter((db) => { db.compat[0].ev = []; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.compat[0].basis = 'same H1 system'; }), /may not rest on a system code/));
  assert.ok(has(errorsAfter((db) => { db.compat[0].sides = []; }), /sides must list/));
  assert.ok(has(errorsAfter((db) => { db.compat.push({ ...db.compat[0] }); }), /duplicate row/));
  assert.ok(has(errorsAfter((db) => { db.compat[0].refill = 'tork-does-not-exist'; }), /unknown refill/));
});

test('procedures need steps, a stated scope and evidence', () => {
  assert.ok(has(errorsAfter((db) => { db.procedures[0].ev = []; }), /no manufacturer evidence/));
  assert.ok(has(errorsAfter((db) => { db.procedures[0].scope = ''; }), /scope/));
  assert.ok(has(errorsAfter((db) => { db.procedures[0].steps = []; }), /steps required/));
});

test('every dispenser belongs to exactly one declared page; none is generated automatically', () => {
  assert.ok(has(errorsAfter((db) => { db.dispensers.push({ ...db.dispensers[0], id: 'tork-new', article: 'NEW123', aliases: [] }); }), /not assigned to a model page/));
  assert.ok(has(errorsAfter((db) => { const m = db.pages.filter((p) => p.type === 'model'); m[1].dispensers.push(m[0].dispensers[0]); }), /appears on two pages/));
});

test('titles, descriptions and headings are unique and within length', () => {
  assert.ok(has(errorsAfter((db) => { db.pages[3].title = db.pages[2].title; }), /duplicate title/));
  assert.ok(has(errorsAfter((db) => { db.pages[3].h1 = db.pages[2].h1; }), /duplicate h1/));
  assert.ok(has(errorsAfter((db) => { db.pages[3].description = 'Too short'; }), /description length/));
});

test('aliases cannot collide across products', () => {
  assert.ok(has(errorsAfter((db) => { db.dispensers[1].aliases.push(db.dispensers[0].article); }), /collides/));
});

test('Amazon mapping: no verified ASIN without a recorded check, no active links without a tag', () => {
  const id = loadDb().refills[0].id;
  assert.ok(has(errorsAfter((db) => { db.amazon.products[id] = { status: 'verified', asin: 'B00TEST123' }; }), /verified entry missing verified_on/));
  assert.ok(has(errorsAfter((db) => { db.amazon.products[id] = { status: 'verified', asin: 'short', verified_on: '2027-01-01', verified_by: 'x', listing_title: 'x', pack_matches_case_quantity: true }; }), /10-character ASIN/));
  assert.ok(has(errorsAfter((db) => { db.amazon.links_active = true; }), /links_active requires associate_tag/));
  assert.deepEqual(Object.values(loadDb().amazon.products).filter((m) => m.status === 'verified'), [], 'no ASIN is verified yet');
  assert.equal(loadDb().amazon.links_active, false);
});

test('no unused evidence, and every ledger entry is direct-fetched and awaits or has passed independent review', () => {
  assert.ok(has(errorsAfter((db) => { db.evidence.push({ ...db.evidence[0], id: 'E9998' }); }), /E9998: not referenced/));
  for (const e of loadDb().evidence) {
    assert.equal(e.method, 'direct-fetch');
    assert.match(e.review, /^(pending-independent-review|independent-verified)$/);
  }
  assert.ok(has(errorsAfter((db) => { db.evidence[0].method = 'search-relay'; }), /method search-relay is not allowed/));
  assert.ok(has(errorsAfter((db) => { db.evidence[0].review = 'independent-verified'; }), /needs verified_by and verified_on/));
  assert.ok(has(errorsAfter((db) => { delete db.evidence[0].quote; }), /missing quote/));
});

test('a manual counts as evidence only when it sits on the manufacturer file host and a product page links it', () => {
  const i = loadDb().evidence.findIndex((e) => e.source_kind === 'manual');
  assert.ok(i >= 0);
  assert.ok(has(errorsAfter((db) => { db.evidence[i].url = 'https://example.com/manual.pdf'; }), /is not a Tork \(Essity\) manual/));
  assert.ok(has(errorsAfter((db) => { db.evidence[i].linked_from = []; }), /must be linked from a Tork \(Essity\) US product page/));
});

test('a compatibility row must quote both product pages naming each other', () => {
  assert.ok(has(errorsAfter((db) => { const row = db.compat[0]; row.ev = [row.ev[0]]; }), /no quote from the refill page naming/));
  assert.ok(has(errorsAfter((db) => { const row = db.compat[0]; row.ev = [row.ev[1]]; }), /no quote from the dispenser page naming/));
  assert.ok(has(errorsAfter((db) => { db.compat[0].ev = db.compat[1].ev; }), /no quote from/));
});

test('every quote is present in the stored copy of its manufacturer source', () => {
  assert.deepEqual(sourceErrors(loadDb()), []);
  const db = fresh();
  db.evidence[0].quote = 'Holds 9,999 towels';
  assert.ok(sourceErrors(db).some((e) => /E001: quote not found/.test(e)));
  const db2 = fresh();
  db2.evidence[0].source_sha256 = '0'.repeat(64);
  assert.ok(sourceErrors(db2).some((e) => /has changed since this entry was written/.test(e)));
  const db3 = fresh();
  db3.evidence[0].source_id = 'tork:product:0000000';
  assert.ok(sourceErrors(db3).some((e) => /no stored copy/.test(e)));
});

test('compatibility covers every pair Tork lists on both pages, and nothing else', () => {
  const sources = loadSources();
  const db = loadDb();
  const have = new Set(db.compat.map((c) => `${c.dispenser}|${c.refill}`));
  const want = new Set();
  for (const d of db.dispensers) {
    for (const r of sources.get(`tork:product:${d.article}`).record.compatibleProducts) {
      const rs = sources.get(`tork:product:${r}`);
      if (rs && rs.record.productType === 'Refill' && rs.record.compatibleProducts.includes(d.article)) want.add(`${d.id}|tork-${r.toLowerCase()}`);
    }
  }
  assert.deepEqual([...have].sort(), [...want].sort());
  assert.ok(db.compat.every((c) => c.confidence === 'both-sides'));
});
