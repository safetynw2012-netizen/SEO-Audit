# Outstanding issues for independent review

Tork preview, rebuilt 2026-12-23. Nothing here has been deployed or submitted to a search
engine. The public build is refused until sections 1 and 2 are resolved.

## 1. The build package and master specification are still missing

`FacilityReference-Build.zip`, the master specification, the researched dataset, the page
briefs and the existing build-blocking tests could not be found anywhere this session
could reach. Checked again on 2026-12-23: the repository, the build machine, the upload
folders, Google Drive, Gmail, other sessions and published artifacts. The owner's computer
folders are listed as unavailable to a cloud session.

Everything in this preview was built from the written build directive, Tork's own
website and manuals, and the keyword research already in the repository. So:

- **The 25-page list is my selection**, not the one in the page briefs. It is in
  `url-inventory.csv` and needs comparing with the briefs, page by page.
- **The dataset was read fresh from Tork** (section 2). It needs comparing with the
  researched dataset. Where they differ, Tork's current page decides.
- **The 42 build-blocking tests are new.** They cover the rules in the directive. Any
  test in the original package with no equivalent here needs adding.
- Decisions the master specification may have made differently: a static site with no
  dependencies, JSON data files, one page per dispenser family with colour variants
  grouped, and the URL scheme `/tork/<dispenser-name>/`.

**What is needed:** the zip, or the specification and briefs, placed in the repository,
uploaded to the session, or put in a Google Drive folder the session can read.

## 2. Evidence: read directly from Tork and machine-checked, not yet independently reviewed

This replaces the earlier position, in which every fact had come through a search relay.

Tork's website and its manual host were opened to the build machine on 2026-12-23. The
data was then rebuilt from the source:

- 106 sources are stored in `sources/tork/` with their download time and checksum:
  79 product pages, 7 how-to guides and 20 manuals. `source-snapshots.csv` lists them.
  93 of them are cited.
- All 1,113 ledger entries carry the exact wording they rest on. The build checks that
  the wording is in the stored copy and stops if it is not. All 1,113 pass.
- All 1,113 are marked `pending-independent-review`. The check above proves the wording
  exists. It does not prove it was applied to the right article number or summarised
  fairly. A person who did not enter the data has to do that. `review/README.md` has
  the steps.

What the reviewer should know about how wording was matched:

| Where the wording was found | Entries | What that means |
| --- | --- | --- |
| Product data inside the page | 966 | Tork's product pages are generated from a product record embedded in the page. These entries quote a field from it as a label and value, such as `Spec Height: 14.65 in` or `Works with: [290088]`. The same values are visible on the page. The label is mine; the value is Tork's. |
| Visible page text | 79 | Verbatim sentences from product pages and how-to guides. |
| PDF text layer | 68 | Verbatim text from manuals. |

### Compatibility

- Tork's pages list **151** dispenser and refill pairs for the 27 dispensers. Every one
  is listed on the dispenser's page and again on the refill's page. A pair that is not
  on both pages is not shown, and a test fails if the site and Tork's lists differ.
- The earlier search-relay dataset had 88 pairs. All 88 are confirmed; none was wrong.
  It was missing 63.
- The visible "Works with" block on a Tork dispenser page shows eight products until it
  is expanded. The full list is in the page's product record. A reviewer checking by
  eye needs to expand it.

### Procedures

30 step-by-step procedures. 11 come from manuals that name the article numbers. 19 come
from Tork's general how-to guides, which do not name article numbers. Each procedure
carries a scope line saying which kind it is. Steps are my paraphrase; the quoted
wording under Sources is Tork's. The reviewer should read the steps against the guide.

## 3. Fields filled and fields left empty

Of 27 dispensers (full table in `field-coverage.csv`):

| Field | Dispensers with evidence | Before (search relay) |
| --- | --- | --- |
| Compatible refill SKUs | 27 | 27 |
| Replacement key part number | 6 | 0 |
| Battery type | 4 | 2 |
| Battery quantity | 4 | 0 |
| Battery life | 4 | not counted |
| Indicator light or refill indicator | 15 | 2 |
| Troubleshooting procedure | 27 | 22 |
| Opening instructions | 23 | 20 |
| Loading instructions | 12 | 10 |
| Mounting type (wall or counter) | 27 | 8, counted together with installation |
| Installation statement or mounting height | 12 | see the line above |
| Cleaning and upkeep | 16 | not counted |
| Manufacturer manual or document | 25 | 0 |
| Replacement parts from a service manual | 6 | 0 |
| Accessories | 6 | 6 |
| Discontinued, replaced or replacing | 7 | 3 |
| Dimensions | 27 | 13 |
| Colour | 27 | 24 |

All 50 refills now have a manufacturer case size.

Why the remaining gaps exist:

- **Key part number (21 empty).** Tork's service manuals for the T2, T26 and M2
  dispensers name key 200260, and the M2 manual calls it the key "for all Tork
  dispensers". The part number is shown on a model page only where that model's own
  manual names it. The keys page quotes the "for all Tork dispensers" line. Whether to
  show 200260 on every lockable model is a decision for the reviewer.
