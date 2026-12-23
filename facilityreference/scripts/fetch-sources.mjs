// Downloads the manufacturer pages and manuals named in sources/<brand>/manifest.json and
// writes the snapshots that every fact in data/ is checked against.
//
//   node scripts/fetch-sources.mjs            fetch everything in the manifest
//   node scripts/fetch-sources.mjs --only 5510282,290088
//
// Needs curl, and pdftotext/pdfinfo (poppler) for the manuals. Raw downloads are kept in
// .cache/sources/ (not committed); the snapshots record their SHA-256.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { ROOT, SOURCES_DIR, extractProductRecord, productPageText, trimRecord, htmlToText, decodeEntities } from './lib-sources.mjs';

const BRAND = 'tork';
const dir = path.join(SOURCES_DIR, BRAND);
const manifest = JSON.parse(readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
const cacheDir = path.join(ROOT, '.cache', 'sources');
for (const d of [cacheDir, path.join(dir, 'products'), path.join(dir, 'articles'), path.join(dir, 'manuals')]) mkdirSync(d, { recursive: true });
const only = process.argv.includes('--only') ? new Set(process.argv[process.argv.indexOf('--only') + 1].split(',')) : null;
const UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';
const sha = (buf) => createHash('sha256').update(buf).digest('hex');
const sleep = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function download(url, name) {
  const file = path.join(cacheDir, name);
  const out = execFileSync('curl', ['-s', '-L', '-m', '120', '-A', UA, '-o', file, '-w', '%{http_code} %{url_effective}', url], { encoding: 'utf8' });
  const [status, finalUrl] = out.trim().split(' ');
  if (status !== '200') throw new Error(`${url} returned HTTP ${status}`);
  sleep(400);
  const buf = readFileSync(file);
  return { buf, finalUrl, status: Number(status), sha256: sha(buf), bytes: buf.length, fetched_at: new Date().toISOString() };
}
const write = (kind, name, obj) => writeFileSync(path.join(dir, kind, `${name}.json`), `${JSON.stringify(obj, null, 1)}\n`);

// --- product pages ----------------------------------------------------
const manuals = new Map(); // url -> [{sku, type}]
let n = 0;
for (const p of manifest.products) {
  const want = !only || only.has(p.sku);
  let snap;
  if (want) {
    const d = download(p.url, `product-${p.sku}.html`);
    const html = d.buf.toString('utf8');
    const rec = extractProductRecord(html);
    if (!rec) throw new Error(`${p.url}: no product record found`);
    if (rec.productSku !== p.sku) throw new Error(`${p.url}: page is for ${rec.productSku}, expected ${p.sku}`);
    snap = { id: `${BRAND}:product:${p.sku}`, kind: 'product', brand: 'Tork', sku: p.sku, url: p.url, final_url: d.finalUrl, fetched_at: d.fetched_at, http_status: d.status, bytes: d.bytes, sha256: d.sha256, title: rec.productName.trim(), record: trimRecord(rec), page_text: productPageText(html) };
    write('products', p.sku, snap);
    n++;
    process.stdout.write(`product ${p.sku} ok\n`);
  } else {
    const f = path.join(dir, 'products', `${p.sku}.json`);
    if (!existsSync(f)) continue;
    snap = JSON.parse(readFileSync(f, 'utf8'));
  }
  if (p.manuals) for (const doc of snap.record.productDocuments) {
    if (!manuals.has(doc.url)) manuals.set(doc.url, []);
    if (!manuals.get(doc.url).some((x) => x.sku === p.sku && x.type === doc.type)) manuals.get(doc.url).push({ sku: p.sku, type: doc.type, product_url: p.url });
  }
}

// --- how-to articles --------------------------------------------------
for (const a of manifest.articles) {
  const slug = a.url.split('/').pop();
  if (only && !only.has(slug)) continue;
  const d = download(a.url, `article-${slug}.html`);
  const html = d.buf.toString('utf8');
  const main = html.match(/<main[\s\S]*?<\/main>/)?.[0] ?? html;
  const text = decodeEntities(main.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '').replace(/<\/(p|li|h\d|div|tr|section)>/gi, '\n').replace(/<[^>]+>/g, '')).replace(/[ \t\r]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim();
  const title = decodeEntities(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '') ?? slug).trim();
  if (text.split(/\s+/).length < 100) throw new Error(`${a.url}: article text too short (${htmlToText(html).length} chars of page text)`);
  write('articles', slug, { id: `${BRAND}:article:${slug}`, kind: 'article', brand: 'Tork', url: a.url, fetched_at: d.fetched_at, http_status: d.status, bytes: d.bytes, sha256: d.sha256, title, text });
  n++;
  process.stdout.write(`article ${slug} ok\n`);
}

// --- manuals (PDF) ----------------------------------------------------
for (const [url, linked] of [...manuals.entries()].sort()) {
  const name = path.basename(new URL(url).pathname, '.pdf');
  if (only && !only.has(name)) continue;
  const d = download(url, `${name}.pdf`);
  const pdf = path.join(cacheDir, `${name}.pdf`);
  const text = execFileSync('pdftotext', ['-layout', pdf, '-'], { encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] });
  const pages = Number(execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/^Pages:\s+(\d+)/m)?.[1] ?? 0);
  write('manuals', name, { id: `${BRAND}:manual:${name}`, kind: 'manual', brand: 'Tork', url, fetched_at: d.fetched_at, http_status: d.status, bytes: d.bytes, sha256: d.sha256, pages, words_in_text_layer: text.split(/\s+/).filter(Boolean).length, linked_from: linked, title: name, text });
  n++;
  process.stdout.write(`manual ${name} ok (${pages} pages)\n`);
}
process.stdout.write(`${n} snapshots written to sources/${BRAND}/\n`);
