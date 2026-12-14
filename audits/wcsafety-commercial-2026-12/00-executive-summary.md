# WCSafety.com: commercial performance and traffic opportunity audit

**Primary period:** 2026-11-14 to 2026-12-13 (30 days). **Prepared:** 2026-12-14. **Scope:** read-only. Nothing on the site was published, edited, deleted, redirected or noindexed.

## Data labels used in every file

| Label | Meaning |
|---|---|
| **Observed** | Reported directly by GA4, Google Search Console, Bing Webmaster Tools, the Shopify public JSON/sitemap, or Ubersuggest |
| **Calculated** | Arithmetic on observed data (rates, Wilson bounds, rollups, classifications) |
| **Estimate** | Modelled values (unrealized clicks, CTR uplift, bot filtering, priority scores) |
| **Unavailable** | Could not be obtained. The reason is given each time |

## What could not be obtained (read this first)

| Item | Status | Reason |
|---|---|---|
| 90-day GA4/GSC/Bing data and the previous 30-day period | **Unavailable** | The Windsor.ai connector is on a trial that serves only the last 30 days. Requests for 2026-09-15 onward and 2026-10-15 to 11-13 were rejected. OpenSEO has no GA4/GSC connection. |
| Amazon Associates earnings, orders, tracking-ID reports | **Unavailable** | No Associates connector or export was found. Gmail and Drive searches found no reports. **No revenue is attributed to any page.** |
| GA4 revenue / purchases | **Unavailable** | There are no purchase events. Shopify `begin_checkout` (594) goes to /checkouts/ with no completed purchase recorded. |
| Index coverage / URL inspection | **Unavailable** | Needs GSC API access through OpenSEO (not connected). |
| Bing query × page mapping | **Unavailable** | The Bing API exposes query and page tables separately. Page data covers the top 100 pages per week only. |
| Live Amazon ASIN availability | **Unavailable** | amazon.com is not reachable from the audit environment. Catalog link counts are used as a proxy. |
| Amazon link counts for blog articles | **Partial** | Shopify rate-limited the article crawl (HTTP 429). Product, collection and 31 guide pages were measured. |

## Headline findings

1. **Most GA4 traffic looks like bots.** *(observed + estimate)*
   - Direct/(none) produced 60,229 of 66,582 sessions, and only 4.2% of them were engaged. Desktop direct alone: 58,971 sessions, 3.8% engaged.
   - Product pages each get ~200–270 direct views with almost no engagement.
   - All rates here use **qualified sessions**: sessions containing the page, minus unengaged direct landings. That is 10,062 qualified sessions site-wide, against 66,582 raw.
2. **Amazon click tracking is consistent.** *(observed)*
   - The custom `affiliate_click` event logged 926 events, 659 sessions and 623 users.
   - The GA4 enhanced-measurement outbound `click` to amazon.* logged 924 events. The two agree within 0.2%.
   - Qualified click-session rate is **6.9%** site-wide *(calculated)*.
3. **Bing is the business. Google is close to absent.** *(observed)*
   - Bing sent 3,509 sessions → 189 clicking sessions and 314 Amazon clicks (5.4%).
   - Google organic: 92 sessions. GSC shows 48 clicks from 11,959 impressions in 30 days.
   - Bing clicks to the top-100 pages rose week over week: 333 → 383 → 428 (+29% from week 1 to week 3). This is the only trend signal available.
   - DuckDuckGo (1,457 sessions, 7.3%) and Yahoo (527, 5.1%) use Bing's index. Together, the Bing-powered engines deliver ~5,500 sessions.
4. **AI assistants convert 5× better than search.** *(observed, small samples)*
   - ChatGPT: 361 sessions, **28.0%** clicking-session rate, 112 Amazon clicks.
   - Perplexity: 38 sessions, 18.4%. Copilot: 1 session.
   - ChatGPT mostly lands visitors on **product pages** (Uvex Skyper, First Alert SMCO100V, Howard Leight Impact Pro, Kidde CO alarms).
5. **Buying guides do the monetizing. Reference pages hold the search traffic.** *(calculated)*
   - Best-of buying guides: 266 pages, 17.6% qualified click rate, **45% of all Amazon clicks**.
   - Technical and regulatory references: 197 pages, 650 Bing clicks (57% of all Bing clicks to top pages), and only 11 Amazon clicks.
   - Comparisons: 290 pages, 150 Bing clicks, 2.9% click rate. Too low for commercial-intent content.
6. **Concentration.** *(calculated)*
   - Fire/Smoke/CO, Respiratory, Eye & Face and Hearing produce 53% of Amazon clicks.
   - Eye & Face (13.9%), Foot (12.0%), First Aid (12.6%) and Hi-Vis (11.2%) have the highest click rates.
   - Respiratory (4.5%) and Head Protection (5.4%) under-convert relative to their traffic.
7. **Waste.** *(observed)*
   - 1,049 sitemap URLs had no measurable activity: 686 reviews, 296 products, 27 collections, 18 comparisons and 9 buying guides.
   - 1,928 product pages have a review post with the same handle, giving two URLs per product for the same query. A live sample (see `../wcsafety-google-forensics-2026-12/`) found only 0–4% text overlap, so these are intent overlaps, not copied text.
   - Comparison-query cannibalization: the 3M 60921/60923/60926 cluster has 4 URLs competing.

## Deliverables

| File | Contents |
|---|---|
| `wcsafety-master-page-performance-2026-11-14_2026-12-13.xlsx` | Master workbook, 26 tabs. Includes a README legend, every URL (6,390 rows) with GA4/GSC/Bing metrics and classifications, source and device rollups, content-type and department rollups, all top-50 opportunity lists, AI landing pages, cannibalization, no-activity pages, tracking IDs, the 100 opportunities and the 50 improvements |
| `master-page-performance.csv` | Master sheet as CSV |
| `01-department-profitability-opportunity.md` | Department report |
| `02-amazon-tracking-discrepancy.md` | Tracking reconciliation |
| `03-30-day-execution-plan.md` | Prioritized 30-day plan |
| `04-content-opportunities-top100.md` / `.csv` | Next 100 commercial articles |
| `05-pages-to-improve-top50.md` / `.csv` | 50 existing pages to improve |

## Method notes

- **Bot filter** *(estimate)*: qualified = sessions containing the page − unengaged direct landings on that page. Pages with ≥15 direct landings and <5% engagement are flagged `bot_suspect` (613 pages, 33,856 landing sessions).
- **Sample sizes**:
  - Click-rate rankings use the Wilson 95% lower bound and need ≥10 qualified sessions and ≥3 clicking sessions.
  - Confidence tiers: **High** ≥100 qualified sessions and ≥10 clicking sessions; **Medium** ≥30 / ≥5; **Low** ≥10 / ≥3; anything less is **Insufficient sample**.
  - Only 2 pages reach Medium in the top-15 click list and none reach High. With a 30-day window, every page-level "winner" is provisional.
- **Classification** *(calculated)*: department, equipment category, content type and intent come from rules over the URL slug, title and Shopify product_type. Expect some misclassification at the margins; the rules are in the audit scripts.
- **Reproducibility:** `scripts/` contains the classification and analysis code. It expects the raw Windsor.ai and Shopify pulls in a sibling `data/` and `crawl/` folder. Those raw pulls are not committed.
