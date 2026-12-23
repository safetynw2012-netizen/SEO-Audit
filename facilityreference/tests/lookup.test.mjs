import test from 'node:test';
import assert from 'node:assert/strict';
import { loadDb } from '../scripts/lib.mjs';
import { normalize, buildIndex, resolveAlias, search, refillsForDispenser, dispensersForRefill, sharedSupplies, relatedDispensers, casesNeeded, restockList } from '../src/lib/lookup.mjs';

const db = loadDb();
const index = buildIndex(db);
const arts = (rows, k) => rows.map((r) => r[k].article).sort();

test('model-number aliases resolve to the same product', () => {
  for (const q of ['5510282', '55 10 282', '55-10-282', 'Tork 5510282', 'tork #5510282', 'Item 5510282', ' 5510282 ']) {
    assert.deepEqual(resolveAlias(index, q), ['tork-5510282'], q);
  }
  assert.deepEqual(resolveAlias(index, '559028a'), ['tork-559028a']);
  assert.deepEqual(resolveAlias(index, '559028'), ['tork-559028a'], 'article without its suffix letter');
  assert.deepEqual(resolveAlias(index, 'mb579'), ['tork-mb579']);
  assert.deepEqual(resolveAlias(index, '0000000'), []);
  assert.equal(normalize('Tork® 55 10 282'), '5510282');
});

test('dispenser to refill returns exactly the evidenced rows', () => {
  for (const d of db.dispensers) {
    const expected = db.compat.filter((c) => c.dispenser === d.id).map((c) => c.refill).sort();
    assert.deepEqual(refillsForDispenser(index, d.id).map((r) => r.refill.id).sort(), expected, d.article);
    for (const r of refillsForDispenser(index, d.id)) assert.ok(r.ev.length > 0);
  }
  assert.deepEqual(arts(refillsForDispenser(index, 'tork-552528'), 'refill'), ['105065', '105066']);
});

test('refill to dispenser is the exact mirror of dispenser to refill', () => {
  for (const c of db.compat) {
    assert.ok(refillsForDispenser(index, c.dispenser).some((r) => r.refill.id === c.refill));
    assert.ok(dispensersForRefill(index, c.refill).some((r) => r.dispenser.id === c.dispenser));
  }
  const total = db.refills.reduce((n, r) => n + dispensersForRefill(index, r.id).length, 0);
  assert.equal(total, db.compat.length);
  assert.ok(arts(dispensersForRefill(index, 'tork-105066'), 'dispenser').includes('552538'));
});

test('compatibility is never inferred from a shared system code', () => {
  const fact = (v) => ({ v, ev: ['E001'] });
  const synthetic = {
    dispensers: [
      { id: 'a', brand: 'X', article: 'A1', category: 'c', name: fact('Dispenser A'), system_label: fact('H1') },
      { id: 'b', brand: 'X', article: 'B1', category: 'c', name: fact('Dispenser B'), system_label: fact('H1') },
    ],
    refills: [{ id: 'r', brand: 'X', article: 'R1', category: 'c', name: fact('Roll'), system_label: fact('H1') }],
    accessories: [],
    compat: [{ dispenser: 'a', refill: 'r', ev: ['E001'], sides: ['dispenser_page'] }],
  };
  const ix = buildIndex(synthetic);
  assert.equal(refillsForDispenser(ix, 'a').length, 1);
  assert.equal(refillsForDispenser(ix, 'b').length, 0, 'same system code, no listing: no match');
  assert.deepEqual(dispensersForRefill(ix, 'r').map((x) => x.dispenser.id), ['a']);
  assert.equal(sharedSupplies(ix, ['a', 'b']).all.length, 0);
});

test('a compatibility row without evidence is ignored by the engine', () => {
  const copy = structuredClone(db);
  const row = copy.compat.find((c) => c.dispenser === 'tork-552528' && c.refill === 'tork-105065');
  row.ev = [];
  assert.deepEqual(arts(refillsForDispenser(buildIndex(copy), 'tork-552528'), 'refill'), ['105066']);
});

