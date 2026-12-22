// Build-blocking data rules. Each rule is proven twice: the real data passes,
// and a deliberately broken copy is rejected.
import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDb } from '../scripts/lib.mjs';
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
  assert.ok(has(errorsAfter((db) => { db.dispensers[0].battery = { type: { v: '4 D cells', ev: ['E999'] }, quantity: null, life: null }; }), /E999 not in ledger/));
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

test('no unused evidence, and every ledger entry awaits or has passed a direct check', () => {
  assert.ok(has(errorsAfter((db) => { db.evidence.push({ ...db.evidence[0], id: 'E998' }); }), /E998: not referenced/));
  for (const e of loadDb().evidence) assert.match(e.review, /^(pending-direct-check|direct-verified)$/);
});
