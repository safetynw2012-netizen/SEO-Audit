# Prioritized 30-day execution plan

**Window:** 2026-12-15 to 2027-01-13.

This is a **plan only**. The audit itself changed nothing on the site. Each item cites the evidence behind it and the file where the details are. Expected effects are **estimates** from 30 days of data. Treat them as directional.

## Week 1 (Dec 15–21): measurement and leak fixes

The goal is that the following weeks can be measured.

| # | Task | Evidence | Success check |
|---|---|---|---|
| 1 | Verify the Amazon CTAs on the zero-click Respiratory guides (paint fumes, lead-abatement cartridges, mold-remediation cartridges), plus any buying guide with ≥15 qualified sessions and ≤1 click | Tracking report T4 | `affiliate_click` fires in DebugView on each page |
| 2 | Choose one GA4 key event (`affiliate_click`). Retire or repair `amazon_click` and `amazon_affiliate_click` | T1 | The key-event report shows non-zero values |
| 3 | Register `asin`, `placement` and `division_tag` as GA4 custom dimensions | T3 | The dimensions return data after 48 hours |
| 4 | Export the Associates tracking-ID report for Nov 14–Dec 13 and reconcile it against GA4's 926 events | Section 1 of the tracking report | Gap documented |
| 5 | Decide on a tracking-ID scheme (one ID per department). Schedule the re-tagging of the 1,005 links that use `wcsafety04-20` | T2 | Plan approved |
| 6 | Add a GA4 segment or exploration that excludes unengaged direct desktop traffic. Optionally, investigate the bot source (hosting ASN or referrer spam) | T6 | Qualified-session view saved |

## Week 2 (Dec 22–28): convert existing traffic

These are the top items from `05-pages-to-improve-top50.md`.

| # | Task | Pages | Evidence |
|---|---|---|---|
| 7 | Add a "Recommended gear" product module (3 picks, Amazon buttons, link to the department's best buying guide) to the highest-traffic reference pages | `decibel-levels-chart` (361 qualified, 143 Bing clicks), `extension-cord-gauge-chart` (252), `where-to-install-smoke-detectors` (123), `hard-hat-selection-guide` (177), `glove-size-chart` (89), `astm-f2413-safety-footwear-explained` (83), `do-carbon-monoxide-detectors-expire` (68) | All 197 reference pages: 2,571 qualified sessions combined, 0.3% clicking-session rate *(calculated)* |
| 8 | Add a verdict box with per-product Amazon buttons above the fold on comparison pages that get Bing traffic | `steel-toe-vs-composite-toe-boots`, `ionization-vs-photoelectric-smoke-detectors`, `10-year-sealed-vs-replaceable-battery-smoke-alarms`, `p100-vs-n95-difference`, `type-1-vs-type-2-hard-hat` | Comparisons convert at 2.9% vs 17.6% for buying guides |
| 9 | Add a top-3 picks table above the fold on buying guides that convert below their department rate | `best-respirator-for-silica-dust-2026`, `best-smart-smoke-detector-2026`, `best-respirator-mask-for-asbestos`, `best-respirator-for-welding-fumes` | Improve-50 list |

**Expected effect (estimate):** if the reference pages reach 3% and the comparisons reach 8%, that is roughly +80 to +120 clicking sessions per month, against today's 659.

## Week 3 (Dec 29–Jan 4): search visibility on Bing

| # | Task | Evidence |
|---|---|---|
| 10 | Rewrite titles and meta descriptions for pages at Bing positions 3.5–10 that have a CTR below 5%. Start with the 116 rows in the workbook tab *Bing page opportunities*, sorted by `est_extra_clicks_if_top3` | Bing: 3,509 sessions, 5.4% clicking-session rate. The Bing-index engines together send ~5,500 sessions |
| 11 | Consolidate cannibalizing pairs. Pick one canonical page per pair. Recommendation only: any redirect or canonical change needs owner approval | 3M 60921/60923/60926 (4 URLs), `co-detector-placement-guide` and its `-2026` twin. Tabs *Cannibalization – GSC queries* and *similar slugs* |
| 12 | Submit updated URLs through Bing Webmaster Tools / IndexNow after each edit | Bing is the main acquisition channel |
| 13 | Google: fix the 50 GSC position 4–15 pages with internal links and on-page refreshes. Google brings only 92 sessions now, so this is a long-term bet | Tab *Google opportunities* |

## Week 4 (Jan 5–13): new application-specific buying guides

Publish the first 8–10 articles from `04-content-opportunities-top100.md`, in this order:

1. Best ear protection for hunting (1,000/mo, SD 18)
2. Best ear protection for musicians (1,300/mo)
3. Best ear protection for drummers (320/mo)
4. Best gloves for landscaping, plumbers, cold weather work and delivery drivers (evidence B)
5. Best ear protection for lawn mowing and for kids (evidence B)

Rules for each article:

- **Before writing:** confirm at least 5 in-stock Amazon ASINs, and read the closest existing page to avoid cannibalization.
- **Format:** use the high-converting best-of guide format (top-3 table above the fold, a department tracking ID, `affiliate_click` instrumentation), and link from the matching reference and collection pages.

## Ongoing: AI assistant visibility

ChatGPT sends 361 sessions at a 28% clicking-session rate, mostly to product pages.

- Keep product pages complete: specs, standards and price-range text.
- Make sure `/agents.md` and structured data stay current.
- Track ChatGPT and Perplexity referrals weekly in GA4 (sources `chatgpt.com` and `perplexity.ai`).

## Day-30 review

Re-pull the same GA4, GSC and Bing reports for Dec 14 – Jan 13 and compare. A paid Windsor plan or a direct GA4 connection would also unlock the 90-day and prior-period comparisons this audit could not make.

**KPIs:**

- `affiliate_click` sessions per 1,000 qualified sessions
- Bing clicks to the top 100 pages (baseline: 428 in the week of Dec 4)
- Clicking sessions on the 50 improved pages
- Associates clicks by tracking ID
