// Data check on its own (the build runs the same rules and refuses to continue on any error).
import { loadDb, productionBlockers, sourceErrors } from './lib.mjs';
import { validateData } from '../src/lib/validate.mjs';

const db = loadDb();
const errors = [...validateData(db), ...sourceErrors(db)];
if (errors.length) {
  console.error(`${errors.length} data error(s):`);
  for (const e of errors) console.error('  - ' + e);
  process.exit(1);
}
const facts = JSON.stringify([db.dispensers, db.refills, db.accessories]).match(/"ev":\[/g)?.length ?? 0;
console.log(`Data OK: ${db.pages.length} pages, ${db.dispensers.length} dispensers, ${db.refills.length} refills, ${db.compat.length} compatibility rows, ${db.procedures.length} procedures, ${facts} evidenced facts, ${db.evidence.length} ledger entries.`);
const blockers = productionBlockers(db);
console.log(blockers.length ? `Publication is blocked (${blockers.length}):\n` + blockers.map((b) => '  - ' + b).join('\n') : 'Publication gate: clear.');
