# UK affiliate audit — safetynw.com

- **Site:** https://www.safetynw.com/
- **Audit date:** 2026-12-16
- **Market:** United Kingdom (pages declare `lang="en-GB"`, "Applies to Great Britain")
- **Business model:** Amazon UK affiliate publisher (PPE and safety equipment guides)
- **Fix files:** `fixes/safetynw-com/`

---

## 0. Where these findings come from

This report combines two things:

1. **An audit summary supplied by the site owner on 2026-12-16.** It
   covered a crawl of the 121 live pages, Search Console and GA4 for
   17 November – 14 December 2026, every Amazon link and 449 external
   source destinations. Its two attachments
   (`SafetyNW-UK-Affiliate-Audit.html` and
   `SafetyNW-Claude-Work-Order.md`) were **not** supplied, so their
   per-page records are not reproduced here.
2. **An independent re-crawl on 2026-12-16** of every URL in
   `sitemap-index.xml`, run from this repository
   (`fixes/safetynw-com/tools/extract.py`), plus a mobile render of two
   pages in headless Chromium (iPhone 13 profile, 390 px wide).

Each finding is tagged:

- `[CONFIRMED]` — reproduced in the re-crawl.
- `[REPORTED]` — taken from the supplied summary and **not** checked
  here. This covers all Search Console and GA4 figures (the Search
  Console property is not connected to any tool this session could
  reach), Amazon's commission and programme rules, and the status of
  external links (HSE, GOV.UK, legislation.gov.uk and manufacturer
  hosts are outside this environment's network allowlist).
- `[NEW]` — found in the re-crawl and not in the supplied summary.

No change was made to the live site.

---

## 1. Verdict

Keep the site live. Pause new articles until two things are fixed, in
this order:

1. **The respiratory "Ready to buy?" block**, which promotes filtering
   masks on pages whose own first sentence says filtering masks are
   unsuitable (section 3.1). This is a safety-accuracy problem, not an
   SEO one, and it is a one-template fix.
2. **Amazon attribution and link targets** (sections 3.2 and 3.3). All
   710 buttons carry a tag in the US format and all 710 go to search
   results.

The technical build is clean and needs nothing. Search data covers five
days of impressions and no clicks, so it supports "Google has found the
site and files it under the UK", and nothing stronger.

---

## 2. Claim-by-claim verification

| Claim in supplied summary | Supplied figure | Re-crawl 2026-12-16 | Status |
| --- | --- | --- | --- |
| Live pages | 121 | 121 in sitemap, all HTTP 200 | CONFIRMED |
| Self-referencing canonicals | 121/121 | 121/121 | CONFIRMED |
| Indexable (no `noindex`) | 121/121 | 121/121 | CONFIRMED |
| Duplicate titles / descriptions | 0 / 0 | 0 / 0 (none missing; one `<h1>` on every page) | CONFIRMED |
| Broken internal links / anchors | 0 / 0 | 0 / 0 | CONFIRMED |
| Amazon buttons | 710 | 710 | CONFIRMED |
| Pages with Amazon links | 96 | 96 | CONFIRMED |
| Unique product IDs | 297 | 297 (`data-product`), each with exactly one search query | CONFIRMED |
| Direct product links | 0 | 0 | CONFIRMED |
| Search-result links | 710 | 710, all `amazon.co.uk/s?k=…` | CONFIRMED |
| Tracking ID | `safetynw04-20` | `safetynw04-20` on all 710 | CONFIRMED |
| Buying guides | 38 | 38 (pages with an "Our picks" list) | CONFIRMED |
| Buying guides with an HTML table | 6 of 38 | 6 of 38 | CONFIRMED |
| Reference articles with ≥10 Amazon buttons | 18 | 18 | CONFIRMED |
| Pages with `<img>` elements | 0 | 0 (art is inline SVG; no `og:image` either) | CONFIRMED |
| Footwear reference page: Amazon buttons before the explanation | 26 | 26, all above the first explanatory heading | CONFIRMED |
| Same page, mobile: explanation starts at | 7,270 px | 7,321 px of a 15,667 px page | CONFIRMED (within rendering tolerance) |
| Guides with no manufacturer evidence link | 8 guides, 48 picks | 8 guides, 48 picks | CONFIRMED |
| Two-pack paint page promotes the FFP3 guide | yes | yes, first link under the answer | CONFIRMED |
| All 18 respiratory reference pages share the same four shopping links | yes | yes, identical block on all 18 | CONFIRMED |
| External source destinations | 449 | 450 unique URLs (fragments removed) | CONFIRMED, off by one |
| 72 legislation.gov.uk links | 72 | 72 unique URLs | CONFIRMED (count only) |
| 1 wrong GOV.UK link, 3 redirecting manufacturer PDFs | — | not testable from here | REPORTED |
| Search Console and GA4 figures (section 4) | — | property not connected | REPORTED |
| Amazon UK commission rates, OneLink eligibility | — | not checked | REPORTED |

The supplied summary is accurate on every point that could be tested.

---

## 3. Findings, in priority order

### 3.1 P0 — Respiratory pages promote equipment their own text rules out `[CONFIRMED]` + `[NEW]`

Every reference page carries a "Ready to buy?" line directly under the
answer box. The line is built per **section**, not per page: all 18
respiratory reference pages show the same four links, in the same
order, starting with the FFP3 dust mask guide.

On three pages that contradicts the sentence immediately above it:

| Page | First sentence of the page | What the block then promotes |
| --- | --- | --- |
| `/respiratory/two-pack-paint-respirator/` | "No filtering mask is suitable." | FFP3 dust masks, powered respirators, reusable half masks. The page body rules out all three by name. |
| `/respiratory/respirator-for-beards/` `[NEW]` | "No tight-fitting mask is suitable over a beard or stubble" | FFP3 dust masks, spray-painting half masks, reusable half masks: all tight-fitting. |
| `/respiratory/spray-painting-mask/` `[NEW]` | "…a dust mask is not enough" | FFP3 dust masks, first in the list. |

The two-pack page is the serious one. Isocyanate paint mist causes
occupational asthma, and the page correctly quotes HSE that the
equipment must be air-fed. A reader who stops at the first link is sent
to a guide for a product class that gives no adequate protection for
that job.

The products in each page's own "What to buy" box are appropriate (the
two-pack page lists only air-fed kit; the beards page lists only
loose-fitting units). The fault is confined to the shared link block.

