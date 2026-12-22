# Outstanding issues for independent review

Tork preview, built 2026-12-22. Nothing here has been deployed or submitted to a search
engine. The public build is blocked until sections 1 and 2 are resolved.

## 1. The build package and master specification were never available

`FacilityReference-Build.zip`, the master specification, the researched dataset, the page
briefs and the existing build-blocking tests could not be found anywhere this session
could reach: not in the repository, not on the build machine, not in uploaded files, not in
Google Drive or Gmail, and not in any other session. The user's computer folders were
listed as unavailable.

Everything in this preview was therefore built from the written build directive and the
research already in the repository. That means:

- **The 25-page list is my selection**, not the one in the page briefs. It is in
  `url-inventory.csv`. It needs comparing with the briefs, page by page.
- **The dataset was collected fresh** (see section 2). It needs comparing with the
  researched dataset. Where they differ, neither should be assumed right until checked
  against Tork's page.
- **The 38 build-blocking tests are new.** They cover the rules stated in the directive.
  Any test in the original package that has no equivalent here needs adding.
- Architecture decisions that the master specification may have made differently: static
  site with no dependencies, JSON data files, one page per dispenser family with colour
  variants grouped, URL scheme `/tork/<dispenser-name>/`.

## 2. Every product fact still needs a direct check against Tork's website

The build machine could not open torkglobal.com (blocked by its network policy). Facts
were read through a web-search relay limited to torkglobal.com, which returns a written
summary of a page, not the page itself. Only US pages (`/us/en/`) were accepted.

Summaries of the same page did not always agree. In particular, they disagreed on whether
a dispenser page's compatible-products block listed article numbers or only the system
name. A pairing was recorded when at least one summary attributed that article number to
that dispenser on a US page.

Consequences:

- All 332 ledger entries are marked `search-relay` / `pending-direct-check`.
- Of 88 dispenser and refill pairs, **13 were seen on both the dispenser page and the
  refill page; 75 were seen on one page only** (54 on a refill page, 21 on a dispenser
  page). The one-page rows are the most likely to be wrong and should be checked first.
  `compatibility-matrix.csv` has a `confidence` column.
- Step-by-step procedures were paraphrased from summaries of Tork's guides. The wording
  and order of steps need checking against the guides.

Until this check is done, the site's central claim ("Tork lists this refill for this
dispenser") is unproven for most rows. The preview banner says so on every page.

## 3. Fields left empty because no manufacturer evidence was found

Of 27 dispensers (full table in `field-coverage.csv`):

| Field | Dispensers with evidence |
| --- | --- |
| Compatible refill SKUs | 27 |
| Replacement key part number | 0 |
| Battery type | 2 |
| Battery quantity | 0 |
| Indicator light meanings | 2 |
| Troubleshooting procedure | 22 |
| Opening instructions | 20 |
| Loading instructions | 10 |
| Installation and mounting | 8 |
| Manufacturer manual | 0 |
| Replacement components | 6 |
| Discontinued / successor | 3 |
| Dimensions | 13 |
| Colour | 24 |

What that means in practice:

- **Keys.** No US Tork page gave a key part number or key type. The keys page reports
  only what Tork says (use a key from another Tork dispenser, or contact Tork; do not
  force the lock). There is measured demand for this ("tork paper towel dispenser key",
  320 searches a month), and the page cannot yet answer "which key do I buy".
- **Manuals.** No PDF or manual link surfaced through search for any dispenser. Tork has
  instruction-video pages (for example `torkglobal.com/iv/h5/ele/`) that are outside the
  US path and were not used.
- **Batteries.** Type is recorded only for the Matic Automatic (5511284, 5511204), and
  only because Tork's battery-life footnote names a battery; quantity is not stated
  anywhere. PeakServe Automatic has a battery-life figure but no type or count.
- **Indicator lights.** Only the sensor soap dispenser has light meanings (flashing red,
  steady red), from Tork's soap guide. Nothing was found for towel dispensers, including
  the "yellow light flashing" query seen in autocomplete.
- **Mounting heights.** None found. The soap install guide gives only a 6-inch clearance.

## 4. Specific facts the reviewer should look at

