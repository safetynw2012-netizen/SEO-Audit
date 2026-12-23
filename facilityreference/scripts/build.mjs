// Static build. Usage: node scripts/build.mjs            (preview: noindex, links inactive)
//                      SITE_ENV=production node scripts/build.mjs   (refused until review is recorded)
import { mkdirSync, writeFileSync, rmSync, copyFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, loadDb, makeContext, productionBlockers, dataHash, sourceErrors } from './lib.mjs';
import { validateData } from '../src/lib/validate.mjs';
import { RENDERERS, SITE } from '../src/templates.mjs';

const env = process.env.SITE_ENV === 'production' ? 'production' : 'preview';
const db = loadDb();

const errors = [...validateData(db), ...sourceErrors(db)];
if (errors.length) {
  console.error(`BUILD BLOCKED: ${errors.length} data error(s)`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
if (env === 'production') {
  const blockers = productionBlockers(db);
  if (blockers.length) {
    console.error('PRODUCTION BUILD REFUSED:');
    for (const b of blockers) console.error('  - ' + b);
    process.exit(2);
  }
}

const ctx = makeContext(db, env);
const dist = path.join(ROOT, 'dist');
rmSync(dist, { recursive: true, force: true });
mkdirSync(path.join(dist, 'assets'), { recursive: true });

const written = [];
for (const page of db.pages) {
  const render = RENDERERS[page.type];
  const html = render(ctx, page);
  if (env === 'production' && /data-pending=/.test(html)) {
    console.error(`PRODUCTION BUILD REFUSED: ${page.path} still has a "to be added before launch" placeholder`);
    process.exit(2);
  }
  const file = path.join(dist, page.path, 'index.html');
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, html);
  written.push(page.path);
}

// Assets
for (const f of ['site.css', 'app.js']) copyFileSync(path.join(ROOT, 'src', 'assets', f), path.join(dist, 'assets', f));
copyFileSync(path.join(ROOT, 'src', 'lib', 'lookup.mjs'), path.join(dist, 'assets', 'lookup.mjs'));

// Browser data: only what the tools need, and only evidenced compat rows.
const slim = (r) => ({ id: r.id, brand: r.brand, article: r.article, aliases: r.aliases ?? [], category: r.category, name: { v: r.name.v }, color: r.color ? { v: r.color.v } : null, system_label: r.system_label ? { v: r.system_label.v } : null });
const browserData = {
  dispensers: db.dispensers.map((d) => ({ ...slim(d), page: ctx.pageByDispenser.get(d.id)?.path ?? null })),
  refills: db.refills.map((r) => ({ ...slim(r), units_per_case: r.units_per_case ? { v: r.units_per_case.v } : null, unit_label: r.unit_label ?? null, per_unit: (r.per_unit ?? []).map((f) => ({ v: f.v })), page: ctx.pageByRefill.get(r.id)?.path ?? null })),
  accessories: db.accessories.map((a) => slim(a)),
  compat: db.compat.map((c) => ({ dispenser: c.dispenser, refill: c.refill, ev: c.ev, sides: c.sides })),
};
writeFileSync(path.join(dist, 'assets', 'data.js'), `export default ${JSON.stringify(browserData)};\n`);

// robots.txt and sitemap.xml
writeFileSync(path.join(dist, 'robots.txt'), env === 'production' ? `User-agent: *\nAllow: /\nSitemap: ${SITE.origin}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${written.map((p) => `  <url><loc>${SITE.origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(path.join(dist, 'build.json'), JSON.stringify({ env, built: new Date().toISOString(), pages: written.length, data_sha256: dataHash() }, null, 2));

console.log(`Built ${written.length} pages (${env}) -> dist/`);
void readFileSync;