**Fix.** Make the block a per-page list, defaulting to empty rather
than to the whole section. A proposed list for all 18 pages, derived
from each page's own answer and product box, is in
`fixes/safetynw-com/data/respiratory-ready-to-buy-proposed.csv`. The
three rows marked HARD RULE follow directly from the page text; the
other 15 are relevance trims and should be confirmed by whoever signs
off the respiratory content.

The same section-wide block appears on all 66 reference pages across
the 11 categories (`data/ready-to-buy-current.csv`). Outside
respiratory it is a relevance problem rather than a safety one (the
ladders block lists nine guides on every page), but the per-page fix
should be applied everywhere.

### 3.2 P0 — Confirm that Amazon is crediting `safetynw04-20` on amazon.co.uk `[CONFIRMED tag, UNVERIFIED attribution]`

All 710 links point at `www.amazon.co.uk` and carry
`tag=safetynw04-20`. Amazon store IDs ending `-20` are issued by the US
programme; UK programme IDs end `-21`. The supplied summary notes that
Amazon's OneLink arrangement can let a US account earn from other
marketplaces, and recommends checking before changing anything. That is
the right call, and it cannot be settled from outside the Associates
account.

**How to settle it (owner action, about ten minutes):**

1. Sign in to Amazon Associates **UK** (affiliate-program.amazon.co.uk)
   and look at the tracking IDs on the account. If `safetynw04-20` is
   not listed there, UK clicks on these links are very likely
   uncredited.
2. Click one live button, then check the UK report for that tracking ID
   the next day. A recorded click settles it.
3. If the UK account has its own ID (`…-21`), the tag is set in one
   place in the site build and is a one-line change.

Cost of the problem so far is close to nil (Search Console reports no
Google clicks yet and GA4 one affiliate click), which is the reason to
fix it now rather than after traffic arrives.

### 3.3 P1 — Replace search links with verified product links `[CONFIRMED]`

Every button opens an Amazon search for a model name, for example
`/s?k=Timberland PRO Hypercharge composite S3 safety boot`. For safety
products this is a real accuracy risk as well as a conversion cost: the
page states a specific certification (say, EN ISO 20345 S3 WR HRO SRC)
and the search page shows whatever Amazon ranks for those words,
including other models, other ratings and sponsored listings.

