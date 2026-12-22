// Checks on the built site (dist/). `npm test` builds first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadDb } from '../scripts/lib.mjs';

const dist = path.join(ROOT, 'dist');
const db = loadDb();
const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const htmlFiles = walk(dist).filter((f) => f.endsWith('.html'));
const pagePath = (f) => '/' + path.relative(dist, path.dirname(f)).split(path.sep).join('/').replace(/^$/, '') + (path.dirname(f) === dist ? '' : '/');
const pages = new Map(htmlFiles.map((f) => [pagePath(f).replace('//', '/'), readFileSync(f, 'utf8')]));
const inventory = db.pages.map((p) => p.path).sort();
const strip = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();
const mainOf = (html) => html.match(/<main[\s\S]*<\/main>/)[0];
const bodyText = (html) => strip(mainOf(html).replace(/<section class="sources[\s\S]*?<\/section>/, '').replace(/<nav class="crumbs[\s\S]*?<\/nav>/, ''));
const attr = (html, re) => [...html.matchAll(re)].map((m) => m[1]);

test('exactly the 25 declared pages are built, and nothing else', () => {
  assert.equal(pages.size, 25);
  assert.deepEqual([...pages.keys()].sort(), inventory);
});

test('sitemap lists the same 25 URLs', () => {
  const locs = attr(readFileSync(path.join(dist, 'sitemap.xml'), 'utf8'), /<loc>https:\/\/facilityreference\.com([^<]+)<\/loc>/g).sort();
  assert.deepEqual(locs, inventory);
});

test('preview build cannot be indexed and carries no tracking', () => {
  assert.equal(JSON.parse(readFileSync(path.join(dist, 'build.json'), 'utf8')).env, 'preview');
  assert.match(readFileSync(path.join(dist, 'robots.txt'), 'utf8'), /Disallow: \//);
  for (const [p, html] of pages) {
    assert.ok(/<meta name="robots" content="noindex,nofollow">/.test(html), `${p} failed a page-level check`);
    assert.ok(!/googletagmanager|google-analytics|gtag\(|clarity\.ms|facebook\.net|plausible\.io/i.test(html), `${p} failed a page-level check`);
  }
});

test('no Amazon or affiliate link is active anywhere', () => {
  for (const f of walk(dist)) {
    const text = readFileSync(f, 'utf8');
    assert.doesNotMatch(text, /href="[^"]*(amazon\.[a-z.]+|amzn\.to|a\.co\/)/i, f);
    assert.doesNotMatch(text, /[?&]tag=[a-z0-9-]+-20/i, f);
    assert.doesNotMatch(text, /\/dp\/[A-Z0-9]{10}/, f);
    assert.doesNotMatch(text, /data-asin=/, f);
  }
});

test('each page has one h1, a unique title and description, and a correct canonical', () => {
  const seen = { title: new Set(), desc: new Set(), h1: new Set() };
  for (const [p, html] of pages) {
    const meta = db.pages.find((x) => x.path === p);
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, `${p} h1 count`);
    const title = html.match(/<title>([^<]*)<\/title>/)[1];
    const desc = html.match(/<meta name="description" content="([^"]*)">/)[1];
    const h1 = strip(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]);
    for (const [k, v] of [['title', title], ['desc', desc], ['h1', h1]]) { assert.ok(!seen[k].has(v), `${p} duplicate ${k}`); seen[k].add(v); }
    assert.equal(html.match(/<link rel="canonical" href="([^"]*)">/)[1], `https://facilityreference.com${p}`);
    assert.ok(/<html lang="en">/.test(html), `${p} failed a page-level check`);
    assert.ok(/<meta name="viewport" content="width=device-width, initial-scale=1">/.test(html), `${p} failed a page-level check`);
    assert.ok(title.length >= 20 && title.length <= 65, `${p} title length`);
    assert.equal(h1.replace(/&amp;/g, '&'), meta.h1.replace(/&/g, '&'), p);
  }
});

