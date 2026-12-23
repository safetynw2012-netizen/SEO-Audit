// HTML templates. Everything a page states about a product is read from the
// evidenced database; a field with no evidence is simply not rendered.
import { refillsForDispenser, dispensersForRefill, relatedDispensers, sharedSupplies } from './lib/lookup.mjs';

export const SITE = {
  name: 'Facility Reference',
  domain: 'facilityreference.com',
  origin: 'https://facilityreference.com',
  tagline: 'Dispenser and refill compatibility, checked against manufacturer documentation',
};

export const CATEGORY = {
  'hand-towel-roll': { label: 'Roll towel dispensers', unit: 'roll', noun: 'paper towel rolls' },
  'hand-towel-continuous': { label: 'Continuous towel dispensers', unit: 'bundle', noun: 'continuous towel bundles' },
  'hand-towel-folded': { label: 'Folded towel dispensers', unit: 'pack', noun: 'folded towels' },
  centerfeed: { label: 'Centerfeed dispensers', unit: 'roll', noun: 'centerfeed rolls' },
  'toilet-paper': { label: 'Toilet paper dispensers', unit: 'roll', noun: 'toilet paper rolls' },
  'soap-sanitizer': { label: 'Soap and sanitizer dispensers', unit: 'bottle', noun: 'soap and sanitizer refills' },
  napkin: { label: 'Napkin dispensers', unit: 'pack', noun: 'napkins' },
};

export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fv = (f) => (f && typeof f === 'object' && 'v' in f ? f.v : null);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const list = (items) => (items.length <= 1 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const words = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const numWord = (n) => words[n] ?? String(n);
const NA = '<span class="na">Not confirmed</span>';
/** Product name, with the colour appended only when the name does not already say it. */
const nameWithColor = (d) => { const n = fv(d.name); const c = fv(d.color); return c && !n.toLowerCase().includes(c.toLowerCase()) ? `${n}, ${c}` : n; };

/** Per-page source collector: turns evidence ids into numbered footnotes. */
export function makeCiter(ctx) {
  // One footnote per manufacturer page; the claims read from that page are listed under it.
  const urls = [];
  const claims = new Map();
  const ids = [];
  const cite = (ev) => {
    const list = Array.isArray(ev) ? ev : ev?.ev ?? [];
    const nums = [];
    for (const id of list) {
      const e = ctx.evidence.get(id);
      if (!ids.includes(id)) ids.push(id);
      let n = urls.indexOf(e.url);
      if (n < 0) { urls.push(e.url); claims.set(e.url, []); n = urls.length - 1; }
      if (!claims.get(e.url).includes(e)) claims.get(e.url).push(e);
      if (!nums.includes(n + 1)) nums.push(n + 1);
    }
    return nums.sort((x, y) => x - y).map((n) => `<sup class="cite"><a href="#src-${n}" aria-label="Source ${n}">${n}</a></sup>`).join('');
  };
  const render = () => {
    if (!urls.length) return '';
    const items = urls
      .map((url, i) => {
        const es = claims.get(url);
        return `<li id="src-${i + 1}"><span class="src-pub">${esc(es[0].publisher ?? es[0].brand)}</span>, <a href="${esc(url)}" rel="noopener nofollow">${esc(es[0].page_title || url)}</a>. <span class="src-date">Read ${esc(es[0].accessed)}.</span><details class="src-claims"><summary>${plural(es.length, 'statement')} used from this source</summary><ul>${es.map((e) => `<li>${esc(e.claim)}: <q>${esc(e.quote)}</q>${e.quote_in === 'product-record' ? ' <span class="src-kind">(product data in the page)</span>' : ''}</li>`).join('')}</ul></details></li>`;
      })
      .join('\n');
    return `<section class="sources" aria-labelledby="sources-h"><h2 id="sources-h">Sources</h2><p>Every product fact on this page comes from the manufacturer's own pages and manuals listed here. Open a source to see the exact wording each fact rests on. <a href="/methodology/">How we verify</a>.</p><ol>${items}</ol></section>`;
  };
  return { cite, render, ids };
}

// ---------------------------------------------------------------- layout
export function layout(ctx, page, body, { breadcrumbs = [], jsonld = [], scripts = true } = {}) {
  const canonical = SITE.origin + page.path;
  const robots = ctx.env === 'production' ? 'index,follow' : 'noindex,nofollow';
  const crumbs = [{ name: 'Home', path: '/' }, ...breadcrumbs, { name: page.crumb ?? page.h1, path: page.path }];
  const crumbHtml = page.path === '/' ? '' : `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs.map((c, i) => (i < crumbs.length - 1 ? `<li><a href="${c.path}">${esc(c.name)}</a></li>` : `<li aria-current="page">${esc(c.name)}</li>`)).join('')}</ol></nav>`;
  const ld = [
    ...(page.path === '/' ? [{ '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.origin + '/' }] : [{
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE.origin + c.path })),
    }]),
    ...jsonld,
  ];
  const nav = [['/tork/', 'Tork dispensers'], ['/tools/refill-finder/', 'Refill finder'], ['/tools/case-calculator/', 'Case calculator'], ['/methodology/', 'How we verify']];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}">