test('shared supplies across several dispensers', () => {
  const peak = sharedSupplies(index, ['tork-552528', 'tork-552530', 'tork-552548']);
  assert.deepEqual(peak.all.map((x) => x.refill.article).sort(), ['105065', '105066']);
  const mixed = sharedSupplies(index, ['tork-552528', 'tork-581508']);
  assert.equal(mixed.all.length, 0, 'a towel dispenser and a soap dispenser share nothing');
  assert.ok(mixed.some.length > 0);
  for (const x of mixed.some) assert.equal(x.coverage, 1);
  const one = sharedSupplies(index, ['tork-555628']);
  assert.deepEqual(one.all.map((x) => x.refill.article), ['110292A']);
  assert.deepEqual(sharedSupplies(index, []).all, []);
  assert.ok(relatedDispensers(index, 'tork-552528').some((r) => r.dispenser.article === '552538'));
});

test('free search: exact, prefix and name matches', () => {
  assert.equal(search(index, '290095')[0].record.article, '290095');
  assert.equal(search(index, '290095')[0].kind, 'refill');
  assert.ok(search(index, '5525').every((h) => h.record.article.startsWith('5525')));
  assert.ok(search(index, '5525').length >= 6);
  assert.ok(search(index, 'peakserve mini').some((h) => h.record.article === '552538'));
  assert.deepEqual(search(index, 'zzzz'), []);
  assert.deepEqual(search(index, ''), []);
});

test('case quantity calculation', () => {
  assert.deepEqual(casesNeeded({ unitsPerCase: 6, dispensers: 4, unitsPerDispenserPerWeek: 1, weeks: 4 }), { unitsUsed: 16, unitsToBuy: 16, cases: 3, unitsOrdered: 18, unitsLeftOver: 2, weeksCovered: 4.5 });
  assert.equal(casesNeeded({ unitsPerCase: 6, dispensers: 4, unitsPerDispenserPerWeek: 1.5, weeks: 4 }).cases, 4, 'exact multiple is not rounded up again');
  assert.equal(casesNeeded({ unitsPerCase: 12, dispensers: 10, unitsPerDispenserPerWeek: 2, weeks: 4, onHand: 20 }).cases, 5);
  assert.equal(casesNeeded({ unitsPerCase: 6, dispensers: 2, unitsPerDispenserPerWeek: 1, weeks: 2, onHand: 10 }).cases, 0, 'stock on hand covers it');
  assert.equal(casesNeeded({ unitsPerCase: 36, dispensers: 3, unitsPerDispenserPerWeek: 0.5, weeks: 1 }).cases, 1);
  assert.equal(casesNeeded({ unitsPerCase: 6, dispensers: 0, unitsPerDispenserPerWeek: 1, weeks: 4 }).cases, 0);
  for (const bad of [{ unitsPerCase: 0 }, { unitsPerCase: -6 }, { dispensers: -1 }, { weeks: NaN }, { unitsPerDispenserPerWeek: 'abc' }, { onHand: -5 }]) {
    assert.equal(casesNeeded({ unitsPerCase: 6, dispensers: 4, unitsPerDispenserPerWeek: 1, weeks: 4, ...bad }), null, JSON.stringify(bad));
  }
  assert.equal(casesNeeded({}), null);
});

test('restock list uses manufacturer case sizes and refuses to guess', () => {
  // Every refill now has a manufacturer case size, so take one away to prove nothing is guessed.
  const noCase = structuredClone(db);
  delete noCase.refills.find((r) => r.id === 'tork-400031').units_per_case;
  const lines = restockList(buildIndex(noCase), [
    { refillId: 'tork-290095', dispensers: 6, unitsPerDispenserPerWeek: 1, weeks: 4 },
    { refillId: 'tork-110292a', dispensers: 8, unitsPerDispenserPerWeek: 3, weeks: 4 },
    { refillId: 'tork-400031', dispensers: 6, unitsPerDispenserPerWeek: 0.25, weeks: 4 },
    { refillId: 'nope', dispensers: 1, unitsPerDispenserPerWeek: 1, weeks: 1 },
  ]);
  assert.equal(lines[0].result.cases, 4);
  assert.equal(lines[1].result.cases, 3);
  assert.equal(lines[2].result, null, 'no case size on file: no number is invented');
  assert.equal(lines[3].error, 'unknown refill');
});