test('no template leakage or placeholder text in rendered pages', () => {
  for (const [p, html] of pages) {
    const text = strip(html);
    assert.doesNotMatch(text, /\bundefined\b|\bNaN\b|\[object Object\]|\bTODO\b|\bFIXME\b|lorem ipsum|\$\{/i, p);
    assert.doesNotMatch(text, /(^|[\s(:])null([\s).,;]|$)/, p);
    assert.ok(!/<(td|dd|li|p|h2|h3)[^>]*>\s*<\/\1>/.test(html), `${p} has an empty element`);
  }
});

test('internal links resolve and every page is reachable from the home page', () => {
  const links = new Map();
  for (const [p, html] of pages) {
    const hrefs = attr(html, /<a [^>]*href="(\/[^"#?]*)[^"]*"/g);
    links.set(p, hrefs);
    for (const h of hrefs) assert.ok(pages.has(h), `${p} links to missing ${h}`);
    for (const h of attr(html, /<(?:link|script) [^>]*(?:href|src)="(\/assets\/[^"]+)"/g)) assert.ok(existsSync(path.join(dist, h)), `${p} missing asset ${h}`);
    for (const h of attr(html, /<form [^>]*action="(\/[^"]*)"/g)) assert.ok(pages.has(h), `${p} form posts to missing ${h}`);
  }
  const reached = new Set(['/']); const queue = ['/'];
  while (queue.length) for (const h of links.get(queue.pop())) if (!reached.has(h)) { reached.add(h); queue.push(h); }
  assert.deepEqual([...reached].sort(), inventory, 'orphan pages');
  for (const [p] of pages) if (p !== '/') assert.ok([...links].filter(([from, hs]) => from !== p && hs.includes(p)).length >= 2, `${p} has fewer than two inbound links`);
});

test('external links go only to the manufacturer pages in the evidence ledger', () => {
  const allowed = new Set(db.evidence.map((e) => e.url));
  for (const d of [...db.dispensers]) for (const m of d.manuals ?? []) allowed.add(m.url);
  for (const [p, html] of pages) for (const h of attr(html, /<a [^>]*href="(https?:\/\/[^"]+)"/g)) {
    assert.ok(allowed.has(h.replace(/&amp;/g, '&')), `${p} links out to ${h}`);
  }
});

test('structured data parses and makes no price, rating or review claims', () => {
  for (const [p, html] of pages) {
    const blocks = attr(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    assert.ok(blocks.length >= 1, p);
    for (const b of blocks) {
      const o = JSON.parse(b);
      assert.doesNotMatch(JSON.stringify(o), /"(Offer|AggregateRating|Review|Rating)"|"price"|"availability"/, p);
    }
  }
});

test('model pages answer first, show only database matches, and are not thin', () => {
  const texts = new Map();
  for (const meta of db.pages.filter((x) => x.type === 'model')) {
    const html = pages.get(meta.path); const main = mainOf(html);
    // answer comes before everything else in the article
    const firstH2 = main.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)[1];
    assert.equal(firstH2, 'Refills that fit', `${meta.path} first section`);
    assert.ok(main.indexOf('class="answer"') < main.indexOf('id="facts-h"'), meta.path);
    // the refills shown are exactly the evidenced rows for this page's dispensers
    const expected = [...new Set(db.compat.filter((c) => meta.dispensers.includes(c.dispenser)).map((c) => db.refills.find((r) => r.id === c.refill).article))].sort();
    assert.ok(expected.length >= 1, `${meta.path} has no confirmed refill`);
    const answer = main.match(/<section class="answer"[\s\S]*?<\/section>/)[0];
    const shown = [...new Set(attr(answer, /<th scope="row"><span class="art">([^<]+)<\/span><\/th>/g))].sort();
    assert.deepEqual(shown, expected, meta.path);
    // substance: several evidenced sections and enough original text
    const sections = (main.match(/<h2 /g) ?? []).length;
    assert.ok(sections >= 5, `${meta.path} only ${sections} sections`);
    const text = bodyText(html);
    assert.ok(text.split(' ').length >= 300, `${meta.path} only ${text.split(' ').length} words`);
    assert.match(main, /<section class="sources"/, meta.path);
    assert.ok((main.match(/class="proc"/g) ?? []).length >= 1, `${meta.path} needs at least one verified procedure`);
    texts.set(meta.path, text);
  }
  // pages must not be near-copies of each other
  const shingles = (t) => { const w = t.toLowerCase().split(' '); const s = new Set(); for (let i = 0; i + 4 < w.length; i++) s.add(w.slice(i, i + 5).join(' ')); return s; };
  const sets = [...texts].map(([p, t]) => [p, shingles(t)]);
  for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) {
    const [a, b] = [sets[i][1], sets[j][1]];
    let inter = 0; for (const x of a) if (b.has(x)) inter++;
    const sim = inter / (a.size + b.size - inter);
    assert.ok(sim < 0.72, `${sets[i][0]} and ${sets[j][0]} are ${Math.round(sim * 100)}% alike`);
  }
});