| Item | What is uncertain | What the preview does |
| --- | --- | --- |
| 5510282 and its refills | First search listed six refills; later searches listed two on the dispenser page and two more from refill pages | Shows 290088, 290094, 290095, 290096 |
| 5511284, 5511204 battery | "Duracell MN1300DBK 1.5V alkaline" comes from a test footnote, not a specification line | Shown with that qualification; quantity empty |
| 5511284, 5511204 dimensions | Returned figures look like carton sizes | Left empty |
| Matic feed and jam steps | Tork's guide says "Tork Matic"; the "push the bar" step describes the manual dispenser | Applied to 5510282 and 5510202 only, not the Automatic |
| 290094 roll length | Returned as 300 ft, short beside sibling rolls at 575 to 900 ft | Left empty |
| 105066 case size | Page prints 3,240 towels per case and 270 per bundle; 12 bundles is that division, supported by adapter pages showing 12 | Shown as 12 bundles; ledger states the basis |
| 105065 with 552520, 552538 | Not confirmed on a US page | Page says it is confirmed for 552528 and 552530 only |
| 105065 with 552540 | Rests on the battery-life sentence naming 105065 | Recorded; one-side |
| 552548 capacity | Returned as 1,230 towels, the Mini's figure | Left empty |
| 552540 dimensions | Width and length appear swapped | Left empty |
| 553028, 553020, 302030 colour | Not in the page titles returned | Left empty |
| 302028, 302030, 302020 system | Title says H2, system field says "H23 - Standard Multifold Towel" | Shown as printed, with the discrepancy noted |
| MB579 | Two US URLs disagree (2-ply, 16 packs vs 1-ply, 12 units) | Case size and ply left empty |
| 420590, 424824 case size | Conflicting counts between snippets | Left empty |
| 472884 case size | 36 on its own page, 12 on a dispenser page card | Shown as 36 |
| 581508, 581500 dimensions | Height and depth look transposed on Tork's page | Left empty |
| 581508 replaces 570028A, 571508 | Attributed to a listing page, not the product page | Shown; cited to the listing page |
| 571608, 571600 batteries | "4 C batteries" is from Tork's guide for Intuition sensor soap dispensers, not the product pages | Shown as a procedure with that scope; battery field empty |
| 401800 with 581508, 581500 | The named list was on the Canadian page only | Not recorded for those two |
| 100230 with 559028A | Appears only under "you might also be interested in" | Not recorded |
| Key direction | Key method turns clockwise; push-button method turns counter-clockwise. Probably the two lock modes, but worth reading on the page | Shown as two separate methods |
| 290096 | Two names on the US site | Uses the category-page name |

The collectors' full notes, including everything not found, are in `research-raw/`.

## 5. Not present, by design or for want of information

- **No Amazon links, ASINs or prices.** amazon.com could not be opened from the build
  machine and no ASIN was verified. `data/amazon.json` is empty and `links_active` is
  false. No Associates tag is known. Each refill row shows "Amazon listing not yet
  verified" in the preview and nothing in a public build.
- **Publisher name, contact email, analytics service.** Placeholders on `/about/`,
  `/contact/` and `/privacy/`. A public build stops while any placeholder remains.
- **No product images.** None were licensed or supplied.
- **No hosting configuration.** Headers, redirects, the 404 page and the Cloudflare
  project setup are not included because nothing is being deployed.
- **Checked in Chromium only**, at 1280 px and 390 px. Not checked in Safari or Firefox,
  and not with a screen reader.

## 6. Scope notes

- The two PeakServe pages (full size and Mini) were merged into one because the
  duplicate-content test found them 78% alike. The freed slot went to the Mini Jumbo T2
  toilet paper dispenser (555028A, 555020A). The count is still 25.
- Tork SmartOne has no US pages and is not covered.
- Dispensers researched but not on the site are in `research-raw/` (for example Matic
  stainless and recessed models, Xpress Mini, OptiCore, Jumbo T1, stainless S4). None is
  linked or rendered.
- Keyword measurements for the 51 queued phrases and 30 brand phrases are in
  `research/` in the repository. The expansion recommendations are in
  `research/expansion-candidates-2026-12-22.md`.
