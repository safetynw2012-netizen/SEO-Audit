# Amazon tracking discrepancy report

**Period:** 2026-11-14 to 2026-12-13. **Scope:** read-only review of GA4 event data and public page HTML/JSON. No tags, links or settings were changed.

## 1. Reconciliation status

| Source | Amazon clicks | Status |
|---|---|---|
| GA4 custom event `affiliate_click` | 926 events / 659 sessions / 623 users | **Observed** |
| GA4 enhanced-measurement `click` where link_domain contains amazon | 924 events | **Observed** |
| GA4 enhanced-measurement `click`, all outbound domains | 975 events | **Observed** |
| GA4 key events `amazon_click`, `amazon_affiliate_click` | 0 | **Observed**. Defined, but never fired |
| Amazon Associates reported clicks / orders / earnings | — | **Unavailable**. No Associates access or exported reports |

**Finding:** the two GA4 click mechanisms agree to within 2 events (0.2%), so on-site click capture is internally consistent. The external reconciliation (GA4 against Associates) **could not be done**, so this report cannot say whether Amazon records more or fewer clicks than GA4. Associates normally reports *more* clicks than GA4, because of ad blockers, consent refusals and middle-click/long-press opens that skip JS handlers. A gap of 10–30% would be typical *(industry estimate, not measured here)*.

**No page-level revenue is reported anywhere in this audit.** Account-level Associates revenue must not be spread across pages by GA4 click share without an attribution source (see section 5).

## 2. Discrepancies and risks found

| # | Issue | Evidence | Data class | Impact |
|---|---|---|---|---|
| T1 | **Two key events defined but dead** | `amazon_click` and `amazon_affiliate_click` show 0, while `affiliate_click` shows 926 | Observed | Any GA4 report or Ads import built on the dead key events reads zero. Conversion-rate dashboards are wrong. |
| T2 | **Generic tracking ID dominates** | 1,853 Amazon links in product HTML. 1,005 (54%) use the generic `wcsafety04-20`. Department IDs are used inconsistently: misc 211, eye 188, resp 90, hear 77, gas 69, fall 66, hand 62, hivis 47, head 37, guide 1. Site-wide there are also 29 `rev-20` links | Observed | Associates reports by tracking ID can't be mapped to departments. Most departments' revenue blends into `wcsafety04-20`. |
| T3 | **Custom event parameters not registered** | GA4 rejected `customevent_division_tag`, `customevent_asin` and `customevent_placement` for this property | Observed | ASIN, placement and tag-level click analysis is impossible in GA4, so clicks can't be joined to Associates item reports. |
| T4 | **Buying guides with traffic but zero clicks** | `best-respirator-for-paint-fumes-2026` (48 qualified sessions, 21 Bing clicks, 0 clicks). `best-respirator-cartridges-lead-abatement` (24, 0). `best-respirator-cartridge-for-mold-remediation` (23, 0). Peer Respiratory buying guides convert at 10%+ | Observed (+ calculated expectation) | Possible missing or broken CTA, non-Amazon links, or links without the tracked class. Needs a manual page check. Expected lost clicks at the peer rate: ~9–10 clicking sessions per month *(estimate)*. |
| T5 | **1,058 product pages have no Amazon link in body_html** | Shopify products.json body_html scan. Product pages still generated 327 click events, so CTAs likely come from a theme block or metafield | Observed | Low risk if the theme button is reliable. Unverified, because the theme was not inspected. |
| T6 | **Bot-pattern direct traffic** | 60,229 direct sessions, 4.2% engaged. Direct traffic produced 238 Amazon clicks | Observed / estimate | Direct clicks can't be split into human and bot. If some are automated, Amazon may record clicks with no human behind them. GA4 rates computed on raw sessions are understated about 6.6×. |
| T7 | **Checkout events without purchases** | `begin_checkout` 594 on /checkouts/ URLs, but only 44 add_to_cart and 0 purchase | Observed | Either a broken Shopify purchase tag or bot checkout hits. Revenue for own-store sales is unavailable. |
| T8 | **No `amzn.to` short links** | All 1,853 product-page links are full amazon.com URLs with a tag | Observed | Good. Tags are visible and auditable. |

## 3. Clicks by channel (observed, non-direct landing sessions)

| Channel | Sessions | Sessions with an Amazon click | Clicking-session rate | Amazon click events |
|---|---|---|---|---|
| Bing | 3,509 | 189 | 5.4% | 314 |
| DuckDuckGo | 1,457 | 106 | 7.3% | — |
| Yahoo | 527 | ~27 | 5.1% | — |
| ChatGPT | 361 | 101 | 28.0% | 112 |
| Google | 92 | 29 | 31.5% (n small) | — |
| Perplexity | 38 | 7 | 18.4% (n small) | — |
| Direct | 60,229 | n/a | n/a | 238 |

Per-channel click events are in the workbook tab *Traffic by source*. Where a cell shows "—", the event count is in the workbook rather than repeated here.

## 4. What to check first (manual, read-only verification)

1. Open the three zero-click Respiratory guides (T4) in a browser with GA4 DebugView. Confirm the Amazon buttons exist, carry a tag and fire `affiliate_click`.
2. In GA4 Admin → Events → Key events, confirm which event is meant to be the key event (T1).
3. In Associates → Reports → Tracking ID summary, export 2026-11-14 to 12-13 by tracking ID. Compare total clicks with GA4's 926.
4. List the theme's product-page CTA block and confirm the tag it applies (T5).

## 5. How to enable page-level revenue attribution later (recommendation only)

- Use one tracking ID per department, or per page type, and apply it consistently. Associates then reports revenue per ID. That gives **department-level** revenue, the finest level Associates supports.
- Register `asin`, `placement` and `division_tag` as GA4 event-scoped custom dimensions. Then Associates' *Orders by item* report can be matched to GA4 clicks by ASIN and date. Page-level allocation stays an **estimate** and must be labelled as one.
- Without those changes, any page-level revenue figure would be fabricated. This audit therefore reports none.