<link rel="stylesheet" href="/assets/site.css">
${ld.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body data-page-type="${page.type}">
${ctx.env === 'production' ? '' : '<div class="preview-bar" role="note">Local preview build. Not published, not indexable, affiliate links inactive. Product facts were read directly from manufacturer pages and manuals and still await independent review.</div>'}
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/"><span class="brand-mark" aria-hidden="true">FR</span> ${SITE.name}</a>
    <nav aria-label="Main"><ul>${nav.map(([h, t]) => `<li><a href="${h}"${page.path === h ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul></nav>
  </div>
</header>
<main id="main" class="wrap">
${crumbHtml}
${body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <p><strong>${SITE.name}</strong> is an independent reference. It is not affiliated with Tork, Essity or any other manufacturer named on this site. Product names and article numbers are used to identify the products they belong to.</p>
    <ul><li><a href="/about/">About</a></li><li><a href="/methodology/">How we verify</a></li><li><a href="/affiliate-disclosure/">Affiliate disclosure</a></li><li><a href="/privacy/">Privacy</a></li><li><a href="/contact/">Contact</a></li></ul>
  </div>
</footer>
${scripts ? '<script type="module" src="/assets/app.js"></script>' : ''}
</body>
</html>
`;
}

// ---------------------------------------------------------------- shared blocks
const pagePathOf = (ctx, dispenserId) => ctx.pageByDispenser.get(dispenserId)?.path ?? null;
const refillPagePathOf = (ctx, refillId) => ctx.pageByRefill.get(refillId)?.path ?? null;

function perUnitText(refill, cite) {
  return (refill.per_unit ?? []).map((f) => `${esc(f.v)}${cite ? cite(f) : ''}`).join('; ');
}

/** Amazon buy control. Renders a link only for a verified ASIN with links switched on. */
export function buyControl(ctx, product) {
  const m = ctx.amazon.products?.[product.id];
  if (ctx.amazon.links_active && ctx.amazon.associate_tag && m?.status === 'verified') {
    const url = `https://www.amazon.com/dp/${m.asin}?tag=${encodeURIComponent(ctx.amazon.associate_tag)}`;
    return `<a class="buy" href="${url}" rel="sponsored nofollow noopener" data-asin="${m.asin}">Check price on Amazon</a>`;
  }
  if (ctx.env === 'production') return '';
  return `<span class="buy-pending" data-affiliate="pending" title="Shown in preview only">Amazon listing not yet verified</span>`;
}

function refillTable(ctx, rows, cite, { showFits = false, caption }) {
  const hasCase = rows.some((r) => r.refill.units_per_case);
  const hasUnit = rows.some((r) => r.refill.per_unit?.length);
  const hasPly = rows.some((r) => r.refill.ply);
  const body = rows
    .map(({ refill, ev }) => {
      const rp = refillPagePathOf(ctx, refill.id);
      const name = esc(fv(refill.name));
      return `<tr>
<th scope="row"><span class="art">${esc(refill.article)}</span></th>
<td data-label="Refill">${rp ? `<a href="${rp}#r-${esc(refill.article)}">${name}</a>` : name}${cite(ev ?? refill.name)}</td>
${hasCase ? `<td data-label="Per case">${refill.units_per_case ? `${refill.units_per_case.v} ${esc(refill.unit_label)}${cite(refill.units_per_case)}` : NA}</td>` : ''}
${hasUnit ? `<td data-label="Per unit">${perUnitText(refill, cite) || NA}</td>` : ''}
${hasPly ? `<td data-label="Ply">${refill.ply ? `${esc(refill.ply.v)}${cite(refill.ply)}` : NA}</td>` : ''}
${showFits ? `<td data-label="Listed for">${dispensersForRefill(ctx.index, refill.id).length === 0 ? NA : ''}${dispensersForRefill(ctx.index, refill.id).map(({ dispenser }) => { const p = pagePathOf(ctx, dispenser.id); return p ? `<a href="${p}">${esc(dispenser.article)}</a>` : esc(dispenser.article); }).join(', ')}</td>` : ''}
${ctx.env === 'production' && !ctx.amazon.links_active ? '' : `<td class="buy-cell" data-label="Buy">${buyControl(ctx, refill) || NA}</td>`}
</tr>`;
    })
    .join('\n');
  return `<div class="table-scroll stack-wrap"><table class="data stack">
<caption>${esc(caption)}</caption>
<thead><tr><th scope="col">Tork article</th><th scope="col">Refill</th>${hasCase ? '<th scope="col">Per case</th>' : ''}${hasUnit ? '<th scope="col">Per unit</th>' : ''}${hasPly ? '<th scope="col">Ply</th>' : ''}${showFits ? '<th scope="col">Listed for dispensers</th>' : ''}${ctx.env === 'production' && !ctx.amazon.links_active ? '' : '<th scope="col">Buy</th>'}</tr></thead>
<tbody>
${body}
</tbody></table></div>`;
}

function calculatorBlock(ctx, refills, { heading = 'How many cases to order', idPrefix = 'calc' } = {}) {
  const opts = refills.filter((r) => r.units_per_case);
  if (!opts.length) return '';
  return `<section class="calc" aria-labelledby="${idPrefix}-h" data-calc>
<h2 id="${idPrefix}-h">${esc(heading)}</h2>
<p>Enter what you use. The case size is the manufacturer's figure for the refill you pick.</p>
<form class="calc-form" novalidate>
  <div class="field"><label for="${idPrefix}-refill">Refill</label>
    <select id="${idPrefix}-refill" name="refill">${opts.map((r) => `<option value="${esc(r.id)}" data-upc="${r.units_per_case.v}" data-unit="${esc(r.unit_label)}">${esc(r.article)}: ${esc(fv(r.name))} (${r.units_per_case.v} ${esc(r.unit_label)} per case)</option>`).join('')}</select></div>
  <div class="field"><label for="${idPrefix}-disp">Dispensers to stock</label><input id="${idPrefix}-disp" name="dispensers" type="number" inputmode="numeric" min="0" step="1" value="4"></div>
  <div class="field"><label for="${idPrefix}-rate">Refills used per dispenser each week</label><input id="${idPrefix}-rate" name="rate" type="number" inputmode="decimal" min="0" step="0.25" value="1"></div>
  <div class="field"><label for="${idPrefix}-weeks">Weeks to cover</label><input id="${idPrefix}-weeks" name="weeks" type="number" inputmode="numeric" min="0" step="1" value="4"></div>
  <div class="field"><label for="${idPrefix}-have">Already in the store room</label><input id="${idPrefix}-have" name="onHand" type="number" inputmode="numeric" min="0" step="1" value="0"></div>
</form>
<p class="calc-out" role="status" aria-live="polite" data-calc-out>Turn on JavaScript to calculate, or use: cases = (dispensers × refills per week × weeks − stock on hand) ÷ units per case, rounded up.</p>
</section>`;
}

function procedureBlock(p, cite, { audience = false } = {}) {
  const steps = p.steps.length > 1 ? `<ol>${p.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>` : `<p>${esc(p.steps[0])}</p>`;
  return `<div class="proc" id="${esc(p.id)}"><h3>${audience && p.audience ? `${esc(p.audience)}: ` : ''}${esc(p.title)}${cite(p.ev)}</h3>${steps}<p class="scope">Scope: ${esc(p.scope)}</p></div>`;
}

const TOPIC_SECTIONS = [
  ['opening', 'Opening the dispenser', ['opening', 'no_key']],
  ['loading', 'Loading a refill', ['loading']],
  ['troubleshooting', 'Troubleshooting', ['troubleshooting']],
  ['lights-battery', 'Batteries and indicator lights', ['battery', 'indicator']],
  ['installation', 'Installation and mounting', ['installation']],
  ['maintenance', 'Cleaning and upkeep', ['maintenance']],
];

export function proceduresFor(ctx, dispensers) {
  const ids = new Set(dispensers.map((d) => d.id));
  const cats = new Set(dispensers.map((d) => d.category));
  return ctx.db.procedures.filter((p) => {
    const a = p.applies_to;
    if (a.dispensers?.length) return a.dispensers.some((d) => ids.has(d));
    if (a.categories?.some((c) => cats.has(c))) {
      if (a.power && !dispensers.some((d) => a.power.includes(fv(d.power)))) return false;
      return true;
    }
    return false;
  });
}

// ---------------------------------------------------------------- model page
export function renderModel(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const dispensers = page.dispensers.map((id) => ctx.byId.get(id));
  const lead = dispensers[0];
  const cat = CATEGORY[lead.category];
  const arts = dispensers.map((d) => d.article);

  // Refills: union across the variants on this page, noting any that are not listed for every variant.
  const rowsById = new Map();
  for (const d of dispensers) for (const r of refillsForDispenser(ctx.index, d.id)) {
    if (!rowsById.has(r.refill.id)) rowsById.set(r.refill.id, { refill: r.refill, ev: [], for: [] });
    const row = rowsById.get(r.refill.id);
    row.ev.push(...r.ev.filter((e) => !row.ev.includes(e)));
    row.for.push(d.article);
  }
  const rows = [...rowsById.values()].sort((a, b) => a.refill.article.localeCompare(b.refill.article));
  const partial = rows.filter((r) => r.for.length < dispensers.length);

  const answer = rows.length
    ? `<p class="answer-lead">Tork lists ${numWord(rows.length)} ${rows.length === 1 ? 'refill' : 'refills'} for the ${esc(page.short ?? fv(lead.name))} (${list(arts.map(esc))}): ${list(rows.map((r) => `<strong>${esc(r.refill.article)}</strong>`))}.</p>`
    : '';
  const partialNote = partial.length
    ? `<p class="note">Not listed for every version: ${partial.map((r) => `${esc(r.refill.article)} (Tork lists it for ${list(r.for.map(esc))} only)`).join('; ')}. Tork's own refill lists differ between these article numbers, so check the "Fits" column against the number on your dispenser.</p>`
    : '';

  const tableHtml = rows.length ? refillTable(ctx, rows, cite, { caption: `Refills Tork lists for ${arts.join(' / ')}` }) : '';

  // Quick facts (only evidenced fields are shown).
  const facts = [];
  const variants = dispensers.map((d) => `${esc(d.article)}${fv(d.color) ? ` (${esc(fv(d.color))}${cite(d.color)})` : ''}`).join(', ');
  facts.push(['Article numbers', variants]);
  const sameFact = (key) => { const vals = [...new Set(dispensers.map((d) => fv(d[key])).filter(Boolean))]; return vals.length === 1 ? dispensers.find((d) => d[key]) : null; };
  for (const [key, label] of [['system_label', 'System printed on Tork\'s page'], ['power', 'Power'], ['capacity', 'Capacity'], ['dimensions', 'Size'], ['material', 'Material'], ['key', 'Lock and key'], ['key_part_number', 'Key part number'], ['mounting', 'Mounting']]) {
    const same = sameFact(key);
    if (same) facts.push([label, `${esc(fv(same[key]))}${cite(same[key])}`]);
    else {
      const each = dispensers.filter((d) => d[key]).map((d) => `${esc(d.article)}: ${esc(fv(d[key]))}${cite(d[key])}`);
      if (each.length) facts.push([label, each.join('<br>')]);
    }
  }
  const bat = dispensers.find((d) => d.battery && (d.battery.type || d.battery.quantity));
  if (bat) {
    const b = bat.battery;
    const parts = [b.quantity ? `${esc(b.quantity.v)}${cite(b.quantity)} ×` : '', b.type ? `${esc(b.type.v)}${cite(b.type)}` : ''].filter(Boolean);
    facts.push(['Batteries', parts.join(' ')]);
    if (b.life) facts.push(['Battery life', `${esc(b.life.v)}${cite(b.life)}`]);
  }
  const factHtml = `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;

  // Lifecycle
  const life = [];
  let lifeNote = '';
  for (const d of dispensers) {
    const lc = d.lifecycle; if (!lc) continue;
    if (lc.status) life.push(`<li>${esc(d.article)}: ${esc(lc.status.v)}${cite(lc.status)}</li>`);
    if (lc.replaces?.length) { life.push(`<li>${esc(d.article)} replaces ${list(lc.replaces.map((r) => `<strong>${esc(r.article)}</strong>${cite(r.ev)}`))}.</li>`); lifeNote = '<p>If your dispenser carries one of the older numbers, the refill list above is for the current article number. Check the label inside your dispenser before ordering.</p>'; }
    if (lc.replaced_by) life.push(`<li>${esc(d.article)} is replaced by <strong>${esc(lc.replaced_by.article)}</strong>${cite(lc.replaced_by.ev)}.</li>`);
  }

  // Procedures grouped by topic
  const procs = proceduresFor(ctx, dispensers);
  const indicator = dispensers.flatMap((d) => (d.indicator ?? []).map((f) => ({ d, f })));
  const sections = TOPIC_SECTIONS.map(([id, heading, topics]) => {
    let title = heading;
    const ps = procs.filter((p) => topics.includes(p.topic)).sort((x, y) => topics.indexOf(x.topic) - topics.indexOf(y.topic));
    let extra = '';
    if (id === 'lights-battery' && indicator.length) {
      // One line per distinct statement; name the article numbers only when it does not apply to all of them.
      const byText = new Map();
      for (const { d, f } of indicator) { if (!byText.has(f.v)) byText.set(f.v, { f, arts: [] }); byText.get(f.v).arts.push(d.article); }
      extra = `<ul class="plain">${[...byText.values()].map(({ f, arts: a }) => `<li>${a.length < dispensers.length ? `${list(a.map(esc))}: ` : ''}${esc(f.v)}${cite(f)}</li>`).join('')}</ul>`;
      if (!ps.length && !bat) title = 'Refill indicators';
    }
    if (id === 'installation') {
      const seen = new Set();
      const inst = dispensers.flatMap((d) => d.installation ?? []).filter((f) => !seen.has(f.v) && seen.add(f.v));
      if (inst.length) extra = `<ul class="plain">${inst.map((f) => `<li>${esc(f.v)}${cite(f)}</li>`).join('')}</ul>`;
    }
    if (!ps.length && !extra) return '';
    const more = id === 'opening' ? '<p><a href="/tork/dispenser-keys/">More on Tork keys and locked dispensers</a></p>' : '';
    return `<section aria-labelledby="${id}-h"><h2 id="${id}-h">${title}</h2>${extra}${ps.map((p) => procedureBlock(p, cite)).join('')}${more}</section>`;
  }).filter(Boolean);

  // Components and manuals
  const comps = dispensers.flatMap((d) => (d.components ?? []).map((c) => ({ d, c })));
  const compList = (kind) => {
    const seen = new Set();
    const items = comps.filter(({ c }) => c.kind === kind && !seen.has(c.article) && seen.add(c.article));
    return items.map(({ c }) => {
      const forArts = comps.filter((x) => x.c.article === c.article).map((x) => x.d.article);
      const scope = dispensers.length > 1 && forArts.length < dispensers.length ? ` <span class="for">(for ${list(forArts.map(esc))})</span>` : '';
      return `<li><span class="art">${esc(c.article)}</span> ${esc(c.name)}${cite(c.ev)}${scope}${c.note ? `. ${esc(c.note)}` : ''}</li>`;
    }).join('');
  };
  const partsHtml = compList('replacement-part');
  const accHtml = compList('accessory');
  const manSeen = new Set();
  const manuals = dispensers.flatMap((d) => d.manuals ?? []).filter((m) => !manSeen.has(m.url) && manSeen.add(m.url));
  const manHtml = manuals.map((m) => {
    const forArts = dispensers.filter((d) => (d.manuals ?? []).some((x) => x.url === m.url)).map((d) => d.article);
    const scope = dispensers.length > 1 && forArts.length < dispensers.length ? ` <span class="for">(linked from Tork's page for ${list(forArts.map(esc))})</span>` : '';
    return `<li><a href="${esc(m.url)}" rel="noopener nofollow">${esc(m.title)}</a>${cite(m.ev)}${scope}</li>`;
  }).join('');

  // Shared supplies
  const related = new Map();
  for (const d of dispensers) for (const r of relatedDispensers(ctx.index, d.id)) {
    if (page.dispensers.includes(r.dispenser.id)) continue;
    const p = ctx.pageByDispenser.get(r.dispenser.id); if (!p) continue;
    if (!related.has(p.path)) related.set(p.path, { page: p, shared: new Set(), arts: new Set() });
    r.shared.forEach((s) => related.get(p.path).shared.add(ctx.byId.get(s).article));
    related.get(p.path).arts.add(r.dispenser.article);
  }
  const relatedHtml = related.size
    ? `<section aria-labelledby="shared-h"><h2 id="shared-h">Other dispensers that take the same refills</h2><p>Useful when one store room serves several dispenser models: these share at least one refill with this one, according to Tork's listings.</p><ul class="plain">${[...related.values()].map((r) => `<li><a href="${r.page.path}">${esc(r.page.short ?? r.page.h1)}</a> (${[...r.arts].map(esc).join(', ')}): shares ${[...r.shared].sort().map(esc).join(', ')}</li>`).join('')}</ul><p><a href="/tools/refill-finder/">Check a combination in the refill finder</a>.</p></section>`
    : '';

  // Restock list (whole-room order)
  const restock = [];
  if (rows.length) restock.push(`<li>${cat.noun[0].toUpperCase() + cat.noun.slice(1)}: one of ${list(rows.map((r) => esc(r.refill.article)))}</li>`);
  if (bat?.battery?.type) restock.push(`<li>Batteries: ${bat.battery.quantity ? `${esc(bat.battery.quantity.v)} × ` : ''}${esc(bat.battery.type.v)}</li>`);
  const keyed = dispensers.find((d) => d.key_part_number);
  if (keyed) restock.push(`<li>Spare key: Tork part ${esc(keyed.key_part_number.v)}</li>`);
  for (const { c } of comps.filter(({ c }, i, a) => c.kind === 'accessory' && a.findIndex((x) => x.c.article === c.article) === i)) restock.push(`<li>${esc(c.name)} (${esc(c.article)})</li>`);
  const others = ctx.pages.filter((p) => p.type === 'model' && p.path !== page.path && ctx.byId.get(p.dispensers[0]).category !== lead.category);
  const otherCats = [...new Map(others.map((p) => [ctx.byId.get(p.dispensers[0]).category, p])).entries()].slice(0, 3);
  const restockHtml = restock.length
    ? `<section aria-labelledby="restock-h"><h2 id="restock-h">Restock list for this dispenser</h2><ul class="check">${restock.join('')}</ul>${otherCats.length ? `<p>Ordering for the whole restroom? Check the other dispensers on the wall before you place the order: ${list(otherCats.map(([c, p]) => `<a href="${p.path}">${CATEGORY[c].label.toLowerCase()}</a>`))}. The <a href="/tools/case-calculator/">case calculator</a> builds one list for all of them.</p>` : ''}</section>`
    : '';

  const body = `<article>
<header class="page-head">
<p class="eyebrow">Tork · ${esc(cat.label)}</p>
<h1>${esc(page.h1)}</h1>
<p class="question">${esc(page.question)}</p>
</header>
<section class="answer" aria-labelledby="answer-h">
<h2 id="answer-h">Refills that fit</h2>
${answer}
${partialNote}
${tableHtml}
<p class="note">Compatibility here means Tork names the refill against this dispenser on its own product pages. A matching system code on a carton is not treated as proof. <a href="/tork/system-codes/">What the system codes mean</a>.</p>
</section>
<section aria-labelledby="facts-h"><h2 id="facts-h">At a glance</h2>${factHtml}</section>
${calculatorBlock(ctx, rows.map((r) => r.refill))}
${sections.join('\n')}
${life.length ? `<section aria-labelledby="life-h"><h2 id="life-h">Older and newer versions</h2><ul class="plain">${life.join('')}</ul>${lifeNote}</section>` : ''}
${partsHtml ? `<section aria-labelledby="parts-h"><h2 id="parts-h">Replacement parts</h2><p>Part numbers from Tork's service manual for this dispenser.</p><ul class="plain">${partsHtml}</ul></section>` : ''}
${accHtml ? `<section aria-labelledby="acc-h"><h2 id="acc-h">Accessories</h2><ul class="plain">${accHtml}</ul></section>` : ''}
${manHtml ? `<section aria-labelledby="docs-h"><h2 id="docs-h">Manufacturer documents</h2><ul class="plain">${manHtml}</ul></section>` : ''}
${restockHtml}
${relatedHtml}
${render()}
</article>`;
  const jsonld = [{
    '@context': 'https://schema.org', '@type': 'WebPage', name: page.h1, url: SITE.origin + page.path,
    about: dispensers.map((d) => ({ '@type': 'Product', name: fv(d.name), brand: { '@type': 'Brand', name: d.brand }, mpn: d.article })),
  }];
  return layout(ctx, page, body, { breadcrumbs: [{ name: 'Tork', path: '/tork/' }], jsonld });
}

// ---------------------------------------------------------------- refill family page
export function renderRefills(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const refills = page.refills.map((id) => ctx.byId.get(id));
  const rows = refills.map((refill) => ({ refill, ev: null }));
  const detail = refills.map((r) => {
    const fits = dispensersForRefill(ctx.index, r.id);
    return `<section class="refill" id="r-${esc(r.article)}" aria-labelledby="rh-${esc(r.article)}">
<h3 id="rh-${esc(r.article)}"><span class="art">${esc(r.article)}</span> ${esc(fv(r.name))}${cite(r.name)}</h3>
<dl class="facts">
${r.units_per_case ? `<div><dt>Case</dt><dd>${r.units_per_case.v} ${esc(r.unit_label)}${cite(r.units_per_case)}</dd></div>` : ''}
${r.per_unit?.length ? `<div><dt>Per unit</dt><dd>${perUnitText(r, cite)}</dd></div>` : ''}
${r.ply ? `<div><dt>Ply</dt><dd>${esc(r.ply.v)}${cite(r.ply)}</dd></div>` : ''}
${r.system_label ? `<div><dt>System printed on Tork's page</dt><dd>${esc(r.system_label.v)}${cite(r.system_label)}</dd></div>` : ''}
</dl>
${fits.length ? `<p>Tork lists it for: ${list(fits.map(({ dispenser, ev }) => { const p = pagePathOf(ctx, dispenser.id); return `${p ? `<a href="${p}">${esc(dispenser.article)}</a>` : esc(dispenser.article)}${cite(ev)}`; }))}.</p>` : '<p>No dispenser on this site is confirmed for this refill yet.</p>'}
<p>${buyControl(ctx, r)}</p>
</section>`;
  }).join('\n');
  const body = `<article>
<header class="page-head"><p class="eyebrow">Tork · Refills</p><h1>${esc(page.h1)}</h1><p class="question">${esc(page.question)}</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">Side by side</h2>
${refillTable(ctx, rows, cite, { showFits: true, caption: page.h1 })}
<p class="note">"Listed for dispensers" shows only the dispensers Tork names against each refill. An empty match is not a statement that the refill will not fit; it means we have no manufacturer confirmation.</p></section>
${calculatorBlock(ctx, refills)}
<section aria-labelledby="each-h"><h2 id="each-h">Each refill</h2>${detail}</section>
${render()}
</article>`;
  return layout(ctx, page, body, { breadcrumbs: [{ name: 'Tork', path: '/tork/' }] });
}

// ---------------------------------------------------------------- brand hub
export function renderBrand(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const models = ctx.pages.filter((p) => p.type === 'model');
  const groups = new Map();
  for (const p of models) {
    const c = ctx.byId.get(p.dispensers[0]).category;
    if (!groups.has(c)) groups.set(c, []);
    groups.get(c).push(p);
  }
  const sections = [...groups.entries()].map(([c, ps]) => `<section aria-labelledby="g-${c}"><h2 id="g-${c}">${CATEGORY[c].label}</h2>
<div class="table-scroll"><table class="data"><caption>Tork ${CATEGORY[c].label.toLowerCase()} covered</caption><thead><tr><th scope="col">Dispenser</th><th scope="col">Article numbers</th><th scope="col">Refills Tork lists</th></tr></thead><tbody>
${ps.map((p) => {
    const ds = p.dispensers.map((id) => ctx.byId.get(id));
    const refs = [...new Set(ds.flatMap((d) => refillsForDispenser(ctx.index, d.id).map((r) => r.refill.article)))].sort();
    return `<tr><th scope="row"><a href="${p.path}">${esc(p.short ?? p.h1)}</a></th><td>${ds.map((d) => `<span class="art">${esc(d.article)}</span>`).join(' ')}</td><td>${refs.map(esc).join(', ')}</td></tr>`;
  }).join('\n')}
</tbody></table></div></section>`).join('\n');
  const refillPages = ctx.pages.filter((p) => p.type === 'refills');
  const body = `<article>
<header class="page-head"><p class="eyebrow">Brand</p><h1>${esc(page.h1)}</h1>
<p class="question">Find a Tork dispenser by its article number, then see the refills Tork lists for it, how to open and load it, and what to keep in stock.</p></header>
<form class="finder-mini" action="/tools/refill-finder/" method="get" role="search"><label for="q">Dispenser or refill article number</label><div class="row"><input id="q" name="q" type="search" placeholder="e.g. 5510282 or 290089" autocomplete="off"><button type="submit">Find</button></div></form>
<p>The article number is printed on a label inside the dispenser cover and on the refill carton. US article numbers differ from the numbers Tork uses in other countries, so a number from a UK or Canadian listing may not match anything here.</p>
${sections}
<section aria-labelledby="more-h"><h2 id="more-h">Refills, keys and system codes</h2><ul class="plain">
${refillPages.map((p) => `<li><a href="${p.path}">${esc(p.h1)}</a></li>`).join('')}
<li><a href="/tork/dispenser-keys/">Tork dispenser keys and opening a locked dispenser</a></li>
<li><a href="/tork/system-codes/">What the Tork system codes on dispensers and cartons mean</a></li>
</ul></section>
${render()}
</article>`;
  void cite;
  return layout(ctx, page, body);
}

// ---------------------------------------------------------------- home
export function renderHome(ctx, page) {
  const models = ctx.pages.filter((p) => p.type === 'model');
  const counts = { d: ctx.db.dispensers.length, r: ctx.db.refills.length, c: ctx.db.compat.length, e: new Set(ctx.db.evidence.map((x) => x.url)).size };
  const body = `<section class="hero">
<h1>${esc(page.h1)}</h1>
<p class="lede">Type the number from the label inside your dispenser, or from a refill carton. You get the refills the manufacturer lists for it, how to open and load it, and how many cases to order.</p>
<form class="finder-mini" action="/tools/refill-finder/" method="get" role="search"><label for="q">Dispenser or refill article number</label><div class="row"><input id="q" name="q" type="search" placeholder="e.g. 5510282 or 290089" autocomplete="off"><button type="submit">Find refills</button></div></form>
<p class="hero-meta">${counts.d} Tork dispensers · ${counts.r} refills · ${counts.c} manufacturer-confirmed matches · ${counts.e} manufacturer pages cited</p>
</section>
<section aria-labelledby="models-h"><h2 id="models-h">Tork dispensers covered</h2>
<ul class="cards">${models.map((p) => { const ds = p.dispensers.map((id) => ctx.byId.get(id)); return `<li><a href="${p.path}"><span class="card-title">${esc(p.short ?? p.h1)}</span><span class="card-meta">${ds.map((d) => esc(d.article)).join(' · ')}</span><span class="card-cat">${CATEGORY[ds[0].category].label}</span></a></li>`; }).join('')}</ul>
<p><a href="/tork/">All Tork dispensers and refills</a> · <a href="/tork/dispenser-keys/">Keys and locked dispensers</a> · <a href="/tork/system-codes/">System codes explained</a></p></section>
<section aria-labelledby="tools-h"><h2 id="tools-h">Tools</h2>
<ul class="cards two"><li><a href="/tools/refill-finder/"><span class="card-title">Refill finder</span><span class="card-meta">Dispenser to refill, refill to dispenser, and refills shared by several dispensers</span></a></li>
<li><a href="/tools/case-calculator/"><span class="card-title">Case calculator</span><span class="card-meta">Work out cases to order and build one restock list for the whole restroom</span></a></li></ul></section>
<section aria-labelledby="why-h"><h2 id="why-h">Why the matches here can be trusted</h2>
<ul class="plain"><li>A refill is shown for a dispenser only when the manufacturer names it against that dispenser's article number.</li><li>A shared system code is never treated as proof of fit.</li><li>Every fact links to the manufacturer page it came from. Where we could not confirm something, the page says nothing rather than guessing.</li></ul>
<p><a href="/methodology/">Read how we verify</a></p></section>`;
  return layout(ctx, page, body);
}

// ---------------------------------------------------------------- finder tool
export function renderFinder(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const rows = ctx.db.dispensers.map((d) => {
    const refs = refillsForDispenser(ctx.index, d.id);
    const p = pagePathOf(ctx, d.id);
    return `<tr><th scope="row">${p ? `<a href="${p}">${esc(d.article)}</a>` : esc(d.article)}</th><td>${esc(nameWithColor(d))}</td><td>${refs.map((r) => `${esc(r.refill.article)}${cite(r.ev)}`).join(', ')}</td></tr>`;
  }).join('\n');
  const body = `<article>
<header class="page-head"><p class="eyebrow">Tool</p><h1>${esc(page.h1)}</h1><p class="question">Enter a dispenser number to see its refills, or a refill number to see which dispensers it is listed for.</p></header>
<section class="finder" data-finder aria-labelledby="finder-h">
<h2 id="finder-h" class="visually-hidden">Search</h2>
<form role="search" novalidate><label for="finder-q">Article number or product name</label><div class="row"><input id="finder-q" name="q" type="search" placeholder="e.g. 5510282, 55 10 282, 290089, PeakServe" autocomplete="off" spellcheck="false"><button type="submit">Find</button></div></form>
<div class="finder-results" data-finder-results role="status" aria-live="polite"></div>
</section>
<section class="shared" data-shared aria-labelledby="shared-h">
<h2 id="shared-h">One refill for several dispensers</h2>
<p>Tick the dispensers you look after. The finder shows the refills Tork lists for all of them, then the ones that only cover part of the set.</p>
<fieldset><legend>Dispensers</legend><div class="checks">${ctx.db.dispensers.map((d) => `<label><input type="checkbox" name="d" value="${esc(d.id)}"> <span class="art">${esc(d.article)}</span> ${esc(nameWithColor(d))}</label>`).join('')}</div></fieldset>
<div class="shared-results" data-shared-results role="status" aria-live="polite"></div>
</section>
<section aria-labelledby="all-h"><h2 id="all-h">Full list</h2><p>The same data without the search box.</p>
<div class="table-scroll"><table class="data"><caption>Every dispenser on this site with the refills its manufacturer lists</caption><thead><tr><th scope="col">Dispenser</th><th scope="col">Name</th><th scope="col">Refills listed by Tork</th></tr></thead><tbody>
${rows}
</tbody></table></div></section>
${render()}
</article>`;
  return layout(ctx, page, body, { breadcrumbs: [{ name: 'Tools', path: '/tools/refill-finder/' }].slice(0, 0) });
}

// ---------------------------------------------------------------- calculator tool
export function renderCalculator(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const withCase = ctx.db.refills.filter((r) => r.units_per_case);
  const table = withCase.map((r) => `<tr><th scope="row"><span class="art">${esc(r.article)}</span></th><td>${esc(fv(r.name))}</td><td>${r.units_per_case.v} ${esc(r.unit_label)}${cite(r.units_per_case)}</td><td>${perUnitText(r, cite) || NA}</td></tr>`).join('\n');
  const body = `<article>
<header class="page-head"><p class="eyebrow">Tool</p><h1>${esc(page.h1)}</h1><p class="question">Work out how many cases to order, then build one list for every dispenser in the building.</p></header>
<section class="restock" data-restock aria-labelledby="restock-h">
<h2 id="restock-h">Restock list builder</h2>
<p>Add a line for each refill you stock. Case sizes are the manufacturer's figures.</p>
<form class="calc-form" novalidate>
  <div class="field wide"><label for="rs-refill">Refill</label><select id="rs-refill" name="refill">${withCase.map((r) => `<option value="${esc(r.id)}">${esc(r.article)}: ${esc(fv(r.name))} (${r.units_per_case.v} ${esc(r.unit_label)} per case)</option>`).join('')}</select></div>
  <div class="field"><label for="rs-disp">Dispensers to stock</label><input id="rs-disp" name="dispensers" type="number" inputmode="numeric" min="0" step="1" value="4"></div>
  <div class="field"><label for="rs-rate">Refills used per dispenser each week</label><input id="rs-rate" name="rate" type="number" inputmode="decimal" min="0" step="0.25" value="1"></div>
  <div class="field"><label for="rs-weeks">Weeks to cover</label><input id="rs-weeks" name="weeks" type="number" inputmode="numeric" min="0" step="1" value="4"></div>
  <div class="field"><label for="rs-have">Already in the store room</label><input id="rs-have" name="onHand" type="number" inputmode="numeric" min="0" step="1" value="0"></div>
  <div class="field actions"><button type="submit">Add to list</button></div>
</form>
<div class="restock-list" data-restock-list role="status" aria-live="polite"><p class="empty">Nothing on the list yet.</p></div>
<p class="restock-actions"><button type="button" data-restock-copy disabled>Copy list</button> <button type="button" data-restock-clear disabled>Clear</button> <span data-restock-msg role="status"></span></p>
</section>
<section aria-labelledby="formula-h"><h2 id="formula-h">The arithmetic</h2>
<p>Cases to order = (dispensers × refills used per dispenser per week × weeks − units already on hand) ÷ units per case, rounded up to a whole case.</p>
<p>Count how often each dispenser is refilled over a normal fortnight and halve it to get the weekly figure. Use the busiest fortnight if running out matters more than storage space.</p></section>
<section aria-labelledby="cases-h"><h2 id="cases-h">Case sizes used</h2>
<div class="table-scroll"><table class="data"><caption>Manufacturer case quantities</caption><thead><tr><th scope="col">Tork article</th><th scope="col">Refill</th><th scope="col">Per case</th><th scope="col">Per unit</th></tr></thead><tbody>
${table}
</tbody></table></div></section>
${render()}
</article>`;
  return layout(ctx, page, body);
}

// ---------------------------------------------------------------- keys page
export function renderKeys(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const procs = ctx.db.procedures.filter((p) => ['opening', 'no_key'].includes(p.topic));
  const keyed = ctx.db.dispensers.filter((d) => d.key || d.key_part_number);
  const withPart = ctx.db.dispensers.filter((d) => d.key_part_number);
  const lockParts = new Map();
  for (const d of ctx.db.dispensers) for (const c of d.components ?? []) if (/lock/i.test(c.name)) {
    if (!lockParts.has(c.article)) lockParts.set(c.article, { c, arts: [] });
    lockParts.get(c.article).arts.push(d);
  }
  const noKey = procs.filter((p) => p.topic === 'no_key');
  const open = procs.filter((p) => p.topic === 'opening');
  const body = `<article>
<header class="page-head"><p class="eyebrow">Tork · Keys and locks</p><h1>${esc(page.h1)}</h1><p class="question">${esc(page.question)}</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">If the key is missing</h2>
${noKey.map((p) => procedureBlock(p, cite, { audience: true })).join('')}
</section>
${withPart.length ? `<section aria-labelledby="keypart-h"><h2 id="keypart-h">Replacement key part number</h2>
<p class="answer-lead">Tork's service manuals give the key as part <strong>${esc(withPart[0].key_part_number.v)}</strong>. One of them describes it as the key for all Tork dispensers${cite(withPart.filter((d) => /ALL TORK/i.test(ctx.evidence.get(d.key_part_number.ev[0]).quote)).slice(0, 1).flatMap((d) => d.key_part_number.ev))}.</p>
<p>The manuals that name the part cover these dispensers: ${list(withPart.map((d) => `<a href="${pagePathOf(ctx, d.id)}">${esc(d.article)}</a>${cite(d.key_part_number)}`))}. For other models, Tork's guidance is that a key from another Tork dispenser can be used.</p>
${lockParts.size ? `<h3>Replacement locks</h3><ul class="plain">${[...lockParts.values()].map(({ c, arts }) => `<li><span class="art">${esc(c.article)}</span> ${esc(c.name)}${cite(c.ev)} (in the manual for ${list(arts.map((d) => esc(d.article)))})</li>`).join('')}</ul>` : ''}
</section>` : ''}
${open.length ? `<section aria-labelledby="open-h"><h2 id="open-h">Opening with the key</h2>${open.map((p) => procedureBlock(p, cite, { audience: true })).join('')}</section>` : ''}
${keyed.length ? `<section aria-labelledby="bymodel-h"><h2 id="bymodel-h">Lock details by dispenser</h2><div class="table-scroll"><table class="data"><caption>What Tork's product pages and service manuals say about the lock on each dispenser</caption><thead><tr><th scope="col">Dispenser</th><th scope="col">Lock</th><th scope="col">Key part number</th></tr></thead><tbody>${keyed.map((d) => `<tr><th scope="row"><a href="${pagePathOf(ctx, d.id)}">${esc(d.article)}</a> ${esc(fv(d.name))}</th><td>${d.key ? `${esc(d.key.v)}${cite(d.key)}` : NA}</td><td>${d.key_part_number ? `${esc(d.key_part_number.v)}${cite(d.key_part_number)}` : NA}</td></tr>`).join('')}</tbody></table></div></section>` : ''}
<section aria-labelledby="models-h"><h2 id="models-h">Opening and loading steps for a specific dispenser</h2><ul class="plain">${ctx.pages.filter((p) => p.type === 'model').map((p) => `<li><a href="${p.path}">${esc(p.short ?? p.h1)}</a></li>`).join('')}</ul></section>
${render()}
</article>`;
  return layout(ctx, page, body, { breadcrumbs: [{ name: 'Tork', path: '/tork/' }] });
}

// ---------------------------------------------------------------- system codes page
export function renderSystems(ctx, page) {
  const { cite, render } = makeCiter(ctx);
  const bySys = new Map();
  for (const d of ctx.db.dispensers) if (d.system_label) {
    const k = d.system_label.v;
    if (!bySys.has(k)) bySys.set(k, { ds: [], ev: d.system_label });
    bySys.get(k).ds.push(d);
  }
  const rows = [...bySys.entries()].sort((a, b) => a[0].localeCompare(b[0], 'en', { numeric: true })).map(([label, { ds, ev }]) => {
    const refSets = ds.map((d) => refillsForDispenser(ctx.index, d.id).map((r) => r.refill.article).sort().join(', '));
    const same = new Set(refSets).size <= 1;
    return `<tr><th scope="row">${esc(label)}${cite(ev)}</th><td>${ds.map((d) => { const p = pagePathOf(ctx, d.id); return p ? `<a href="${p}">${esc(d.article)}</a>` : esc(d.article); }).join(', ')}</td><td>${same ? esc(refSets[0] || '') : ds.map((d, i) => `${esc(d.article)}: ${esc(refSets[i])}`).join('<br>')}</td></tr>`;
  }).join('\n');
  const differing = [...bySys.entries()].filter(([, { ds }]) => new Set(ds.map((d) => refillsForDispenser(ctx.index, d.id).map((r) => r.refill.article).sort().join(','))).size > 1);
  const body = `<article>
<header class="page-head"><p class="eyebrow">Tork · System codes</p><h1>${esc(page.h1)}</h1><p class="question">${esc(page.question)}</p></header>
<section class="answer" aria-labelledby="answer-h"><h2 id="answer-h">What the code tells you, and what it does not</h2>
<p class="answer-lead">Tork prints a short code such as H1 or S4 on its dispensers and refill cartons to group products that belong to the same dispensing system. Treat it as a starting point for the search, then confirm the refill's article number against your dispenser's article number.</p>
<p class="note">This site never shows a refill for a dispenser because the codes match. Every match is checked article number against article number on Tork's pages.${differing.length ? ' That is also why the lists below are not identical for every dispenser that shares a code: the manufacturer lists differ between article numbers that carry the same code.' : ''}</p>
</section>
<section aria-labelledby="codes-h"><h2 id="codes-h">Codes on the dispensers covered here</h2>
<div class="table-scroll"><table class="data"><caption>System text as printed on Tork's US product pages</caption><thead><tr><th scope="col">System on Tork's page</th><th scope="col">Dispensers</th><th scope="col">Refills Tork lists for them</th></tr></thead><tbody>
${rows}
</tbody></table></div>
<p>Article numbers differ by country. A code on a carton bought outside the United States may sit on a refill with a different article number from the ones above.</p></section>
<section aria-labelledby="next-h"><h2 id="next-h">Check a specific number</h2><p><a href="/tools/refill-finder/">Open the refill finder</a> and enter the dispenser or refill article number.</p></section>
${render()}
</article>`;
  return layout(ctx, page, body, { breadcrumbs: [{ name: 'Tork', path: '/tork/' }] });
}

// ---------------------------------------------------------------- trust pages
const PENDING = (label) => `<span class="pending-launch" data-pending="${esc(label)}">[To be added before launch: ${esc(label)}]</span>`;
export function renderTrust(ctx, page) {
  const today = ctx.buildDate;
  const bodies = {
    '/about/': `<p>${SITE.name} is an independent reference for the people who keep restrooms and break rooms stocked: facility managers, office managers, custodial leads and the staff who do the refilling.</p>
<p>The site answers narrow, practical questions. Which refill fits this dispenser? How does it open? What do the lights mean? How many cases should be ordered? Each answer is tied to the dispenser's article number and to the manufacturer document it came from.</p>
<h2>What is covered now</h2><p>The first release covers ${ctx.db.dispensers.length} Tork dispensers and ${ctx.db.refills.length} Tork refills sold in the United States. More brands will be added one at a time, each after its data has been checked the same way.</p>
<h2>Who runs it</h2><p>${PENDING('publisher name and a short description of who maintains the site')}</p>
<h2>How the site earns money</h2><p>Some pages will link to products on Amazon. If you buy after following one of those links the site may earn a commission, at no extra cost to you. Links never change which refill is shown as compatible. See the <a href="/affiliate-disclosure/">affiliate disclosure</a>.</p>`,
    '/methodology/': `<p>A wrong refill costs a facility a wasted case and an empty dispenser. So the rule on this site is simple: a fact is published only when the manufacturer's own documentation supports it.</p>
<h2>Compatibility</h2><ul><li>A refill is shown for a dispenser only when the manufacturer names that refill's article number against that dispenser's article number, on the dispenser's page and on the refill's page. Both pages must agree before the match is shown.</li><li>A shared system code (for example H1 or S4) is never used as proof. Codes group products; they do not replace the manufacturer's list.</li><li>Colour and version variants are checked separately. If a refill is listed for one variant and not another, the page says so.</li></ul>
<h2>Other facts</h2><p>Case quantities, battery types, key details, indicator lights, opening steps, mounting information, manuals and successor models follow the same rule. If the manufacturer's pages do not state it, the page leaves it out. An empty section is deliberate.</p>
<h2>How a fact gets in</h2><ol><li>The manufacturer's product page, guide or manual is downloaded and a dated copy is kept.</li><li>Each fact is entered together with the exact wording it rests on.</li><li>A program checks that the wording is present in the stored copy. If it is not, the site will not build.</li><li>A second person, who did not enter the data, reviews the entries before anything is published.</li></ol>
<h2>Manuals</h2><p>Part numbers, battery types and mounting heights come from the manuals the manufacturer links from its product pages. Some manuals are drawings with little text. Where a step exists only as a picture, the page links the manual and does not describe the step in words.</p>
<h2>Sources and dates</h2><p>Each page ends with a numbered source list giving the manufacturer page or manual, the wording used from it, and the date it was read. Manufacturer pages change. If you find a difference between this site and the manufacturer's current page, the manufacturer's page is right and we would like to know.</p>
<h2>Regional article numbers</h2><p>The data covers products as sold in the United States. Manufacturers often use different article numbers for the same product in other countries.</p>
<h2>Review before publication</h2><p>Before a page goes live, an independent reviewer checks the entries against the manufacturer sources. The build that produces the public site will not run until that review is recorded.</p>
<p class="updated">Data last built ${esc(today)}. ${ctx.db.evidence.length} manufacturer statements cited from ${new Set(ctx.db.evidence.map((x) => x.url)).size} manufacturer pages and manuals.</p>`,
    '/affiliate-disclosure/': `<p>${SITE.name} takes part in the Amazon Services LLC Associates Program, an affiliate advertising program that lets sites earn fees by linking to Amazon.com. As an Amazon Associate the site earns from qualifying purchases.</p>
<h2>What that means for you</h2><ul><li>If you follow a link from this site to Amazon and buy something, the site may receive a commission. You pay the same price.</li><li>Commission does not decide what is listed. A refill appears for a dispenser only when the manufacturer lists it for that dispenser. Products with no Amazon listing are still shown.</li><li>Links to Amazon are marked as sponsored links.</li></ul>
<h2>Prices and availability</h2><p>The site does not show prices. Prices and stock change constantly; check the retailer's page before ordering, and confirm the pack size on the listing matches the case size you expect.</p>`,
    '/privacy/': `<p>This page describes what the site collects when you use it.</p>
<h2>What the site stores</h2><p>The refill finder and the case calculator run entirely in your browser. The numbers you type are not sent to a server. The restock list is kept in the page while it is open and is gone when you close it.</p>
<h2>Analytics and cookies</h2><p>${PENDING('the analytics service in use at launch, what it records and how to opt out')}</p>
<h2>Links to other sites</h2><p>Manufacturer and retailer sites linked from here have their own privacy policies. If you follow a link to Amazon, Amazon may set cookies in order to attribute a purchase.</p>
<h2>Contact</h2><p>Questions about privacy can be sent through the <a href="/contact/">contact page</a>.</p>`,
    '/contact/': `<p>Corrections are the most useful message you can send. If a refill listed here does not match what the manufacturer currently states, or a step did not work on your dispenser, please say which page and which article number.</p>
<h2>How to reach the site</h2><p>${PENDING('contact email address')}</p>
<h2>What helps</h2><ul><li>The article number from the label inside the dispenser.</li><li>The article number on the refill carton.</li><li>A link to the manufacturer page or document, if you have it.</li></ul>`,
  };
  const body = `<article class="prose"><header class="page-head"><h1>${esc(page.h1)}</h1></header>${bodies[page.path]}</article>`;
  return layout(ctx, page, body, { scripts: false });
}

export const RENDERERS = {
  home: renderHome, brand: renderBrand, model: renderModel, refills: renderRefills,
  'tool-finder': renderFinder, 'tool-calculator': renderCalculator, keys: renderKeys, systems: renderSystems, trust: renderTrust,
};
export { sharedSupplies };
