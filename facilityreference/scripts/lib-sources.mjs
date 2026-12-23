// Manufacturer source snapshots: parsing, loading and quote checking.
//
// sources/<brand>/ holds what was read from the manufacturer on a stated date:
//   products/<SKU>.json   the product record embedded in the manufacturer's product page,
//                         plus the visible text of that page
//   articles/<slug>.json  the text of a manufacturer how-to article
//   manuals/<name>.json   the text layer of a manufacturer PDF manual
// Every evidence entry in data/evidence.json carries a verbatim quote and the id of the
// snapshot it was read from. checkQuote() confirms the quote is really in that snapshot.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCES_DIR = path.join(ROOT, 'sources');

// ---------------------------------------------------------------- text helpers
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', reg: '®', trade: '™', copy: '©', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', hellip: '…', deg: '°' };
export const decodeEntities = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);

/** Normal form used when looking for a quote: case, spacing, trademark signs and curly punctuation are ignored. */
export const norm = (s) => String(s ?? '')
  .normalize('NFKC')
  .replace(/[®™©]/g, '')
  .replace(/[‘’‚′]/g, "'")
  .replace(/[“”„″]/g, '"')
  .replace(/[‐‑‒–—−]/g, '-')
  .replace(/\s+/g, ' ')
  .trim()
  .toLowerCase();

export function htmlToText(html) {
  const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '');
  return decodeEntities(body.replace(/<[^>]+>/g, '\n')).replace(/[ \t\r]+/g, ' ').replace(/\n\s*\n+/g, '\n').replace(/^ +| +$/gm, '');
}

// ---------------------------------------------------------------- product pages
/** The product record the manufacturer's page embeds for its own rendering. */
export function extractProductRecord(html) {
  const chunks = [...html.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)].map((m) => JSON.parse(`"${m[1]}"`));
  const data = chunks.join('');
  const matchObject = (start) => {
    let depth = 0; let inStr = false;
    for (let i = start; i < data.length; i++) {
      const c = data[i];
      if (inStr) { if (c === '\\') i++; else if (c === '"') inStr = false; continue; }
      if (c === '"') inStr = true;
      else if (c === '{') depth++;
      else if (c === '}') { depth--; if (depth === 0) return data.slice(start, i + 1); }
    }
    return null;
  };
  let from = 0;
  for (;;) {
    const at = data.indexOf('"productSku":"', from);
    if (at < 0) return null;
    from = at + 1;
    let depth = 0;
    for (let j = at; j >= 0; j--) {
      const c = data[j];
      if (c === '}') depth++;
      else if (c === '{') {
        if (depth === 0) {
          const raw = matchObject(j);
          if (raw) { try { const o = JSON.parse(raw); if (o.productName && 'compatibleProducts' in o) return o; } catch { /* keep looking */ } }
          break;
        }
        depth--;
      }
    }
  }
}

/** Visible text of the product section of the page (between the breadcrumb and the related-products strip). */
export function productPageText(html) {
  const t = htmlToText(html);
  const a = t.lastIndexOf('\nBack\nHome\n');
  let b = t.indexOf('You might also be interested in', a);
  if (b < 0) b = t.indexOf('\nWhat we offer\n', a);
  return t.slice(a < 0 ? 0 : a, b < 0 ? undefined : b).trim();
}

const KEEP = ['productSku', 'productName', 'productType', 'brand', 'category', 'subCategory', 'variants', 'successorProductIds', 'replacingProductIds', 'isDiscontinued', 'productStatus', 'localStatus', 'validFrom', 'description', 'uniqueSellingPoints', 'references', 'systemName', 'systemCode', 'quality', 'designLine', 'dispenserType', 'dispenserPlacement', 'dispenserSize', 'compatibleProducts', 'coN_Pieces', 'coN_PackagingMaterial', 'trP_Pieces', 'trP_CON', 'trP_Pieces_formatted', 'trP_PackagingMaterial', 'paL_TRP', 'productPDPURL', 'formattedAttribute'];
export function trimRecord(r) {
  const o = {};
  for (const k of KEEP) if (r[k] !== undefined) o[k] = r[k];
  o.color = (r.color ?? []).map((c) => c.name);
  o.systems = (r.systems ?? []).map((s) => ({ code: s.code, name: s.name }));
  o.keyBenefits = (r.keyBenefits ?? []).map((k) => ({ short: k.shortDescription, long: k.longDescription }));
  o.specialDemands = (r.specialDemands ?? []).map((k) => ({ code: k.code, description: k.description }));
  o.productDataAttributes = (r.productDataAttributes ?? []).map((a) => ({ name: a.name, value: a.value }));
  o.attributes = (r.attributes ?? []).map((a) => ({ code: a.code, name: a.name, unit: a.unit, value: a.value }));
  o.productDocuments = (r.productDocuments ?? []).map((d) => ({ type: d.productDocumentType, url: d.original }));
  o.downloads = (r.downloads ?? []).map((d) => ({ title: d.title, url: d.link }));
  return o;
}