- **Batteries (23 empty).** Most of the dispensers are manual. For the sensor soap
  dispenser (571608, 571600) Tork's product pages give no battery type. Tork's general
  soap guide says four C batteries for Intuition sensor dispensers; that is shown as a
  procedure with its scope stated, and the battery field is left empty.
- **Replacement parts (21 empty).** Only the T2, T26 and M2 service manuals list part
  numbers.
- **Mounting height (15 empty).** Stated only in the T2, T26 and M2 manuals. The
  PeakServe Automatic manual gives placement limits but its height is in a drawing.
- **Manuals (2 empty).** Tork's pages for 5511284 and 5511204 list no document.
- **Picture-only manuals.** The manuals for 581500/581508, 553020/553028,
  552520/552528, the OptiServe 4-roll and most of the 571600/571608 manual are drawings
  with little or no text. They are linked, and no steps are described from them.

## 4. Specific facts the reviewer should look at

| Item | What to check | What the preview does |
| --- | --- | --- |
| PeakServe Automatic yellow light (552540, 552548) | The manual shows a yellow light under the heading "Paper", followed by loading steps. It is a drawing; the only text is the word "Yellow". Ledger entry E143. | Describes what the manual shows and does not state a meaning beyond it |
| Matic Automatic power (5511284, 5511204) | Tork's record gives dispenser type "Manual" while its benefits list says "Sensor" | Shows sensor operated, cited to the benefits line |
| Matic Automatic battery type | "Four D alkaline" is from the AC power kit manual for the Matic Automatic, not the dispenser's own page. The page's footnote names Duracell MN1300 (a D cell). | Shown, cited to both |
| Dimension labels | Tork's height, width and depth look swapped on some pages: 553020/553028 (height 4.25 in, depth 18.50 in), 581500/581508 (height 3.90 in, depth 11.40 in), 552540/552548 (width 4.04 in), 5511204/5511284 (depth 15.35 in) | Shown exactly as Tork lists them, labelled "as listed by Tork" |
| 473620 against 473628 | Same dispenser in two colours, but Tork lists different sizes (7.36 x 13.07 x 13.07 in against 12.71 x 12.60 x 6.85 in), different systems (T7 against T7 and T5) and two more refills for the black one (472887, 472889) | Shown per article number, with a note that the lists differ |
| 110291A with 555620, 555628 | The 2018 T26 service manual lists it as a refill option. Neither current product page does. | Not shown |
| 555620, 555628 | Tork marks both "will be discontinued soon" and names no successor | Notice shown on the page |
| 302020, 302028, 302030 system | Tork lists both "H23 - Standard Multifold Towel" and "H2 - Multifold Hand Towel System" | Both shown as printed |
| 290088 name | Tork's page spells it "1-Py" | Shown as Tork spells it |
| Matic feed and jam steps | Tork's guide says "Tork Matic"; the steps describe pushing a bar | Applied to the manual 5510282 and 5510202 only |
| Sensor soap lights and batteries (571608, 571600) | From Tork's guide for Intuition sensor soap dispensers. The product pages do not use the Intuition name. | Shown with that scope stated |
| Lost-key advice | From Tork's guides; applied to every dispenser except the countertop models, which open with buttons | Shown with scope |
| Key direction | Key method turns clockwise; switching to push-button turns counter-clockwise | Shown as two separate methods |
| Refill names | Some refills share a name on Tork's site (420580 and 424824; MK520A and MK530A; three centerfeed rolls) | Told apart by article number, case size and sheet count |

Questions from the earlier report that the direct read settled: 5510282 takes six
refills; 290094 is 300 ft; MB579 is 2-ply in cases of 16; 100230 is listed for 559028A;
401800 is listed for 581508 and 581500; 105065 is listed for every PeakServe model.

## 5. Not present, by design or for want of information

- **No Amazon links, ASINs or prices.** amazon.com cannot be opened from the build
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
- **Source copies are dated 2026-12-23.** If Tork changes a page, `npm run
  fetch:sources` then `npm run seed` rebuilds from the current pages and stops on any
  wording that has gone.
- **The stored copies hold Tork's text, and this repository is public.** `sources/tork/`
  contains the text of Tork's product pages, guides and manuals so the quote check can
  be repeated. The site does not publish them, but anyone can read them on GitHub.
  Decision needed from the owner: make the repository private, move the site to its
  own private repository, or cut the stored copies down to the quoted passages.

## 6. Scope notes

- Still 25 pages. No page is generated automatically; adding a dispenser without
  assigning it to a listed page fails the build.
- The two PeakServe pages (full size and Mini) are one page because the
  duplicate-content test found them 78% alike. The freed slot is the Mini Jumbo T2.
- The first research pass (search relay) is kept in `research-raw/` as a record. The
  site no longer reads it.
- Dispensers Tork lists but the site does not cover (for example Matic stainless and
  recessed models, Xpress Mini, OptiCore, Jumbo T1, stainless S4) are not linked or
  rendered.
- Keyword measurements for the 51 queued phrases and 30 brand phrases are in
  `research/` in the repository. The expansion recommendations are in
  `research/expansion-candidates-2026-12-22.md`. The five expansion manufacturers'
  websites and amazon.com are still closed to the build machine, so those
  recommendations rest on search results and measured keyword data, not on direct reads.
