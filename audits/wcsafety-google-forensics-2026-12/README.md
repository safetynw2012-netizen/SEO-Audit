# WCSafety.com: Google visibility forensic investigation

**Prepared:** 2026-12-14
**Scope:** read-only. Nothing on the site was changed.
**Question:** Is wcsafety.com under a Google spam penalty?

## Verdict

**A spam *penalty* (manual action) is not supported by the evidence.**

The best-supported explanation is an **algorithmic, site-level demotion that coincides with the August 2026 spam update (Aug 18–21, 2026)**. It landed on a site that had grown from 78 products to 2,726 products, plus roughly 4,000 articles, in about four months, on a 2.5-year-old domain with modest authority. That is a probable diagnosis, not a proven one: Google never confirms algorithmic spam classification for a site.

### Correction to the premise

Nothing in this repository or this session's analysis previously *diagnosed* a spam penalty.

- The 2026-05-15 audit (`audits/wcsafety-com-2026-05-15.md` §3.3) listed "thin product pages … dropped by Google's Helpful Content / spam systems" as one of three *possible* causes of low indexation, without evidence.
- The 2026-12 commercial audit said only that Google traffic is "nearly absent."

This report tests that earlier hypothesis on evidence.

### Data labels used below

| Label | Meaning |
|---|---|
| **Observed** | Read directly from a source |
| **Calculated** | Arithmetic on observed data |
| **Inferred** | A reasoned conclusion that is not directly observable |
| **Unavailable** | Could not be obtained |

---

## Evidence sources