test('every fact shown on a page is footnoted to the ledger', () => {
  const urls = new Set(db.evidence.map((e) => e.url));
  for (const [p, html] of pages) {
    const cites = attr(html, /<sup class="cite"><a href="#(src-\d+)"/g);
    for (const c of cites) assert.ok(html.includes(`id="${c}"`), `${p} cites missing ${c}`);
    const src = html.match(/<section class="sources[\s\S]*?<\/section>/)?.[0] ?? '';
    for (const u of attr(src, /<a href="(https:[^"]+)"/g)) assert.ok(urls.has(u), `${p} source ${u} not in ledger`);
    const type = db.pages.find((x) => x.path === p).type;
    if (['model', 'refills', 'keys', 'systems', 'tool-finder', 'tool-calculator'].includes(type)) assert.ok(cites.length > 0, `${p} shows product facts without sources`);
  }
});

test('basic accessibility: labelled inputs, captioned tables, link text, skip link', () => {
  for (const [p, html] of pages) {
    const ids = new Set(attr(html, /<label for="([^"]+)"/g));
    for (const tag of html.match(/<(input|select)[^>]*>/g) ?? []) {
      if (/type="checkbox"/.test(tag)) continue; // wrapped in its label
      const id = tag.match(/ id="([^"]+)"/)?.[1];
      assert.ok(id && ids.has(id), `${p}: ${tag} has no label`);
    }
    for (const t of html.match(/<table[\s\S]*?<\/table>/g) ?? []) { assert.match(t, /<caption>/, `${p} table caption`); assert.match(t, /<th scope="col"/, `${p} table headers`); }
    for (const a of html.match(/<a [^>]*>[\s\S]*?<\/a>/g) ?? []) assert.ok(strip(a).length > 0 || /aria-label=/.test(a), `${p} empty link`);
    assert.ok(!/<img (?![^>]*alt=)/.test(html), `${p} image without alt`);
    assert.ok(/class="skip" href="#main"/.test(html), `${p} failed a page-level check`);
    const allIds = attr(html, / id="([^"]+)"/g);
    assert.equal(new Set(allIds).size, allIds.length, `${p} duplicate id: ${allIds.filter((x, i) => allIds.indexOf(x) !== i)[0]}`);
  }
});

test('the site stays out of general educational topics already covered elsewhere', () => {
  const blocked = /\b(what is|types of|guide to|vs\.?|versus|best|top \d+|reviews?|how to choose|benefits of|c-?fold|osha|ppe)\b/i;
  for (const p of db.pages.filter((x) => !['trust', 'home'].includes(x.type))) {
    assert.doesNotMatch(p.title, blocked, `${p.path} title reads like a general article`);
    assert.doesNotMatch(p.path, /(blog|guide|article|news|best-|-vs-|review)/, p.path);
  }
});

test('browser data carries only evidenced compatibility rows', async () => {
  const data = (await import(path.join(dist, 'assets', 'data.js'))).default;
  assert.equal(data.compat.length, db.compat.length);
  for (const c of data.compat) assert.ok(c.ev.length > 0);
  assert.doesNotMatch(JSON.stringify(data), /asin/i);
});
