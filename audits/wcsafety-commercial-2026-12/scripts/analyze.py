import sys,json,re,collections,itertools
sys.path.insert(0,'.')
from load import L
import pandas as pd, numpy as np
df=pd.read_pickle('../data/master.pkl')
# qualified (likely-human) sessions: remove unengaged direct landings (bot-pattern traffic)
df['direct_unengaged_landings']=df.landing_sessions_direct.sub(0)  # placeholder replaced below
# recompute direct engaged from raw
de=collections.Counter(); dl=collections.Counter()
def norm(p):
    p=re.sub(r'https?://(www\.)?wcsafety\.com','',p or '').split('?')[0].split('#')[0].split('&')[0]
    p=re.sub(r'^/collections/[^/]+/products/','/products/',p)
    return (p.rstrip('/') if len(p)>1 else p) or '/'
for f in ['ga_landing_direct_products.txt','ga_landing_direct_other.txt']:
    for r in L(f): de[norm(r['landing_page'])]+=r['engaged_sessions']; dl[norm(r['landing_page'])]+=r['sessions']
df['direct_unengaged_landings']=df.url.map(lambda u: dl.get(u,0)-de.get(u,0))
df['qualified_sessions']=(df.sessions_with_page-df.direct_unengaged_landings).clip(lower=0)
df.loc[df.qualified_sessions<df.amazon_click_sessions,'qualified_sessions']=df.amazon_click_sessions
df['amazon_click_rate_qualified']=np.where(df.qualified_sessions>0,df.amazon_click_sessions/df.qualified_sessions,np.nan)
def conf(r):
    q,n=r.qualified_sessions,r.amazon_click_sessions
    if q>=100 and n>=10: return 'High'
    if q>=30 and n>=5: return 'Medium'
    if q>=10 and n>=3: return 'Low'
    if q>0: return 'Insufficient sample'
    return 'No traffic'
df['confidence']=df.apply(conf,axis=1)
def wilson(k,n,z=1.96):
    if n<=0: return np.nan
    p=k/n; d=1+z*z/n; c=p+z*z/(2*n); m=z*np.sqrt(p*(1-p)/n+z*z/(4*n*n)); return (c-m)/d
df['rate_wilson_lb']=[wilson(k,n) for k,n in zip(df.amazon_click_sessions,df.qualified_sessions)]
df['search_impressions']=df.gsc_impressions+df.bing_impressions
df['search_clicks']=df.gsc_clicks+df.bing_clicks
df['has_activity']=(df.page_views>0)|(df.search_impressions>0)
# benchmarks by content type (only medium+ samples pooled)
ct=df.groupby('content_type').agg(pages=('url','count'),pages_in_sitemap=('in_sitemap','sum'),pages_with_traffic=('page_views',lambda s:(s>0).sum()),
   landing_sessions=('landing_sessions','sum'),nondirect_landing=('landing_sessions_nondirect','sum'),qualified_sessions=('qualified_sessions','sum'),page_views=('page_views','sum'),
   amazon_click_events=('amazon_click_events','sum'),amazon_click_sessions=('amazon_click_sessions','sum'),landing_click_sessions=('landing_sessions_with_amazon_click_anywhere','sum'),
   bing_clicks=('bing_clicks','sum'),bing_impr=('bing_impressions','sum'),gsc_clicks=('gsc_clicks','sum'),gsc_impr=('gsc_impressions','sum'),ai_sessions=('ai_sessions','sum'))
ct['amazon_click_rate_qualified']=ct.amazon_click_sessions/ct.qualified_sessions
ct['amazon_clicks_per_page']=ct.amazon_click_events/ct.pages_in_sitemap.replace(0,np.nan)
ct['share_of_amazon_clicks']=ct.amazon_click_events/ct.amazon_click_events.sum()
ct=ct.sort_values('amazon_click_events',ascending=False)
dp=df.groupby('department').agg(pages=('url','count'),pages_in_sitemap=('in_sitemap','sum'),
   buying_guides=('content_type',lambda s:(s=='Best-of buying guide').sum()),comparisons=('content_type',lambda s:(s=='Product comparison').sum()),
   reviews=('content_type',lambda s:(s=='Individual product review').sum()),product_pages=('content_type',lambda s:(s=='Product page').sum()),
   pages_with_traffic=('page_views',lambda s:(s>0).sum()),pages_with_amazon_clicks=('amazon_click_events',lambda s:(s>0).sum()),
   landing_sessions=('landing_sessions','sum'),nondirect_landing=('landing_sessions_nondirect','sum'),qualified_sessions=('qualified_sessions','sum'),
   amazon_click_events=('amazon_click_events','sum'),amazon_click_sessions=('amazon_click_sessions','sum'),
   bing_clicks=('bing_clicks','sum'),bing_impr=('bing_impressions','sum'),gsc_clicks=('gsc_clicks','sum'),gsc_impr=('gsc_impressions','sum'),ai_sessions=('ai_sessions','sum'))