| Source | What it gave | Limits |
|---|---|---|
| 201 Search Console emails (Jul 2024 – Dec 2026) in the owner's Gmail | Monthly clicks, impressions and new-page counts. Indexing, structured-data and validation notices. Any manual-action or security notices | Monthly granularity only. Covers this inbox only |
| GSC API via Windsor.ai | Page × query data, Nov 14 – Dec 13, 2026 | 30-day trial window. Older dates rejected |
| Bing Webmaster Tools via Windsor.ai | Page and query positions, 30 days | Top 100 pages per week |
| Live site (rate-limited fetch, 35 pages + robots.txt + trust pages) | Content, schema, links, disclosures | One page returned 429 |
| Shopify `products.json`, sitemaps, Atom feeds | Product creation dates, URL inventory, lastmod | Article creation dates only for the 122 most recent posts |
| Verisign RDAP | Domain registration date | — |
| Google Merchant Center email (Apr 26, 2026) | Policy determination | Shopping policy, not Search |
| Web search (SEJ, Rank Math, Search Engine Land, SERoundtable, Google's dashboard incident entry) | Dates of Google updates | Google's status dashboard host is blocked from this environment, so dates are from coverage that cites it |

**Unavailable:**

- Daily GSC data before Nov 14, 2026
- The GSC Manual Actions report itself (no API exists)
- URL Inspection / index coverage counts
- Backlink data
- Live Amazon listings

---

## 1. Is there a confirmed manual action in GSC?

**No confirmed manual action.** Confidence the site has none: **high (≈95%).**

**Evidence (observed):**

- A Gmail search of `from:sc-noreply@google.com` for "manual action", "security issues", "reconsideration", "spam" and "policy", **including Trash**, returned **zero** results across 201 Search Console emails from Jul 2024 to Dec 2026.
  - The same inbox *did* receive routine notices throughout 2026: indexing, structured data, validation results, monthly reports.
  - So email delivery from Search Console to this inbox is working.
- The brand query "wc safety" still ranks the homepage at **average position 1.4** on Google (GSC, Nov 14 – Dec 13). Site-wide manual actions normally suppress brand queries as well.
- **803 of 6,249 sitemap URLs** still received Google impressions in the last 30 days. A "pure spam" manual action removes a site from the index entirely.

**Evidence against this conclusion:**

- I could not open the Manual Actions report directly.
- Notices go to verified owners. This inbox is one owner; others may exist.
- Partial (URL-pattern) manual actions exist and would not suppress the brand query.

**Check to close this out (1 minute, read-only):** Search Console → Security & Manual Actions → Manual actions.

**Separate but relevant:** Google **Merchant Center suspended the account on Apr 26, 2026** for "Affiliate spam (abuse of the network): Google Shopping doesn't allow landing pages that are solely designed to send users elsewhere" *(observed)*. This is a Shopping-ads policy decision, **not** a Search manual action. It is still a human Google reviewer judging the product pages to be affiliate pass-through pages.

## 2. When did Google visibility collapse?

Daily GSC history before Nov 14 is **unavailable** here. These are the monthly figures from GSC's own emails *(observed)*; the full table is in `gsc-monthly-history.csv`.

| Month | Clicks | Impressions | Pages with first impressions |
|---|---|---|---|
| Jan–Mar 2026 (avg) | 171 | 24.8K | 20 |
| May 2026 | 362 | 77.3K | 1,090 |
| Jun 2026 | 1,270 | 201K | 1,490 |
| **Jul 2026 (peak)** | **3,110** | **363K** | **3,170** |
| Aug 2026 | 1,830 | 249K | 1,350 |
| **Sep 2026** | **107** | **17.6K** | **45** |
| Oct 2026 | 131 | 10.5K | 25 |
| Nov 2026 | 60 | 9.85K | 15 |
| Nov 14 – Dec 13 (API) | 48 | 11,959 | — |

**Collapse window: second half of August 2026, most likely Aug 18–21.** This date is *calculated / inferred*.

- July averaged 100.3 clicks/day and 11.7K impressions/day.
- If Aug 1–17 continued at July's rate, that accounts for ~1,706 of August's 1,830 clicks and ~199K of its 249K impressions.
- That leaves ~124 clicks (**~8.9/day**) and ~50K impressions (~3.6K/day) for Aug 18–31.
- September then ran at 3.6 clicks/day.

The arithmetic fits a step change around Aug 18. It cannot rule out a decline that started earlier in August. To confirm the exact day: GSC → Performance → last 16 months → Date tab → export.

**Page-level corroboration** *(observed)*:

| Page | Jul clicks | Aug clicks | Sep clicks |
|---|---|---|---|
| `/blogs/guides/3m-6000-vs-6500-vs-7500-series-half-mask-respirator-compared` | 67 | 46 | 8 |
| `/blogs/guides/3m-60921-vs-60923-cartridge` | 55 | — | 24 |
| `/blogs/guides/best-hard-hats-for-construction` | 55 | not in top 3 | not in top 3 |

- `/blogs/reference/aqhi-vs-aqi` led August with 123 clicks and was absent from September's top pages.
- These are evergreen comparison pages, so seasonality (wildfire season) explains only part of the drop.

## 3. Which confirmed Google update coincided?

**Update dates** *(observed via the sources under Sources; the dashboard host itself was unreachable)*:

| Update | Dates (2026) | Site movement | Read |
|---|---|---|---|
| March 2026 core and spam updates | March | Mar 202 clicks, flat vs baseline | No effect |
| May 2026 core update | May 21 – Jun 2 | Site *grew* 4.6× (May → Jun impressions) | Not harmful |
| June 2026 spam update | Jun 24–26 | July grew to peak | Not harmful |
| **August 2026 spam update** | **Aug 18 (09:28 PDT) – Aug 21 (01:49 PDT)** | **Collapse** | **Coincides** |
| September 2026 spam update | Sep 24 – Oct 8 | Oct 131 vs Sep 107 | No further hit |
| November 2026 core update | Nov 10–24 | Nov 60 vs Oct 131 (−54%) | Possible additional core-quality effect (small numbers) |
| December 2026 spam update | Dec 8–9 | Too recent | Unknown |

- **Only the August 2026 spam update lines up with the collapse.** Coverage says it was a general spam update. Google said it did not specifically target link spam or site reputation abuse.
- Timing coincidence is not proof of cause. However, no core update ran in August, and no technical event in the GSC emails explains a 94% drop.

**Earlier history** *(observed)*: an older 73% drop from Apr 2025 (544 clicks) to May 2025 (147) happened at a much smaller scale. I did not attribute it to an update.

## 4. Before vs after

All figures are calculated from the observed monthly values.

| Metric | Pre-expansion baseline (Jan–Mar 2026) | Peak (Jul 2026) | After (Sep–Nov 2026 avg) | After vs peak | After vs baseline |
|---|---|---|---|---|---|
| Clicks / month | 171 | 3,110 | 99 | −96.8% | **−42%** |
| Impressions / month | 24.8K | 363K | 12.65K | −96.5% | **−49%** |
| Pages with first impressions / month | 20 | 3,170 | 28 | −99.1% | — |
| Nov 2026 alone vs baseline | — | — | 60 clicks / 9.85K impressions | — | −65% / −60% |

**After vs baseline is the key comparison.** If Google had simply declined to rank the ~7,000 new pages, traffic would have fallen back to the ~171 clicks/month baseline. Instead it fell *below* that baseline, which points to a **site-level** signal rather than page-level filtering of new URLs *(inferred)*.

**Rankings now** *(observed, GSC Nov 14 – Dec 13)*:

| Position band | Share of Google impressions |
|---|---|
| Top 3 | 3.9% (346) |
| 4–10 | 5.4% (478) |
| 11–20 | 3.8% (335) |
| 21–50 | 12.2% (1,079) |
| Beyond 50 | **74.6% (6,574)** |

- **Same pages, two engines:** 23 pages have at least 10 impressions on both Google and Bing. Their impression-weighted average position is **Google 49.2 vs Bing 4.8**. Examples:

| Page | Google position | Bing position |
|---|---|---|
| `/blogs/reference/decibel-levels-chart` | 44.1 | 5.0 |
| `/blogs/guides/hard-hat-selection-guide` | 76.3 | 3.7 |
| `/blogs/reference/where-to-install-smoke-detectors` | 79.1 | 5.0 |
| `/blogs/reference/osha-fixed-ladder-requirements` | 83.6 | 6.5 |

- That pattern (good on Bing, pushed deep on Google) is typical of a Google-specific site-level classifier. It is not typical of a content-relevance or technical problem, which would usually affect both engines.

**Indexed pages:** a true indexed count is **unavailable** (it needs the GSC Page indexing report). As a proxy, only 803 of 6,249 sitemap URLs (12.9%) received any Google impression in 30 days *(observed)*:

| Page type | Share with any Google impression |
|---|---|
| Product pages | 53 of 2,726 (**1.9%**) |
| Review posts | 302 of 2,272 (13.3%) |
| Best-of guides | 129 of 264 (48.9%) |
| Collections | 165 of 316 (52.2%) |

## 5. Which spam policies do I believe are implicated?

These are *suspected*, not confirmed. Google does not disclose algorithmic classifications.

| Google spam policy | Suspected? | Evidence for | Evidence against | Confidence |
|---|---|---|---|---|
| **Scaled content abuse** ("many pages generated for the primary purpose of manipulating rankings and not helping users", regardless of how made) | **Yes, primary** | See note A | See note B | **Moderate** |
| **Thin affiliation** (affiliate pages that add little beyond the merchant's information) | **Yes, secondary**, mainly the 2,726 product pages | See note C | See note D | **Low–moderate** |
| **Doorway abuse** (many similar pages funnelling to one destination) | Weak | Two indexable URLs per product (product page + "review" post) for 1,922 products. Overlapping comparison clusters: 3M 60921 vs 60923 / 60921 vs 60926 / 60921 vs 60923 vs 60926 share 30–43% of their text | The pages are not near-identical keyword-swaps | **Low** |
| Fake reviews / misleading review markup | Not a spam-policy finding | 2,272 "review" posts carry `Review` + `Rating` schema (e.g. 4.7/5). The site says "Steven holds no safety certification and does not test products." | That is *disclosed*, so not deceptive. It is a **reviews-system quality** issue, not a spam violation | — |
| Cloaking, hidden text, sneaky redirects, hacked content, site reputation abuse, expired domain abuse, UGC spam | **No evidence** | — | Canonicals self-reference; no noindex; robots allows crawling; domain registered by the same owner on 2024-05-19 | — |
| Link spam | **Not assessed** | — | No backlink data available | Unknown |

**Note A: evidence for scaled content abuse** *(observed)*

- Product creation by month:

| Period | Products created |
|---|---|
| Before Apr 2026 (total) | 78 |
| Apr 2026 | 455 |
| May 2026 | 705 |
| Jun 2026 | 303 |
| **Jul 2026** | **1,185** |

- A review post was produced for 1,922 of those products.
- Google logged ~7,100 pages with first impressions May–Aug 2026.
- Every article in the sample is attributed to one person.
- A publishing-pipeline artifact sits in structured data: the Pyramex Cortez review's `reviewBody` reads "Pyramex cortez safety eyewear review: the short answer Pyramex cortez safety eyewear review — … cHECK PRICE ON AMAZON → …".
- 64 more best-of guides were published Dec 10–11, 2026 *(Atom feed)*.

**Note B: evidence against scaled content abuse** *(observed)*

- Pages are long, 1,100–4,200 words.
- Product-page FAQs are product-specific rather than copy-paste.
- Product page vs review post 5-gram text overlap is only **0–4%**.
- 25 of 26 sampled articles carry an affiliate disclosure.
- Authorship and the lack of testing are disclosed honestly.

**Note C: evidence for thin affiliation** *(observed)*

- Product pages have no add-to-cart. They carry 2–4 Amazon links each.
- One FAQ answers "Where do the specifications on this page come from?"
- Merchant Center's "solely designed to send users elsewhere" finding.
- Only 1.9% of product pages get any Google impression.

**Note D: evidence against thin affiliation**

- Copying from merchant listings could **not** be verified (Amazon is unreachable from this environment).
- Pages add FAQs, regulatory context and comparisons.

## 6. URL examples (35 fetched live, 2026-12-14)

The full metrics (words, Amazon links, tags, schema, 30-day Google/Bing/AI/Amazon data) are in `url-evidence-sample.csv`. "Shows" states what each page evidences. It is not a confirmed violation.

**Product page + same-product "review" post pairs** (scaled two-URL-per-product pattern; review markup on untested products):

| # | URL | Shows |
|---|---|---|
| 1 | https://wcsafety.com/products/honeywell-miller-rls30g-z7le-30ft-mightylite-self-retracting-lifeline-30-ft | Product page: 1,883 words, 3 Amazon links, no cart. 0 Google impressions |
| 2 | https://wcsafety.com/blogs/product-reviews/honeywell-miller-rls30g-z7le-30ft-mightylite-self-retracting-lifeline-30-ft-review | Review post for the same product with `Review`/`Rating` schema. 0 Google impressions |
| 3 | https://wcsafety.com/products/burn-fix-burn-kit-first-aid-comprehensive | Product page, 4 Amazon links. 0 impressions |
| 4 | https://wcsafety.com/blogs/product-reviews/burn-fix-burn-kit-first-aid-comprehensive-review | Review, 12 Amazon links, rating schema. 0 impressions |
| 5 | https://wcsafety.com/products/3m-secure-click-d7n11-n95-particulate-filter-20-pack | Product page. 0 impressions |
| 6 | https://wcsafety.com/blogs/product-reviews/3m-secure-click-d7n11-n95-particulate-filter-20-pack-review | Review with rating schema and a "does not test" disclosure. 0 impressions |
| 7 | https://wcsafety.com/products/3m-versaflo-tr-300n-eck-easy-clean-papr-kit | Product page. 0 impressions |
| 8 | https://wcsafety.com/blogs/product-reviews/3m-versaflo-tr-300n-eck-easy-clean-papr-kit-review | Review, 3,164 words, rating schema. 0 impressions |
| 9 | https://wcsafety.com/products/3m-versaflo-tr-600-hik-heavy-industry-papr-kit | Product page. 0 impressions |
| 10 | https://wcsafety.com/blogs/product-reviews/3m-versaflo-tr-600-hik-heavy-industry-papr-kit-review | Review. 1 impression |
| 11 | https://wcsafety.com/products/notrax-417-bubble-sof-tred-anti-fatigue-mat-3x6 | Product page. 0 impressions |
| 12 | https://wcsafety.com/blogs/product-reviews/notrax-417-bubble-sof-tred-anti-fatigue-mat-3x6-review | Review: "Independent editorial review, rated 4.7/5" in schema. 0 impressions |
| 13 | https://wcsafety.com/products/lincoln-electric-k3753-1-omnishield-professional-face-shield-shade-3-face-shield | Product page. 0 impressions |
| 14 | https://wcsafety.com/blogs/product-reviews/lincoln-electric-k3753-1-omnishield-professional-face-shield-shade-3-face-shield-review | Review, rating schema. 0 impressions |
| 15 | https://wcsafety.com/products/sellstrom-s80225-odyssey-ii-safety-goggles-clear-lens | Product page. 0 impressions |
| 16 | https://wcsafety.com/blogs/product-reviews/sellstrom-s80225-odyssey-ii-safety-goggles-clear-lens-review | Review; 20% of its text is shared boilerplate across sampled reviews. 0 impressions |
| 17 | https://wcsafety.com/products/pyramex-cortez-safety-eyewear | Product page. 0 impressions |
| 18 | https://wcsafety.com/blogs/product-reviews/pyramex-cortez-safety-eyewear-review | **Malformed auto-generated `reviewBody`** (quoted in Note A). 0 impressions |
| 19 | https://wcsafety.com/products/moldex-battleplugs-6499-dual-mode-reusable-earplugs-large-nrr-24db-closed-nrr-12db-open | Product page. 0 impressions. Its review twin could not be fetched (HTTP 429) |

**Overlapping comparison and guide clusters** (doorway-like overlap / cannibalization):

| # | URL | Shows |
|---|---|---|
| 20 | https://wcsafety.com/blogs/guides/3m-60921-vs-60923-cartridge | 439 Google impressions at position 11.4 |
| 21 | https://wcsafety.com/blogs/guides/3m-60921-vs-60923-vs-60926-cartridge | 181 impressions at position 6.0. Shares 33% of its 5-grams with #20 and 43% with #22 |
| 22 | https://wcsafety.com/blogs/guides/3m-60921-vs-60926-cartridge | 4 impressions at position 18.8 |
| 23 | https://wcsafety.com/blogs/guides/co-detector-placement-guide | Duplicate-intent pair with #24. 7 Bing clicks |
| 24 | https://wcsafety.com/blogs/guides/co-detector-placement-guide-2026 | Same topic, different text. 0 activity |

**Scaled comparisons / guides with no Google visibility:**

| # | URL | Shows |
|---|---|---|
| 25 | https://wcsafety.com/blogs/guides/honeywell-df300-vs-moldex-2200-n95 | 3,263 words. 0 impressions |
| 26 | https://wcsafety.com/blogs/guides/3m-peltor-x5a-vs-optime-101-h7b | 0 impressions |
| 27 | https://wcsafety.com/blogs/guides/lincoln-viking-1840-vs-viking-1740 | 0 impressions |
| 28 | https://wcsafety.com/blogs/guides/3m-2071-vs-2097 | 1 impression. Contains the "does not test products" disclosure |
| 29 | https://wcsafety.com/blogs/guides/esli-vs-written-change-schedule-respirator-guide | 3,977 words. 0 impressions |
| 30 | https://wcsafety.com/blogs/guides/best-carpet-extractors | 787 words, 26% shared boilerplate. 0 impressions |
| 31 | https://wcsafety.com/blogs/guides/best-steel-toe-boots | 16 Amazon links. Google position 48.8 |

**Counter-examples** (pages Google still ranks, which argue against a blanket penalty):

| # | URL | Shows |
|---|---|---|
| 32 | https://wcsafety.com/blogs/guides/best-battery-smoke-detector-2026 | Google position 5.0, Bing 4.0, 5 Amazon clicks |
| 33 | https://wcsafety.com/blogs/guides/best-first-alert-smoke-detector-2026 | Google position 6.0, 6 Amazon clicks |
| 34 | https://wcsafety.com/blogs/guides/best-respirator-cartridge-for-fiberglass | Google position 2.0 |
| 35 | https://wcsafety.com/ | Brand query "wc safety" at position 1.4 |

## 7–8. Competing diagnoses, with confidence and contrary evidence

| Diagnosis | Confidence it is a material cause | Supporting evidence | Contradicting evidence |
|---|---|---|---|
| **Manual spam action** | **Very low (≈5%)** | Merchant Center affiliate-spam suspension shows a reviewer took a negative view (Shopping only) | No manual-action notice in 201 GSC emails. Brand ranks 1.4. 803 URLs still get impressions. Not checked in the GSC UI |
| **Algorithmic spam suppression (site-level)** | **Moderate–high (≈60%) as the trigger** | Step change aligned with the Aug 18–21 spam update. Fell 42–65% below the pre-expansion baseline (site-level, not just new pages). Google position 49 vs Bing 4.8 on the same pages. Scaled publication pattern. Product pages 1.9% visible | Google does not confirm algorithmic classifications. Content is long, specific and honestly disclosed. The June spam update didn't hit (though 1,185 products were added after it). Some pages still rank top 5. Exact collapse day not observed (monthly data only) |
| **Core ranking quality reassessment** | **Moderate (≈35%), contributing** | Nov core update aligns with a further −54% (131 → 60). Reviews-system concerns: 2,272 star-rated "reviews" by an author who discloses not testing products | The May core update coincided with *growth*. The August collapse came with no core update |
| **Technical indexing problems** | **Low (≈10%)** | GSC notices: Aug 8 "Duplicate, Google chose different canonical"; Aug 16 "Not found (404)"; Sep 6 "Page with redirect" / "Alternate page with proper canonical"; Sep 16 "Server error (5xx)"; Jul 28 "Blocked by robots.txt" | robots.txt allows crawling. Canonicals self-reference. No noindex. Google validated fixes on Aug 16 and Sep 6. These notices are routine and too small to explain a −97% drop. Bing ranks the same URLs well |
| **Insufficient authority** | **High (≈70%) as a background factor, not the trigger** | Domain registered 2024-05-19. Pre-expansion ceiling of ~170 clicks/month. Thousands of new pages on a thin trust base is exactly the profile spam/quality systems discount | Authority does not drop overnight, so it cannot explain the August step change. Backlinks unavailable |
| **Duplication and cannibalization** | **Low–moderate (≈20%), contributing** | 2 URLs per product for 1,922 products. 56 queries with multiple ranking URLs. 3M cartridge cluster with 30–43% overlap. CO-placement pair | Literal text duplication is low (0–4% between product and review). This would cause dilution, not a −94% collapse |

The percentages are judgement-based weights, not statistics. They overlap because the causes are not exclusive.

**Most likely combined story** *(inferred)*:

1. Between April and August 2026, the site scaled from about 80 to about 7,000+ indexable URLs on a low-authority domain.
2. Google briefly rewarded the expansion (peak Jul 2026).
3. Google then reclassified the site at the August 2026 spam update, suppressing it below its pre-expansion baseline.
4. The November core update may have deepened the decline.

## 9. Remediation already completed, and recrawl status

| Item | Status | Evidence | Recrawled by Google? |
|---|---|---|---|
| About page | **Done** | Live, 1,316 words, no placeholders | Unknown (URL Inspection unavailable) |
| Contact page with physical address and phone | **Done** | Live | Unknown |
| Affiliate disclosure page | **Done** | Live; names tag `wcsafety04-20` | Unknown |
| Affiliate disclosure on articles | **Done** | 25 of 26 sampled articles | Unknown |
| Editorial methodology page | **Not done** | `/pages/editorial-methodology` returns 404 | — |
| Terms / privacy policies | **Done** | `/policies/terms-of-service` and `/policies/privacy-policy` return 200 | Unknown |
| Author attribution + Person schema | **Done** | Every sampled article: "Steven Eaton", with an honest no-testing disclosure | Unknown |
| Custom robots.txt | **Done** (a different version from the repo artifact) | Live file allows AI crawlers; blocks sort/variant/filter/search | Yes: robots.txt is fetched routinely |
| Indexing-issue fixes (sitemaps) | **Validated by Google** | "successfully fixed" emails on Jul 18, Aug 16 and Sep 6, 2026 | **Yes**, for the URLs in those validations |
| Structured-data fixes | **Partly validated** | Product snippets fixed Aug 20. New Product snippet and Merchant listings issues Nov 19 and Nov 25 | Yes for Aug 20. Open since Nov |
| Bulk content edits | Done Dec 2026 | Sitemap lastmod: ~2,573 articles show Dec 2026; all 2,726 products show `updated_at` 2026-12-14 | **Not yet evidenced.** The 30-day GSC footprint shows no recovery |
| Merchant Center affiliate-spam suspension | **Unresolved** as far as can be seen | Apr 26 suspension; Apr 27 "requested review … completed" (outcome not in the email body) | n/a |

**What has *not* been done:**

- **Nothing reduces the scale of the page inventory.** All 6,249 URLs remain in the sitemap, and 64 more guides were added Dec 10–11.
- Star-rating review markup remains on the untested "reviews."
- The two-URLs-per-product structure remains.
- The comparison clusters remain.

If the August classification was triggered by scale, the remediation so far does not touch the likely cause *(inferred)*.

## 10. What remains unresolved, and the recovery plan

### Still unknown

The exact collapse date (daily data), the Manual Actions report, the indexed count, backlinks, Merchant Center appeal status, and whether Google has recrawled the December edits.

### Guardrails, so the fix protects Bing, AI and Amazon

**Never remove, noindex or redirect a page that has any of the following** (30-day data):

- a Bing click,
- an AI-assistant session,
- an Amazon click,
- ≥3 non-direct landing sessions, or
- a Google click.

**832 sitemap pages are protected under this rule** *(calculated)*:

| Page type | Protected |
|---|---|
| Product pages | 293 |
| Best-of guides | 138 |
| Review posts | 86 |
| Comparisons | 76 |
| Collections | 66 |
| Technical references | 51 |
| Regulatory references | 44 |
| How-to guides | 42 |
| Other types | 36 |

- **Product pages are where ChatGPT lands visitors** (247 of 409 AI-assistant sessions land on product pages). Do not deindex product pages wholesale to please Google.
- Make every change in batches, and check Bing clicks, AI sessions and `affiliate_click` weekly before the next batch.

### Phase 0: confirm (days 1–3, read-only)

1. Open the GSC Manual Actions and Security Issues reports. If a manual action exists, this plan changes to a reconsideration request.
2. Export 16 months of daily GSC data to pin the collapse date. Export the Page indexing report for indexed and excluded counts.
3. Run URL Inspection on 20 URLs from `url-evidence-sample.csv` to record the last crawl date and the Google-selected canonical.
4. Check the outcome of the Merchant Center review.

### Phase 1: stop adding to the signal (week 1)

5. **Pause bulk publishing**: no new products, reviews or "best" guides until recovery is measurable.
6. **Fix the review markup**: remove `Review` / `Rating` stars from untested "reviews", or relabel them as "spec analysis". Also fix the malformed auto-generated `reviewBody` (URL #18) across the template.

### Phase 2: reduce scaled, inactive inventory (weeks 2–6)

Owner approval is required for every step. Nothing here was changed by this audit.

7. **Product page + review pairs:**

| Pair group | Count | Action |
|---|---|---|
| Neither URL active | **1,642** | Merge the review's unique content into the product page, then 301 the review to the product page |
| Only the product page active | 209 | Same: merge into the product page and 301 the review |
| Only the review active | 47 | Keep the review. Canonicalize the product page to it, or merge the other way |
| Both active | 24 | Keep both. Differentiate their intent |

8. **Inactive product pages with no Amazon link in the HTML and no activity:** set `noindex` but keep them reachable (Bing does not need these either). Do not delete them, so the Amazon tag history stays intact.
9. **Comparison clusters:**
   - Consolidate the 3M 60921/60923/60926 trio into the strongest URL (#21: Google position 6.0, Bing 2.6) and 301 the others.
   - Do the same for `co-detector-placement-guide` / `-2026`: keep the URL with Bing clicks (#23).
   - Apply the same treatment to the 56 multi-URL queries in the workbook tab *Cannibalization – GSC queries*.
10. **The 1,049 no-activity URLs** from the commercial audit: noindex or remove, excluding any page with demand evidence in the content-opportunity list.

### Phase 3: strengthen what stays (weeks 4–12)

11. On the top 150 protected pages, add genuinely first-hand material: photos, real use, measurements and procurement experience. Alternatively, drop "review" framing where there was no testing.
12. Publish the missing editorial methodology page.
13. Earn citations from safety and trade sources for the reference pages Bing already ranks (decibel chart, OSHA ladder, smoke detector placement).

### Measurement

- **Google recovery from a spam-system classification usually needs months and often the next update.** Track Google position on the 23 dual-engine pages, against their Bing baseline of 4.8.
- Guardrail KPIs (must not fall): Bing clicks to the top 100 pages (baseline 428/week, week of Dec 4), ChatGPT plus Perplexity sessions (399/month), and `affiliate_click` sessions (659/month).

## Sources

- [August 2026 spam update – Google Search Status Dashboard incident](https://status.search.google.com/incidents/LEubPCm2octf2uMqCFKE) (dates as quoted in search results; the host is unreachable from this environment)
- [Search Engine Journal – Google finishes rolling out the August 2026 spam update](https://www.searchenginejournal.com/google-begins-rolling-out-the-august-2026-spam-update/586301/)
- [Rank Math – August 2026 spam update](https://rankmath.com/google-update/august-2026-spam-update/)
- [Search Engine Land – May 2026 core update rollout complete](https://searchengineland.com/google-may-2026-core-update-rollout-is-now-complete-479119)
- [Search Engine Land – Google releases June 2026 spam update](https://searchengineland.com/google-releases-june-2026-spam-update-481002)
- [SERoundtable – June 2026 spam update done](https://seroundtable.com/google-june-2026-spam-update-done-41580.html)
- [Google Search Status Dashboard – ranking history](https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history) (September, November and December 2026 dates as quoted in search results)
- [Google Search Central on X – rollout complete Dec 9, 2026](https://x.com/googlesearchc/status/2130644685571920062)
