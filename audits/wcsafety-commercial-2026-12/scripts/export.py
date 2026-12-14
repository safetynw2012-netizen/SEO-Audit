import sys,json,re
sys.path.insert(0,'.')
import pandas as pd,numpy as np
from load import L
OUT='/home/user/SEO-Audit/audits/wcsafety-commercial-2026-12/'
a=pd.read_pickle('../data/analysis.pkl'); df=a['df']; o=pd.read_pickle('../data/opps.pkl')
comm={'Best-of buying guide','Product comparison','Individual product review','Selection / buying guide','Product page','Collection page','Replacement parts'}
# ---- improve-50
cand=df[df.in_sitemap & ~df.url.isin(['/']) & ~df.content_type.isin(['Site / informational page','Other'])].copy()
cand['bing_extra_clicks']=np.where((cand.bing_position>=3.5)&(cand.bing_position<=15),(cand.bing_impressions*0.12-cand.bing_clicks).clip(lower=0),0)
cand['gsc_extra_clicks']=np.where((cand.gsc_position>=4)&(cand.gsc_position<=20),(cand.gsc_impressions*0.08-cand.gsc_clicks).clip(lower=0),0)
cand['tracking_check']=(cand.content_type=='Best-of buying guide')&(cand.qualified_sessions>=15)&(cand.amazon_click_sessions<=1)
cand['improve_score']=cand.unrealized_click_sessions.clip(lower=0)+(cand.bing_extra_clicks+cand.gsc_extra_clicks)*cand.target_rate+np.where(cand.tracking_check,5,0)
def action(r):
    acts=[]
    if r.tracking_check: acts.append('Verify Amazon CTA links render and fire affiliate_click (traffic present, almost no clicks)')
    if r.content_type in ('Technical reference','Regulatory reference','How-to guide','Selection / buying guide'):
        acts.append(f'Add contextual "recommended gear" module + link to strongest {r.department} buying guide')
    if r.content_type=='Product comparison': acts.append('Add verdict box with per-product Amazon buttons above the fold')
    if r.content_type=='Best-of buying guide' and not r.tracking_check: acts.append('Add top-3 picks table with Amazon buttons above the fold; refresh picks')
    if r.content_type in ('Product page','Individual product review','Collection page'): acts.append('Strengthen primary Amazon CTA; link to application-specific guide')
    if r.bing_extra_clicks>0: acts.append(f'Bing avg position {r.bing_position:.1f}: rewrite title/meta for CTR, expand intent coverage')
    if r.gsc_extra_clicks>0: acts.append(f'Google avg position {r.gsc_position:.1f}: on-page refresh, internal links')
    return '; '.join(acts)
imp=cand.sort_values('improve_score',ascending=False).head(50).copy()
imp['recommended_action']=imp.apply(action,axis=1)
imp.insert(0,'rank',range(1,51))
impcols=['rank','url','title','department','content_type','qualified_sessions','landing_sessions_nondirect','amazon_click_events','amazon_click_sessions','amazon_click_rate_qualified','confidence','bing_clicks','bing_impressions','bing_position','gsc_clicks','gsc_impressions','gsc_position','ai_sessions','unrealized_click_sessions','improve_score','recommended_action']
imp=imp[impcols]
# ---- master sheet
mcols=['url','title','in_sitemap','department','equipment_category','content_type','search_intent','published','words','amazon_links_on_page','tracking_ids_on_page',
 'landing_sessions','landing_sessions_nondirect','landing_sessions_direct','direct_unengaged_landings','page_views','users','sessions_with_page','engaged_sessions','engagement_rate','qualified_sessions',
 'amazon_click_events','amazon_click_users','amazon_click_sessions','amazon_click_session_rate','amazon_click_rate_qualified','rate_wilson_lb','confidence',
 'landing_sessions_with_amazon_click_anywhere','landing_amazon_click_rate','landing_amazon_click_rate_nondirect',
 'ls_Bing','ls_Google','ls_DuckDuckGo','ls_Yahoo','ls_Other search','ls_ChatGPT','ls_Perplexity','ls_Copilot','ls_Other AI','ls_Referral/Social','ls_Unassigned','ls_Direct','ai_sessions',
 'dev_desktop','dev_mobile','dev_tablet','gsc_clicks','gsc_impressions','gsc_ctr','gsc_position','bing_clicks','bing_impressions','bing_ctr','bing_position','bing_clicks_wk1','bing_clicks_wk3','bing_pos_wk1','bing_pos_wk3',
 'bot_suspect','has_activity','revenue_attribution']