dp['amazon_click_rate_qualified']=dp.amazon_click_sessions/dp.qualified_sessions
dp['amazon_clicks_per_100_pages']=100*dp.amazon_click_events/dp.pages_in_sitemap.replace(0,np.nan)
dp['share_of_amazon_clicks']=dp.amazon_click_events/dp.amazon_click_events.sum()
dp['share_of_pages']=dp.pages_in_sitemap/dp.pages_in_sitemap.sum()
dp=dp.sort_values('amazon_click_events',ascending=False)
ctd=df.groupby(['department','content_type']).agg(pages=('url','count'),qualified_sessions=('qualified_sessions','sum'),amazon_click_events=('amazon_click_events','sum'),amazon_click_sessions=('amazon_click_sessions','sum')).reset_index()
ctd['rate']=ctd.amazon_click_sessions/ctd.qualified_sessions.replace(0,np.nan)
# benchmark rate per dept x commercial type for unrealized potential
site_rate=df.amazon_click_sessions.sum()/df.qualified_sessions.sum()
bench_ct=ct.amazon_click_rate_qualified.to_dict()
comm={'Best-of buying guide','Product comparison','Individual product review','Selection / buying guide','Product page','Collection page','Replacement parts'}
cols=['url','title','department','content_type','qualified_sessions','landing_sessions_nondirect','amazon_click_events','amazon_click_sessions','amazon_click_rate_qualified','confidence','bing_clicks','bing_impressions','bing_position','gsc_clicks','gsc_impressions','gsc_position','ai_sessions']
top_clicks=df.sort_values(['amazon_click_events','amazon_click_sessions'],ascending=False).head(50)[cols]
rate_pool=df[(df.qualified_sessions>=10)&(df.amazon_click_sessions>=3)]
top_rate=rate_pool.sort_values('rate_wilson_lb',ascending=False).head(50)[cols+['rate_wilson_lb']]
# high traffic low conversion: commercial-capable pages with qualified >=50, rate below half of content-type benchmark
df['bench_rate']=df.content_type.map(bench_ct).fillna(site_rate)
df.loc[~df.content_type.isin(comm),'bench_rate']=np.maximum(df.loc[~df.content_type.isin(comm),'bench_rate'],0.03)
df['expected_click_sessions']=df.qualified_sessions*df.bench_rate
df['click_gap']=df.expected_click_sessions-df.amazon_click_sessions
htlc=df[(df.qualified_sessions>=25)&(df.amazon_click_rate_qualified.fillna(0)<df.bench_rate*0.5)].sort_values('click_gap',ascending=False).head(50)[cols+['bench_rate','click_gap']]
lthc=df[(df.qualified_sessions>=3)&(df.qualified_sessions<40)&(df.amazon_click_sessions>=2)&(df.amazon_click_rate_qualified>=0.2)].sort_values(['rate_wilson_lb','amazon_click_sessions'],ascending=False).head(50)[cols+['rate_wilson_lb']]
# unrealized potential: search demand + traffic not converting
df['potential_visits']=df.qualified_sessions+np.maximum(0,df.bing_impressions*0.06-df.bing_clicks)+np.maximum(0,df.gsc_impressions*0.05-df.gsc_clicks)
dept_rate=dp.amazon_click_rate_qualified.to_dict()
df['target_rate']=np.where(df.content_type.isin(comm),np.maximum(df.bench_rate,df.department.map(dept_rate).fillna(site_rate)),0.03)
df['unrealized_click_sessions']=df.potential_visits*df.target_rate-df.amazon_click_sessions
unreal=df[df.unrealized_click_sessions>0].sort_values('unrealized_click_sessions',ascending=False).head(50)[cols+['potential_visits','target_rate','unrealized_click_sessions']]
ai=df[df.ai_sessions>0].sort_values('ai_sessions',ascending=False)[['url','title','department','content_type','ls_ChatGPT','ls_Perplexity','ls_Copilot','ls_Other AI','ai_sessions','landing_sessions_with_amazon_click_anywhere','landing_amazon_click_rate_nondirect']].head(50)
noact=df[df.in_sitemap&~df.has_activity][['url','title','department','content_type','published']]
# search opportunities
gq=pd.DataFrame(L('gsc_page_query.txt')); gq['url']=gq.page.map(norm)
gq=gq.merge(df[['url','department','content_type']],on='url',how='left')
commercial_q=r'(?:\bbest\b|\bvs\b|review|\btop\b|\bbuy\b|price|cheap|rated|recommend|\bwhich\b|compare|\d{3,})'
gq['commercial_query']=gq['query'].str.contains(commercial_q,case=False,regex=True)
gopp=gq[(gq.position>=4)&(gq.position<=30)].copy(); gopp['band']=np.where(gopp.position<=15,'4-15','16-30')
gopp=gopp.sort_values(['band','commercial_query','impressions'],ascending=[True,False,False])
g_top=pd.concat([gopp[gopp.band=='4-15'].head(35),gopp[gopp.band=='16-30'].head(15)])
bp=df[(df.bing_impressions>=50)&(df.bing_position>=3.5)&(df.bing_position<=30)].copy()
bp['est_extra_clicks_if_top3']=(bp.bing_impressions*0.12-bp.bing_clicks).clip(lower=0)
bp['commercial']=bp.content_type.isin(comm)
bp=bp.sort_values(['est_extra_clicks_if_top3'],ascending=False)
bq=pd.read_csv('../data/bing_queries_pos4plus.tsv',sep='\t').groupby('query').agg(clicks=('clicks','sum'),impressions=('impressions','sum'),position=('position','mean'),weeks=('week','count')).reset_index().sort_values('impressions',ascending=False)
# cannibalization: GSC same query multiple urls
mq=gq[gq.impressions>=1].groupby('query').filter(lambda g:g.url.nunique()>=2)
cann_q=mq.groupby('query').agg(urls=('url',lambda s:' | '.join(sorted(set(s)))),n_urls=('url','nunique'),impressions=('impressions','sum'),best_pos=('position','min')).reset_index().sort_values('impressions',ascending=False)
# slug-similarity among commercial guides/comparisons
g=df[df.in_sitemap&df.content_type.isin(['Best-of buying guide','Product comparison','Selection / buying guide'])].copy()
stop={'best','for','the','and','vs','2026','2025','of','a','to','in','guide','ranked','compared','with','top','which','do','you','need','your'}
tok=lambda u:set(t for t in u.split('/')[-1].split('-') if t not in stop)
g['tok']=g.url.map(tok)
pairs=[]
recs=g[['url','tok','department','qualified_sessions','amazon_click_events','search_impressions']].to_dict('records')
by=collections.defaultdict(list)
for r in recs: by[r['department']].append(r)
for d,rs in by.items():
    for a,b in itertools.combinations(rs,2):
        if not a['tok'] or not b['tok']: continue
        j=len(a['tok']&b['tok'])/len(a['tok']|b['tok'])
        if j>=0.6: pairs.append(dict(department=d,url_a=a['url'],url_b=b['url'],similarity=round(j,2),a_qualified_sessions=a['qualified_sessions'],b_qualified_sessions=b['qualified_sessions'],a_amazon_clicks=a['amazon_click_events'],b_amazon_clicks=b['amazon_click_events'],a_search_impr=a['search_impressions'],b_search_impr=b['search_impressions']))
