// Writes the review files in deliverables/: URL inventory, evidence ledger,
// compatibility matrix and the list of fields left empty for want of evidence.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadDb, makeContext } from './lib.mjs';
import { SITE } from '../src/templates.mjs';
import { loadSources, checkQuote } from './lib-sources.mjs';

const db = loadDb();
const ctx = makeContext(db, 'preview');
const out = path.join(ROOT, 'deliverables');
mkdirSync(out, { recursive: true });
const csv = (rows) => rows.map((r) => r.map((c) => { const s = c == null ? '' : String(c); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }).join(',')).join('\n') + '\n';
const art = (id) => ctx.byId.get(id)?.article ?? id;

// ---- URL inventory
const html = new Map(db.pages.map((p) => [p.path, readFileSync(path.join(ROOT, 'dist', p.path, 'index.html'), 'utf8')]));
const text = (h) => h.match(/<main[\s\S]*<\/main>/)[0].replace(/<section class="sources[\s\S]*?<\/section>/, '').replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const inbound = new Map(db.pages.map((p) => [p.path, new Set()]));
for (const [from, h] of html) for (const m of h.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) if (m[1] !== from) inbound.get(m[1])?.add(from);
const inv = [['path', 'launch_url', 'page_type', 'title', 'title_chars', 'meta_description', 'description_chars', 'h1', 'visitor_question', 'dispenser_articles', 'refill_articles_shown', 'body_words', 'sources_cited', 'inbound_internal_links', 'preview_robots', 'in_sitemap']];
for (const p of db.pages) {
  const h = html.get(p.path);
  const refills = p.type === 'model' ? [...new Set(db.compat.filter((c) => p.dispensers.includes(c.dispenser)).map((c) => art(c.refill)))].sort() : (p.refills ?? []).map(art);
  inv.push([p.path, SITE.origin + p.path, p.type, p.title, p.title.length, p.description, p.description.length, p.h1, p.question ?? '', (p.dispensers ?? []).map(art).join(' '), refills.join(' '), text(h).split(' ').length, (h.match(/<li id="src-\d+"/g) ?? []).length, inbound.get(p.path).size, 'noindex,nofollow', 'yes']);
}
writeFileSync(path.join(out, 'url-inventory.csv'), csv(inv));

// ---- Evidence ledger, with where each entry is used
const usedBy = new Map(db.evidence.map((e) => [e.id, new Set()]));
const use = (ids, label) => { for (const id of ids ?? []) usedBy.get(id)?.add(label); };
const walk = (node, label) => {
  if (Array.isArray(node)) node.forEach((n) => walk(n, label));
  else if (node && typeof node === 'object') { if (Array.isArray(node.ev)) use(node.ev, label); for (const [k, v] of Object.entries(node)) if (k !== 'ev') walk(v, label); }
};
for (const d of db.dispensers) walk(d, `dispenser ${d.article}`);
for (const r of db.refills) walk(r, `refill ${r.article}`);
for (const a of db.accessories) walk(a, `accessory ${a.article}`);
for (const c of db.compat) use(c.ev, `fits ${art(c.dispenser)}+${art(c.refill)}`);
for (const p of db.procedures) use(p.ev, `procedure ${p.id}`);
const sources = loadSources();
const led = [['evidence_id', 'brand', 'publisher', 'source_kind', 'source_url', 'source_title', 'claim_recorded', 'exact_wording_from_source', 'wording_found_in', 'date_read', 'how_it_was_read', 'machine_check', 'review_status', 'stored_copy', 'stored_copy_sha256', 'manual_linked_from', 'note', 'used_by']];
for (const e of db.evidence) {
  const check = checkQuote(sources, e.source_id, e.quote);
  led.push([e.id, e.brand, e.publisher, e.source_kind, e.url, e.page_title, e.claim, e.quote, e.quote_in, e.accessed, e.method, check.ok ? 'quote-found' : `FAILED: ${check.why}`, e.review, e.source_file, e.source_sha256, (e.linked_from ?? []).join(' '), e.note ?? '', [...usedBy.get(e.id)].join('; ')]);
}
writeFileSync(path.join(out, 'evidence-ledger.csv'), csv(led));

// ---- Compatibility matrix
const cm = [['dispenser_article', 'dispenser_name', 'refill_article', 'refill_name', 'named_on', 'confidence', 'evidence_ids', 'source_urls', 'site_page']];
for (const c of db.compat) {
  const d = ctx.byId.get(c.dispenser); const r = ctx.byId.get(c.refill);
  cm.push([d.article, d.name.v, r.article, r.name.v, c.sides.join(' + '), c.confidence, c.ev.join(' '), c.ev.map((id) => ctx.evidence.get(id).url).join(' '), ctx.pageByDispenser.get(c.dispenser).path]);
}
writeFileSync(path.join(out, 'compatibility-matrix.csv'), csv(cm));

// ---- Fields left empty (no manufacturer evidence found)
const FIELDS = [
  ['Compatible refill SKUs', (d) => db.compat.some((c) => c.dispenser === d.id)],
  ['Replacement key part number', (d) => d.key_part_number],
  ['Battery type', (d) => d.battery?.type],
  ['Battery quantity', (d) => d.battery?.quantity],
  ['Battery life', (d) => d.battery?.life],
  ['Indicator light meanings', (d) => d.indicator?.length || db.procedures.some((p) => p.topic === 'indicator' && p.applies_to.dispensers?.includes(d.id))],
  ['Troubleshooting procedure', (d) => db.procedures.some((p) => p.topic === 'troubleshooting' && p.applies_to.dispensers?.includes(d.id))],
  ['Opening instructions', (d) => db.procedures.some((p) => p.topic === 'opening' && p.applies_to.dispensers?.includes(d.id))],
  ['Loading instructions', (d) => db.procedures.some((p) => p.topic === 'loading' && p.applies_to.dispensers?.includes(d.id))],
  ['Mounting type', (d) => d.mounting],
  ['Installation and mounting height', (d) => d.installation?.length || db.procedures.some((p) => p.topic === 'installation' && p.applies_to.dispensers?.includes(d.id))],
  ['Cleaning and upkeep', (d) => db.procedures.some((p) => p.topic === 'maintenance' && p.applies_to.dispensers?.includes(d.id))],
  ['Manufacturer manual', (d) => d.manuals?.length],
  ['Replacement parts (service manual)', (d) => d.components?.some((c) => c.kind === 'replacement-part')],
  ['Accessories', (d) => d.components?.some((c) => c.kind === 'accessory')],
  ['Discontinued / successor', (d) => d.lifecycle && (d.lifecycle.status || d.lifecycle.replaces?.length || d.lifecycle.replaced_by)],
  ['Dimensions', (d) => d.dimensions],
  ['Colour', (d) => d.color],
];
const cov = [['dispenser_article', ...FIELDS.map((f) => f[0])]];
for (const d of db.dispensers) cov.push([d.article, ...FIELDS.map(([, has]) => (has(d) ? 'evidenced' : 'EMPTY'))]);
cov.push(['dispensers with evidence', ...FIELDS.map(([, has]) => `${db.dispensers.filter((d) => has(d)).length} of ${db.dispensers.length}`)]);
writeFileSync(path.join(out, 'field-coverage.csv'), csv(cov));

// ---- Stored manufacturer sources and how many statements rest on each
const perSource = new Map();
for (const e of db.evidence) perSource.set(e.source_id, (perSource.get(e.source_id) ?? 0) + 1);
const src = [['source_id', 'kind', 'url', 'title', 'fetched_at', 'sha256_of_download', 'bytes', 'pdf_pages', 'words_in_text_layer', 'stored_copy', 'statements_cited']];
for (const s of [...sources.values()].sort((a, b) => a.id.localeCompare(b.id))) src.push([s.id, s.kind, s.url, s.title, s.fetched_at, s.sha256, s.bytes ?? '', s.pages ?? '', s.words_in_text_layer ?? '', s.file, perSource.get(s.id) ?? 0]);
writeFileSync(path.join(out, 'source-snapshots.csv'), csv(src));

console.log(`deliverables/: source-snapshots.csv (${src.length - 1}), url-inventory.csv (${inv.length - 1}), evidence-ledger.csv (${led.length - 1}), compatibility-matrix.csv (${cm.length - 1}), field-coverage.csv (${cov.length - 2} dispensers)`);