**Fix.** Add one optional `asin` field per product and render
`https://www.amazon.co.uk/dp/<ASIN>?tag=<tag>` when it is present,
keeping the search link as the fallback when it is not.
`data/amazon-products.csv` lists the 297 products by number of
buttons: the top 60 cover 271 of the 710 placements (38%), the top 100
cover 55%, and 95 products appear once. Start with the 209 picks on the
38 buying guides, where purchase intent is highest, then work down the
list.

Two rules while filling:

- Record the ASIN only after confirming the listing's model number and
  stated certification match the page. Where the listing is a size or
  colour family, link the parent listing.
- Do not guess. A wrong ASIN on a safety product is worse than a search
  link.

ASINs were not looked up for this audit (amazon.co.uk is not reachable
from this environment), so the `asin_TO_FILL` column is empty.

### 3.4 P1 — Reference pages lead with a long wall of buy buttons `[CONFIRMED]`

On `/safety-footwear/types-of-safety-footwear/` a phone reader scrolls
through 26 product cards, about 6,450 px or 41% of the page, between
the answer and the first explanatory heading. Eighteen reference pages
carry ten or more buttons in the same position.

**Fix.** On reference pages, cap the top box at three or four products
that match the page's question, and move the rest below the
explanation (or drop them in favour of a single link to the relevant
buying guide). These are informational queries; the page should answer
first.

### 3.5 P2 — Buying guides lack side-by-side comparison `[CONFIRMED]`

32 of 38 buying guides have no table. Each pick already has structured
fields in the markup (label, model, certification, note), so a
comparison table can be generated from existing data without new
research: model, certified standard and class, the one or two
attributes that separate the picks, and "best for".

### 3.6 P2 — Eight guides show no maker evidence for their picks `[CONFIRMED]`

The affiliate disclosure says "A product is listed only where its maker
states the certification shown, on the maker's own page or datasheet."
Eight guides (48 picks) link to no manufacturer source at all:

| Guide | Picks |
| --- | --- |
| `/eye-protection/safety-glasses-goggles-or-face-shield/` | 9 |
| `/ladders/securing-a-ladder/` | 7 |
| `/fire-and-co-alarms/heat-alarms/` | 6 |
| `/first-aid/eye-wash-in-the-workplace/` | 6 |
| `/head-protection/bump-cap-or-hard-hat/` | 5 |
| `/hearing-protection/electronic-and-bluetooth-ear-defenders/` | 5 |
| `/ladders/roof-ladders/` | 5 |
| `/ladders/scaffold-tower-safety/` | 5 |

In all 38 guides the evidence, where present, sits in the sources list
rather than next to the pick. Linking each pick's "Certified to" line
to the maker's datasheet would make the site's stated rule visible.

### 3.7 P2 — No images, no named author `[CONFIRMED]` + `[NEW]`

- No page has an `<img>` element or an `og:image`. Shared links and
  image search have nothing to show. Use original photographs or
  maker-supplied press images with permission; Amazon listing images
  may only be used through Amazon's own tools.
- No page names an author or reviewer, and the Article markup has no
  person attached. The disclosure states that "no one outside the site
  reviews pages before they are published." For respiratory, ladder and
  fire content this is the largest trust gap on the site. A named,
  qualified reviewer on the higher-risk categories would address both
  the supplied summary's "editorial authority" rating and the kind of
  error in 3.1.

### 3.8 P3 — External citations `[REPORTED]`

The supplied summary reports one reproducibly wrong GOV.UK link, three
manufacturer PDFs that now redirect to a general document centre, and
72 legislation.gov.uk links that returned errors from the government
host during testing and need a re-check. None could be tested here.
`data/external-links.csv` lists all 450 destinations with the number of
pages linking to each, as the worklist for that re-check.

### 3.9 Technical SEO — nothing to do `[CONFIRMED]`

All 121 pages return 200, self-canonicalise, are indexable, have unique
titles and descriptions and a single `<h1>`. No broken internal links
or anchors. Apex redirects to `www`. `robots.txt` allows everything and
points to `sitemap-index.xml`. Amazon links carry
`rel="sponsored nofollow noopener"`. The Amazon Associate statement is
on every page and affiliate links are labelled before the first button.

---

## 4. Search performance `[REPORTED — not verified]`

Figures from the supplied summary, 17 November – 14 December 2026:

| Metric | Result |
| --- | --- |
| Pages receiving Google impressions | 102 of 121 |
| Google impressions | 1,757 |
| UK impressions | 1,259 (71.7%) |
| Google clicks | 0 |
| Average UK position | 65.1 |
| GA4 sessions | 2 |
| Recorded affiliate clicks | 1 |

