// Publication gate and affiliate-link gate.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadDb, makeContext, productionBlockers } from '../scripts/lib.mjs';
import { buyControl, renderModel } from '../src/templates.mjs';

test('a production build is refused until independent review is recorded', () => {
  const before = readFileSync(path.join(ROOT, 'dist', 'build.json'), 'utf8');
  const r = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: ROOT, env: { ...process.env, SITE_ENV: 'production' }, encoding: 'utf8' });
  assert.equal(r.status, 2);
  assert.match(r.stderr, /PRODUCTION BUILD REFUSED/);
  assert.match(r.stderr, /independent review has not been recorded|hash mismatch/);
  assert.equal(readFileSync(path.join(ROOT, 'dist', 'build.json'), 'utf8'), before, 'the refused build must not touch dist/');
});

test('the gate lists unverified evidence as a blocker', () => {
  const blockers = productionBlockers(loadDb());
  assert.ok(blockers.some((b) => /have not been confirmed against the live manufacturer page/.test(b)));
});

test('a buy link renders only for a verified ASIN with links switched on', () => {
  const db = loadDb();
  const refill = db.refills[0];
  const ctx = makeContext(db, 'preview');
  assert.match(buyControl(ctx, refill), /data-affiliate="pending"/);
  assert.doesNotMatch(buyControl(ctx, refill), /href=/);
  assert.equal(buyControl(makeContext(db, 'production'), refill), '', 'production shows nothing rather than a placeholder');

  const verified = { status: 'verified', asin: 'B0TESTASIN', verified_on: '2027-01-05', verified_by: 'reviewer', listing_title: 't', pack_matches_case_quantity: true };
  for (const [amazon, expectLink] of [
    [{ associate_tag: 'example-20', links_active: true, products: { [refill.id]: verified } }, true],
    [{ associate_tag: 'example-20', links_active: false, products: { [refill.id]: verified } }, false],
    [{ associate_tag: null, links_active: true, products: { [refill.id]: verified } }, false],
    [{ associate_tag: 'example-20', links_active: true, products: { [refill.id]: { status: 'candidate', asin: 'B0TESTASIN' } } }, false],
    [{ associate_tag: 'example-20', links_active: true, products: {} }, false],
  ]) {
    const html = buyControl({ ...ctx, amazon }, refill);
    assert.equal(/href="https:\/\/www\.amazon\.com\/dp\/B0TESTASIN\?tag=example-20"/.test(html), expectLink, JSON.stringify(amazon));
    if (expectLink) assert.match(html, /rel="sponsored nofollow noopener"/);
  }
});

test('a field with no evidence is not rendered', () => {
  const db = loadDb();
  const page = db.pages.find((p) => p.path === '/tork/peakserve-continuous-hand-towel-dispenser/');
  const html = renderModel(makeContext(db, 'preview'), page);
  assert.doesNotMatch(html, /<dt>Batteries<\/dt>/, 'no battery fact on file for the manual PeakServe');
  assert.doesNotMatch(html, /<dt>Lock and key<\/dt>/);
  assert.doesNotMatch(html, /id="docs-h"/, 'no manuals on file');
});
