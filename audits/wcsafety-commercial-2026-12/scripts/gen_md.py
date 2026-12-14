import pandas as pd
OUT='/home/user/SEO-Audit/audits/wcsafety-commercial-2026-12/'
op=pd.read_csv(OUT+'content-opportunities-top100.csv'); im=pd.read_csv(OUT+'pages-to-improve-top50.csv')
def f(x): return '' if pd.isna(x) else f'{x:,.0f}'
L=['# 100 content opportunities (ranked)','',
'Site-performance inputs cover 2026-11-14 to 2026-12-13. **Demand evidence:** **A** = measured US monthly volume (Ubersuggest; observed). **B** = the keyword is in the Ubersuggest database, but the free plan did not return its volume (existence observed; volume unavailable). **C** = inferred from site click-rate performance and adjacent demand (estimate).','',
'**Amazon availability was not checked live.** amazon.com is not reachable from the audit environment. As a proxy, the list counts WC Safety catalog products in the department that have Amazon links. Before writing, confirm that at least 5 in-stock ASINs fit the application.','',
'**Coverage:** "Not covered" means no page matches both the product and the application. "Partial / adjacent" means a page for the product or for the application exists, but not both. 28 already-covered ideas are excluded (workbook tab *Ideas excluded (covered)*). Before drafting, read the closest existing page and either differentiate the new article or link it as the parent.','',
'priority_score = (0.35 × demand + 0.35 × department buying-guide click rate + 0.15 × competition, using inverse SD + 0.15 × Amazon catalog depth) × coverage penalty. This is a calculated score, not a traffic forecast.','',
'| # | Target keyword | Department | US vol/mo | SD | Evidence | Coverage | Closest existing page | Cannibalization risk | Score |','|---|---|---|---|---|---|---|---|---|---|']
for _,r in op.iterrows():
    L.append(f"| {r['rank']} | {r.primary_keyword} | {r.department} | {f(r.us_volume) or 'n/a'} | {f(r.difficulty_sd) or 'n/a'} | {r.demand_evidence[0]} | {r.existing_coverage} | `{r.closest_existing_url}` | {r.cannibalization_risk} | {r.priority_score:.2f} |")
open(OUT+'04-content-opportunities-top100.md','w').write('\n'.join(L)+'\n')
L=['# 50 existing pages to improve (ranked)','',
'**Ranking (calculated estimate)** is the sum of three parts:','',
'1. Unrealized Amazon clicking sessions: qualified sessions × (target rate − current rate). The target rate is the department benchmark for commercial pages and 3% for reference, how-to and regulatory pages.',
'2. Extra search clicks at a modelled CTR, multiplied by the target rate. The model uses 12% CTR for Bing positions 3.5–15 and 8% CTR for Google positions 4–20.',
'3. A tracking-check bonus for buying guides that have traffic but ≤1 clicking session.','',
'Sessions, clicks, impressions and positions are **observed** (GA4, Bing Webmaster Tools, GSC; 30 days). Bing numbers come from Bing\'s weekly top-100 page export, so pages outside it show 0 even if they had Bing traffic.','',
'Pages with fewer than 30 qualified sessions are low-confidence candidates: worth fixing, not proven.','',
'| # | URL | Type | Dept | Qual. sess. | Amazon click sess. | Bing clicks / impr / pos | GSC impr / pos | Recommended action |','|---|---|---|---|---|---|---|---|---|']
for _,r in im.iterrows():
    bp='' if pd.isna(r.bing_position) else f"{r.bing_position:.1f}"
    gp='' if pd.isna(r.gsc_position) else f"{r.gsc_position:.1f}"
    L.append(f"| {r['rank']} | `{r.url}` | {r.content_type} | {r.department} | {r.qualified_sessions:.0f} | {r.amazon_click_sessions:.0f} | {r.bing_clicks:.0f} / {r.bing_impressions:.0f} / {bp} | {r.gsc_impressions:.0f} / {gp} | {r.recommended_action} |")
open(OUT+'05-pages-to-improve-top50.md','w').write('\n'.join(L)+'\n')