Impressions began on 10 December (3, 168, 296, 978, 312 across five
days; these sum to the 1,757 total).

How to read this:

- Five days is too short to judge ranking potential. The UK share is
  the useful signal: Google is placing the site in the intended market.
- A few queries were reported on page one with very small samples
  (for example "safety footwear", 27 impressions, position 9.5). Treat
  these as pages to watch, not as proven winners.
- `[NEW]` GA4 loads only after a visitor accepts the consent banner.
  That is correct for UK privacy rules, and it means GA4 sessions and
  affiliate-click events are a floor, not a count. Use Search Console
  clicks and Amazon's own click report as the traffic record.
- `[NEW]` The on-page tracking code works as written. Tested in
  headless Chromium (iPhone 13 profile) against the live site, with
  Google's hosts stubbed because they are not reachable from here:

  | Step | Result |
  | --- | --- |
  | First visit, no choice made | Banner shown; no Google request, no cookie, no `dataLayer` |
  | Buy button clicked before a choice | Nothing recorded |
  | "Accept", then a buy button | `gtag.js` requested for `G-VH40CKQGX2`; `affiliate_click` pushed with `page_path`, `product` and `placement` |
  | Next page | Banner stays hidden; GA4 starts without asking again |
  | "Reject" | No Google request, no `dataLayer` |

  What this does not show is whether GA4 stores and reports the event.
  `product` and `placement` appear in GA4 reports only if they are
  registered as event-scoped custom dimensions in GA4 Admin, and
  `affiliate_click` counts as a conversion only if it is marked as a
  key event there. Both are owner checks in the GA4 property.
- `[REPORTED, then CONFIRMED]` **Reject-then-accept bug.** A visitor
  who clicks "Reject", then reopens "Cookie settings" and clicks
  "Accept" on the same page is not tracked for the rest of that page
  view. Rejecting sets `window['ga-disable-G-VH40CKQGX2'] = true` and
  accepting never clears it, so `gtag.js` loads and sends nothing: the
  page view and any affiliate click on that page are lost. Tracking
  recovers on the next page load. The earlier test above missed this
  because it ran reject and accept in separate browser sessions.

  Fix, one line in the consent handler (tested against the live page
  with the script patched in the browser; the flag clears and GA4
  starts):

  ```js
  // before
  if (c === 'yes') { start(); return; }
  // after
  if (c === 'yes') { window['ga-disable-' + GA4_ID] = false; start(); return; }
  ```

  Impact is small: it affects only visitors who change their answer
  without leaving the page.
- `[REPORTED]` The owner's follow-up check found `affiliate_click` is
  already a key event and `product` is reporting, but `placement` is
  not available in GA4. Register `placement` as an event-scoped custom
  dimension in GA4 Admin; no site change is needed, the event already
  sends it.

---

## 5. Recommended order of work

| # | Action | Who | Section |
| --- | --- | --- | --- |
| 1 | Make "Ready to buy?" per-page; apply the three HARD RULE rows immediately | Site build | 3.1 |
| 2 | Confirm UK attribution for `safetynw04-20`; change the tag if not credited | Owner, in Associates | 3.2 |
| 3 | Add `asin` field; fill for the most-placed products first | Site build + owner | 3.3 |
| 4 | Cap top-of-page product boxes on reference pages | Site build | 3.4 |
| 5 | Generate comparison tables on the 32 guides without one | Site build | 3.5 |
| 6 | Add maker evidence links to the 8 guides / 48 picks | Content | 3.6 |
| 7 | Named reviewer for respiratory, ladders, fire; add images | Owner | 3.7 |
| 8 | Re-check the 450 external destinations | Content | 3.8 |

After items 1–3, the supplied summary's expansion order is reasonable:
safety footwear first (it has the earliest page-one visibility and sits
in a higher-commission category as reported), then fire and CO alarms,
respiratory (with competent review), hearing, ladders, workwear —
deepening existing categories before adding new ones.

---

## 6. Not verified in this audit

- Search Console and GA4 figures, including the 565 query-and-page
  combinations referred to in the supplied summary.
- Whether Amazon credits the current tag on UK purchases.
- Amazon UK commission rates, stock, and whether each product is
  listed on amazon.co.uk at all.
- The status of every external link.
- Bing Webmaster data.
- The technical accuracy of the safety content beyond the internal
  contradictions in 3.1. This audit compared pages with themselves; it
  did not review them against HSE source documents.