m=df[mcols].sort_values(['amazon_click_events','qualified_sessions'],ascending=False)
legend=pd.DataFrame([
 ('Reporting period','2026-11-14 to 2026-12-13 (30 days). 90-day data UNAVAILABLE: Windsor.ai trial limits history to 30 days; OpenSEO GA4/GSC not connected.','Context'),
 ('url ... published, words, amazon_links_on_page, tracking_ids_on_page','Shopify sitemap + public products.json/collections.json + Atom feed. Article-level link counts only where fetched (Shopify rate-limited the crawl).','OBSERVED'),
 ('department, equipment_category, content_type, search_intent','Rule-based classification from URL slug, title and Shopify product_type.','CALCULATED (classification)'),
 ('landing_sessions*, page_views, users, sessions_with_page, engaged_sessions','GA4 property 442052942 via Windsor.ai.','OBSERVED'),
 ('amazon_click_events / users / sessions','GA4 custom event affiliate_click by page_path (event count, active users, sessions containing the event).','OBSERVED'),
 ('direct_unengaged_landings, qualified_sessions','qualified = sessions_with_page minus unengaged (direct)/(none) landings. Removes the bot-pattern traffic (59k direct desktop sessions, 3.8% engaged).','CALCULATED / ESTIMATE'),
 ('amazon_click_session_rate','amazon_click_sessions / sessions_with_page (all sessions, incl. suspected bots).','CALCULATED'),
 ('amazon_click_rate_qualified, rate_wilson_lb','amazon_click_sessions / qualified_sessions; Wilson 95% lower bound used for ranking so small samples are not over-ranked.','CALCULATED'),
 ('confidence','High: >=100 qualified sessions and >=10 clicking sessions; Medium: >=30 and >=5; Low: >=10 and >=3; otherwise Insufficient sample.','CALCULATED'),
 ('landing_sessions_with_amazon_click_anywhere','Non-direct: sessions x GA4 sessionKeyEventRate(affiliate_click) by landing page/source/device. Direct: min(clicks, sessions) upper-bound estimate.','CALCULATED (direct portion = ESTIMATE)'),
 ('ls_* (sessions by source)','Landing sessions by session source/medium, grouped: Bing, Google, DuckDuckGo, Yahoo, Other search, ChatGPT, Perplexity, Copilot, Other AI, Referral/Social, Unassigned, Direct.','OBSERVED (grouping CALCULATED)'),
 ('dev_*','Non-direct landing sessions by device category.','OBSERVED'),
 ('gsc_*','Google Search Console sc-domain:wcsafety.com, page dimension, 30 days. Position impression-weighted.','OBSERVED'),
 ('bing_*','Bing Webmaster Tools page stats: Bing only exposes the top 100 pages per week; 3 complete weeks (w/e 11-20, 11-27, 12-04). Pages outside the top 100 show 0 = UNKNOWN, not zero.','OBSERVED (partial)'),
 ('revenue_attribution','No Amazon Associates connection or exports found; GA4 has no purchase/revenue events. Page-level revenue NOT attributed.','UNAVAILABLE'),
 ('Previous-period / ranking change','Prior 30-day window blocked by Windsor trial. Bing week1 vs week3 used as the only trend signal.','PARTIAL'),
 ('Indexing status','Not available: URL Inspection requires GSC connection in OpenSEO (not connected).','UNAVAILABLE'),
],columns=['Field / topic','Definition & source','Data class'])
summ=pd.DataFrame([dict(source=k,sessions=v[0],engaged=v[1],engagement_rate=v[1]/v[0] if v[0] else None,amazon_click_events=v[3],sessions_with_amazon_click=(round(v[2]) if k!='Direct' else 'n/a'),clicking_session_rate=(v[2]/v[0] if k!='Direct' and v[0] else None)) for k,v in sorted(json.load(open('../data/srcagg.json')).items(),key=lambda x:-x[1][0])])
dev=pd.DataFrame([dict(device=k,sessions=v[0],engaged=v[1],amazon_click_events=v[3],sessions_with_amazon_click=round(v[2]),clicking_session_rate=v[2]/v[0]) for k,v in json.load(open('../data/devagg.json')).items()])
gq=a['gq'][['url','query','clicks','impressions','ctr','position','department','content_type','commercial_query']].sort_values('impressions',ascending=False)
gopp=a['g_top']
bp=a['bp'][['url','title','department','content_type','commercial','bing_clicks','bing_impressions','bing_ctr','bing_position','bing_pos_wk1','bing_pos_wk3','est_extra_clicks_if_top3','qualified_sessions','amazon_click_events']].head(50)
bq=a['bq']
tid=pd.DataFrame([('wcsafety04-20',1005),('wcsafetymisc-20',211),('wcsafetyeye-20',188),('wcsafetyresp-20',90),('wcsafetyhear-20',77),('wcsafetygas-20',69),('wcsafetyfall-20',66),('wcsafetyhand-20',62),('wcsafetyhivis-20',47),('wcsafetyhead-20',37),('wcsafetyguide-20',1)],columns=['tracking_id','amazon_links_on_product_pages'])
plan=pd.read_csv('../data/plan.csv') if __import__('os').path.exists('../data/plan.csv') else pd.DataFrame()
with pd.ExcelWriter(OUT+'wcsafety-master-page-performance-2026-11-14_2026-12-13.xlsx',engine='openpyxl') as w:
    legend.to_excel(w,sheet_name='README - data legend',index=False)
    summ.to_excel(w,sheet_name='Traffic by source',index=False); dev.to_excel(w,sheet_name='Traffic by device',index=False)
    m.to_excel(w,sheet_name='Master pages',index=False)
    a['ct'].reset_index().to_excel(w,sheet_name='By content type',index=False)
    a['dp'].reset_index().to_excel(w,sheet_name='By department',index=False)
    a['ctd'].sort_values('amazon_click_events',ascending=False).to_excel(w,sheet_name='Dept x content type',index=False)
    a['top_clicks'].to_excel(w,sheet_name='Top50 Amazon clicks',index=False)
    a['top_rate'].to_excel(w,sheet_name='Top50 click rate (Wilson)',index=False)
    a['htlc'].to_excel(w,sheet_name='High traffic low conv',index=False)
    a['lthc'].to_excel(w,sheet_name='Low traffic high conv',index=False)
    bp.to_excel(w,sheet_name='Bing page opportunities',index=False); bq.to_excel(w,sheet_name='Bing query opps (clicked)',index=False)
    gopp.to_excel(w,sheet_name='Google opportunities',index=False); gq.to_excel(w,sheet_name='GSC page-query raw',index=False)
    a['ai'].to_excel(w,sheet_name='AI referral landing pages',index=False)
    a['unreal'].to_excel(w,sheet_name='Unrealized affiliate potential',index=False)
    a['cann_q'].to_excel(w,sheet_name='Cannibalization - GSC queries',index=False)
    a['cann_s'].to_excel(w,sheet_name='Cannibalization - similar slugs',index=False)
    a['noact'].to_excel(w,sheet_name='No measurable activity',index=False)
    tid.to_excel(w,sheet_name='Tracking IDs on site',index=False)
    o['opps'].to_excel(w,sheet_name='100 content opportunities',index=False)
    o['covered'][['primary_keyword','department','closest_existing_url','existing_coverage']].to_excel(w,sheet_name='Ideas excluded (covered)',index=False)
    imp.to_excel(w,sheet_name='50 pages to improve',index=False)
    if len(plan): plan.to_excel(w,sheet_name='30-day plan',index=False)
o['opps'].to_csv(OUT+'content-opportunities-top100.csv',index=False)
imp.to_csv(OUT+'pages-to-improve-top50.csv',index=False)
m.to_csv(OUT+'master-page-performance.csv',index=False)
pd.to_pickle(imp,'../data/imp.pkl')
print('ok',len(m))
print(imp[['rank','url','content_type','qualified_sessions','amazon_click_sessions','bing_position','improve_score']].head(50).to_string())
