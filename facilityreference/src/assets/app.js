// Browser behaviour for the refill finder, the case calculator and the
// restock list. Uses the same lookup engine as the build and the tests.
import data from './data.js';
import { buildIndex, search, refillsForDispenser, dispensersForRefill, sharedSupplies, casesNeeded, getEntity } from './lookup.mjs';

const index = buildIndex(data);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const name = (r) => (r.color?.v && !r.name.v.toLowerCase().includes(r.color.v.toLowerCase()) ? `${r.name.v}, ${r.color.v}` : r.name.v);
const link = (r) => (r.page ? `<a href="${r.page}${r.category && data.refills.includes(r) ? `#r-${esc(r.article)}` : ''}">${esc(r.article)}</a>` : esc(r.article));
const caseText = (r) => (r.units_per_case ? `${r.units_per_case.v} ${esc(r.unit_label)} per case` : 'case size not confirmed');

// ------------------------------------------------------------ finder
function resultCard(hit) {
  const r = hit.record;
  if (hit.kind === 'dispenser') {
    const refs = refillsForDispenser(index, r.id);
    return `<article class="result" data-kind="dispenser" data-article="${esc(r.article)}">
<h3>Dispenser ${link(r)} <span class="result-name">${esc(name(r))}</span></h3>
${refs.length ? `<p>Refills the manufacturer lists for it:</p><ul class="result-list">${refs.map(({ refill }) => `<li data-refill="${esc(refill.article)}"><strong>${link(refill)}</strong> ${esc(refill.name.v)} <span class="muted">(${caseText(refill)})</span></li>`).join('')}</ul>` : '<p>No manufacturer-confirmed refill is recorded for this dispenser yet.</p>'}
${r.page ? `<p><a href="${r.page}">Opening, loading and restock details for this dispenser</a></p>` : ''}
</article>`;
  }
  if (hit.kind === 'refill') {
    const ds = dispensersForRefill(index, r.id);
    return `<article class="result" data-kind="refill" data-article="${esc(r.article)}">
<h3>Refill ${link(r)} <span class="result-name">${esc(r.name.v)}</span></h3>
<p class="muted">${caseText(r)}</p>
${ds.length ? `<p>Dispensers the manufacturer lists it for:</p><ul class="result-list">${ds.map(({ dispenser }) => `<li data-dispenser="${esc(dispenser.article)}"><strong>${link(dispenser)}</strong> ${esc(name(dispenser))}</li>`).join('')}</ul>` : '<p>No manufacturer-confirmed dispenser is recorded for this refill yet.</p>'}
</article>`;
  }
  return `<article class="result" data-kind="accessory" data-article="${esc(r.article)}"><h3>Accessory ${esc(r.article)} <span class="result-name">${esc(r.name.v)}</span></h3></article>`;
}

function initFinder(root) {
  const form = root.querySelector('form');
  const input = root.querySelector('input[type=search]');
  const out = root.querySelector('[data-finder-results]');
  const run = (push) => {
    const q = input.value.trim();
    if (!q) { out.innerHTML = ''; return; }
    const hits = search(index, q);
    out.innerHTML = hits.length
      ? `<p class="result-count">${hits.length} match${hits.length === 1 ? '' : 'es'} for "${esc(q)}"</p>${hits.map(resultCard).join('')}`
      : `<p class="result-none">Nothing on this site matches "${esc(q)}". Check the number on the label inside the dispenser cover. Numbers from outside the United States are different and will not match.</p>`;
    if (push) history.replaceState(null, '', `?q=${encodeURIComponent(q)}`);
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); run(true); });
  input.addEventListener('input', () => run(false));
  const q = new URLSearchParams(location.search).get('q');
  if (q) { input.value = q; run(false); }
}

function initShared(root) {
  const out = root.querySelector('[data-shared-results]');
  const run = () => {
    const ids = [...root.querySelectorAll('input[name=d]:checked')].map((i) => i.value);
    if (!ids.length) { out.innerHTML = ''; return; }
    const { all, some } = sharedSupplies(index, ids);
    const row = (x) => `<li data-refill="${esc(x.refill.article)}"><strong>${link(x.refill)}</strong> ${esc(x.refill.name.v)} <span class="muted">(${caseText(x.refill)}${x.coverage < x.of ? `; listed for ${x.fits.map((id) => esc(getEntity(index, id).record.article)).join(', ')}` : ''})</span></li>`;
    out.innerHTML = `<h3>${ids.length === 1 ? 'Refills listed for this dispenser' : `Listed for all ${ids.length} selected dispensers`}</h3>
${all.length ? `<ul class="result-list" data-shared-all>${all.map(row).join('')}</ul>` : '<p data-shared-all-none>No single refill is listed by the manufacturer for every dispenser you selected.</p>'}
${some.length ? `<h3>Listed for only some of them</h3><ul class="result-list" data-shared-some>${some.map(row).join('')}</ul>` : ''}`;
  };
  root.addEventListener('change', run);
}

// ------------------------------------------------------------ calculators
const num = (form, n) => { const v = form.elements[n].value; return v === '' ? NaN : Number(v); };

