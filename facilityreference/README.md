# FacilityReference.com (local preview)

A static reference site that answers, for a specific commercial dispenser, which refills
its manufacturer lists for it, how it opens and loads, what it needs to keep running, and
how many cases to order. First release: Tork, 25 pages.

**Status: local preview only.** Not deployed, not submitted to any search engine. Every
page carries `noindex,nofollow`, `robots.txt` disallows everything, and no Amazon link is
active. A public build is refused by the build script until an independent review is
recorded (see `review/README.md`).

Read `deliverables/outstanding-issues.md` before relying on anything here.

## Run it

Needs Node 20 or later. No packages to install for the build or the unit tests.

```
npm run fetch:sources  # download the manufacturer pages and manuals into sources/ (needs curl and pdftotext)
npm run seed           # rebuild data/*.json from sources/; stops if any quoted wording is not in its source
npm run build          # validate data and sources, then write dist/ (preview)
npm test               # build, then the build-blocking tests
npm run preview        # serve dist/ at http://127.0.0.1:4173/
npm run test:browser   # real-browser checks, desktop and phone (needs Playwright + Chromium)
npm run screenshots    # deliverables/screenshots/ (needs Playwright + Chromium)
npm run deliverables   # URL inventory, evidence ledger, compatibility matrix, field coverage, source list
npm run package        # deliverables/facilityreference-source.zip
```

## How it is put together

| Path | What it is |
| --- | --- |
| `sources/tork/` | Dated copies of every Tork product page, guide and manual the data was read from, plus `manifest.json` listing what to fetch. |
| `data/*.json` | The database. Generated from `sources/` by `scripts/seed-data.mjs`; edit the script, not the JSON. |
| `data/evidence.json` | The evidence ledger. Every fact points at one or more entries here; each entry holds the exact source wording. |
| `data/compat.json` | Dispenser and refill pairs. The only source of compatibility. |
| `data/pages.json` | The 25 pages. Nothing is rendered that is not listed here. |
| `data/amazon.json` | ASIN mapping. Empty. Links stay off until entries are verified and a tag is set. |
| `src/lib/lookup.mjs` | Lookup engine shared by the build, the tests and the browser. |
| `src/lib/validate.mjs` | Data rules. Any violation stops the build. |
| `src/templates.mjs` | Page renderers. |
| `src/assets/` | Stylesheet and the browser script for the finder and calculators. |
| `scripts/` | Build, preview server, checks, screenshots, deliverables, packaging. |
| `tests/` | Build-blocking tests. |
| `research-raw/` | The first research pass, gathered through a search relay before the manufacturer site could be opened. Kept as a record; the site no longer reads it. |
| `review/` | Instructions for the independent reviewer and where approval is recorded. |
| `deliverables/` | Files for review. |

### Database fields

Each dispenser record can hold, each with its own evidence: name, colour, system label,
power, capacity, dimensions, material, mounting, lock, key part number, indicator
features, battery type, battery quantity, battery life, installation and mounting
statements, manuals, replacement parts, accessories, and lifecycle (status, models it
replaces, successor). Compatible refills live in `compat.json`. Opening,
loading, troubleshooting, battery, indicator, installation and maintenance steps live in
`procedures.json`, each tied to the dispensers it applies to and carrying a scope note
that says how specific the manufacturer's guidance is.

A fact is `{ "v": value, "ev": ["E012"] }`. A field with no evidence is absent, and the
page leaves that line or section out. `deliverables/field-coverage.csv` shows which
fields are filled for which dispenser.

### Rules the build enforces

- Evidence must be a page on the manufacturer's US site, or a manual on the
  manufacturer's file host that one of those pages links to. Each entry carries the
  claim, the exact wording, the stored copy it was read from, the date and its review
  status.
- The exact wording must be present in the stored copy, and the stored copy must be
  the one the entry was written against. Otherwise the build stops, in preview too.
- A compatibility row must quote both product pages: the dispenser's page naming the
  refill and the refill's page naming the dispenser.
- Compatibility comes only from rows in `compat.json`, and a row needs evidence naming
  the article numbers. The engine has no code path that matches on system code; a test
  proves two products sharing a code do not match without a row.
- Exactly 25 pages. Adding a dispenser without assigning it to a page in `pages.json`
  fails the build; no page is created automatically.
- Titles, descriptions and headings are unique and within length limits.
- An Amazon link renders only for a product marked verified with a recorded check, with
  links switched on and an Associates tag set.
- Model pages must lead with the refill answer, show exactly the database matches, carry
  sources, and must not be near-copies of one another (the test compares five-word
  sequences; it is what caused the two PeakServe pages to be merged into one).

### Lookup engine

`search`, `resolveAlias` (model-number aliases: spaces, dashes, brand prefix, missing
suffix letter), `refillsForDispenser`, `dispensersForRefill`, `sharedSupplies` (refills
listed for all, or only some, of a set of dispensers), `relatedDispensers`,
`casesNeeded` and `restockList`.

Case formula: cases = (dispensers × refills used per dispenser per week × weeks − units
on hand) ÷ units per case, rounded up, never below zero. A refill with no case size on
file is left out of the calculators.

## Adding a brand later

1. Register the manufacturer's US site and manual host in `MANUFACTURER_SOURCES` in `src/lib/validate.mjs`.
2. Add a `sources/<brand>/manifest.json`, extend `scripts/fetch-sources.mjs` for that site's page format, and fetch.
   Then add the curated entries, each with its exact wording, to the seed script.
3. Raise `PAGE_LIMIT` deliberately and add the pages to the inventory by hand.
4. Run the tests, the browser checks and the independent review again.