cann_s=pd.DataFrame(pairs).sort_values('similarity',ascending=False)
# product page vs review duplicates
prod=set(df[df.content_type=='Product page'].url.str.replace('/products/','',regex=False))
rev=df[df.content_type=='Individual product review'].url.str.replace('/blogs/product-reviews/','',regex=False).str.replace(r'-review$','',regex=True)
dup_pairs=[r for r in rev if r in prod]
pd.to_pickle(dict(df=df,ct=ct,dp=dp,ctd=ctd,top_clicks=top_clicks,top_rate=top_rate,htlc=htlc,lthc=lthc,unreal=unreal,ai=ai,noact=noact,g_top=g_top,gq=gq,bp=bp,bq=bq,cann_q=cann_q,cann_s=cann_s,dup_pairs=dup_pairs,site_rate=site_rate),'../data/analysis.pkl')
print('site qualified rate',round(site_rate,4),'qualified total',df.qualified_sessions.sum())
print(ct[['pages_in_sitemap','pages_with_traffic','qualified_sessions','amazon_click_events','amazon_click_rate_qualified','amazon_clicks_per_page','share_of_amazon_clicks','bing_clicks','gsc_clicks','ai_sessions']].round(3).to_string())
print(dp[['pages_in_sitemap','qualified_sessions','amazon_click_events','amazon_click_rate_qualified','amazon_clicks_per_100_pages','share_of_amazon_clicks','share_of_pages','bing_clicks','ai_sessions']].round(3).to_string())
print('rate pool',len(rate_pool),'htlc',len(htlc),'lthc',len(lthc),'unreal',len(unreal),'ai pages',(df.ai_sessions>0).sum(),'noact',len(noact),'gsc opp 4-15',(gopp.band=='4-15').sum(),'16-30',(gopp.band=='16-30').sum(),'bing page opps',len(bp),'cann_q',len(cann_q),'cann_s',len(cann_s),'prod/review dup',len(dup_pairs))