function sentence(res, unit) {
  if (!res) return 'Enter a number in each box (zero or more).';
  const u = unit || 'units';
  if (res.cases === 0) return `No order needed: stock on hand covers the ${res.unitsUsed} ${u} you expect to use.`;
  return `Order <strong>${res.cases} case${res.cases === 1 ? '' : 's'}</strong> (${res.unitsOrdered} ${u}). Expected use is ${res.unitsUsed} ${u}; you would have ${res.unitsLeftOver} left over${res.weeksCovered ? `, enough for about ${res.weeksCovered} weeks in total` : ''}.`;
}

function initCalc(root) {
  const form = root.querySelector('form');
  const out = root.querySelector('[data-calc-out]');
  const run = () => {
    const opt = form.elements.refill.selectedOptions[0];
    const res = casesNeeded({ unitsPerCase: Number(opt.dataset.upc), dispensers: num(form, 'dispensers'), unitsPerDispenserPerWeek: num(form, 'rate'), weeks: num(form, 'weeks'), onHand: num(form, 'onHand') });
    out.innerHTML = sentence(res, opt.dataset.unit);
    out.dataset.cases = res ? String(res.cases) : '';
  };
  form.addEventListener('input', run);
  form.addEventListener('submit', (e) => e.preventDefault());
  run();
}

function initRestock(root) {
  const form = root.querySelector('form');
  const listEl = root.querySelector('[data-restock-list]');
  const copyBtn = root.querySelector('[data-restock-copy]');
  const clearBtn = root.querySelector('[data-restock-clear]');
  const msg = root.querySelector('[data-restock-msg]');
  const lines = [];
  const render = () => {
    copyBtn.disabled = clearBtn.disabled = lines.length === 0;
    if (!lines.length) { listEl.innerHTML = '<p class="empty">Nothing on the list yet.</p>'; return; }
    const totalCases = lines.reduce((s, l) => s + l.res.cases, 0);
    listEl.innerHTML = `<div class="table-scroll"><table class="data"><caption>Your restock list</caption><thead><tr><th scope="col">Article</th><th scope="col">Refill</th><th scope="col">Cases</th><th scope="col">Units</th><th scope="col"><span class="visually-hidden">Remove</span></th></tr></thead><tbody>
${lines.map((l, i) => `<tr data-line="${esc(l.refill.article)}"><th scope="row">${link(l.refill)}</th><td>${esc(l.refill.name.v)}<br><span class="muted">${l.dispensers} dispensers × ${l.rate} per week × ${l.weeks} weeks${l.onHand ? `, ${l.onHand} on hand` : ''}</span></td><td data-cases>${l.res.cases}</td><td>${l.res.unitsOrdered} ${esc(l.refill.unit_label)}</td><td><button type="button" data-remove="${i}" aria-label="Remove ${esc(l.refill.article)}">Remove</button></td></tr>`).join('')}
</tbody><tfoot><tr><th scope="row" colspan="2">Total</th><td data-total-cases>${totalCases}</td><td colspan="2">${lines.length} line${lines.length === 1 ? '' : 's'}</td></tr></tfoot></table></div>`;
  };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const refill = getEntity(index, form.elements.refill.value).record;
    const line = { refill, dispensers: num(form, 'dispensers'), rate: num(form, 'rate'), weeks: num(form, 'weeks'), onHand: num(form, 'onHand') };
    const res = casesNeeded({ unitsPerCase: refill.units_per_case.v, dispensers: line.dispensers, unitsPerDispenserPerWeek: line.rate, weeks: line.weeks, onHand: line.onHand });
    if (!res) { msg.textContent = 'Enter a number in each box (zero or more).'; return; }
    msg.textContent = '';
    const at = lines.findIndex((l) => l.refill.id === refill.id);
    if (at >= 0) lines.splice(at, 1, { ...line, res }); else lines.push({ ...line, res });
    render();
  });
  listEl.addEventListener('click', (e) => {
    const b = e.target.closest('[data-remove]');
    if (b) { lines.splice(Number(b.dataset.remove), 1); render(); }
  });
  clearBtn.addEventListener('click', () => { lines.length = 0; render(); msg.textContent = ''; });
  copyBtn.addEventListener('click', async () => {
    const text = lines.map((l) => `${l.res.cases} case${l.res.cases === 1 ? '' : 's'} - Tork ${l.refill.article} ${l.refill.name.v} (${l.refill.units_per_case.v} ${l.refill.unit_label}/case)`).join('\n');
    try { await navigator.clipboard.writeText(text); msg.textContent = 'List copied.'; }
    catch { msg.textContent = 'Copy is blocked in this browser. Select the table and copy it instead.'; }
    root.dataset.lastCopy = text;
  });
  render();
}

document.querySelectorAll('[data-finder]').forEach(initFinder);
document.querySelectorAll('[data-shared]').forEach(initShared);
document.querySelectorAll('[data-calc]').forEach(initCalc);
document.querySelectorAll('[data-restock]').forEach(initRestock);
document.documentElement.dataset.appReady = '1';