/** One plain statement per line, so a quote can be checked against the record the way a person reads the page. */
export function flattenRecord(r) {
  const L = [];
  const add = (label, v) => { if (v !== null && v !== undefined && String(v).trim() !== '') L.push(`${label}: ${String(v).replace(/\s+/g, ' ').trim()}`); };
  add('Product name', r.productName); add('Article number', r.productSku); add('Product type', r.productType);
  for (const c of r.color ?? []) add('Color', c);
  for (const s of r.systems ?? []) { add('System', s.name); add('System code', `[${s.code}]`); }
  add('Design line', r.designLine); add('Dispenser type', r.dispenserType);
  for (const p of r.dispenserPlacement ?? []) add('Dispenser placement', p);
  for (const a of r.productDataAttributes ?? []) add(`Spec ${a.name}`, a.value);
  for (const a of r.attributes ?? []) add(`Attribute ${a.name}`, `${a.value}${a.unit ? ` ${a.unit}` : ''}`);
  for (const c of r.compatibleProducts ?? []) add('Works with', `[${c}]`);
  for (const c of r.replacingProductIds ?? []) add('This product replaces', `[${c}]`);
  for (const c of r.successorProductIds ?? []) add('Replaced by', `[${c}]`);
  add('Discontinued', r.isDiscontinued === true ? 'yes' : r.isDiscontinued === false ? 'no' : null);
  add('Product status', r.productStatus);
  for (const k of r.keyBenefits ?? []) add('Key benefit', `${k.short} - ${k.long}`);
  for (const k of r.specialDemands ?? []) add('Certification', `${k.code} - ${k.description}`);
  for (const u of r.uniqueSellingPoints ?? []) add('Selling point', u);
  for (const u of r.references ?? []) add('Footnote', u);
  add('Description', r.description);
  add('Pieces per consumer unit', r.coN_Pieces); add('Consumer unit packaging', r.coN_PackagingMaterial);
  add('Consumer units per transport unit', r.trP_CON); add('Pieces per transport unit', r.trP_Pieces); add('Transport unit', r.trP_Pieces_formatted);
  add('Transport unit packaging', r.trP_PackagingMaterial);
  for (const d of r.productDocuments ?? []) add(`Document [${d.type}]`, d.url);
  for (const d of r.downloads ?? []) add(`Download [${d.title}]`, d.url);
  return L;
}

// ---------------------------------------------------------------- loading
let cache = null;
/** Map of source id -> snapshot, with `search` holding the normalised text quotes are looked up in. */
export function loadSources() {
  if (cache) return cache;
  const out = new Map();
  if (!existsSync(SOURCES_DIR)) return (cache = out);
  for (const brand of readdirSync(SOURCES_DIR)) {
    const dir = path.join(SOURCES_DIR, brand);
    for (const kind of ['products', 'articles', 'manuals']) {
      const kd = path.join(dir, kind);
      if (!existsSync(kd)) continue;
      for (const f of readdirSync(kd).filter((x) => x.endsWith('.json')).sort()) {
        const s = JSON.parse(readFileSync(path.join(kd, f), 'utf8'));
        s.file = path.posix.join('sources', brand, kind, f);
        const text = kind === 'products' ? `${s.page_text}\n${flattenRecord(s.record).join('\n')}` : s.text;
        s.search = norm(text);
        if (kind === 'products') s.searchVisible = norm(s.page_text);
        out.set(s.id, s);
      }
    }
  }
  return (cache = out);
}

/** True when the quote appears in the snapshot it claims to come from. */
export function checkQuote(sources, sourceId, quote) {
  const s = sources.get(sourceId);
  if (!s) return { ok: false, why: `source ${sourceId} has no snapshot` };
  const q = norm(quote);
  if (q.length < 3) return { ok: false, why: 'quote too short to check' };
  if (!s.search.includes(q)) return { ok: false, why: `quote not found in ${s.file}` };
  // Where it was found: the visible page text, the product record embedded in the page, or a PDF text layer.
  const where = s.kind === 'manual' ? 'pdf-text' : s.kind === 'product' && !s.searchVisible.includes(q) ? 'product-record' : 'page-text';
  return { ok: true, where };
}
