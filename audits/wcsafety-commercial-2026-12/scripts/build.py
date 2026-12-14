import sys,json,collections,re
sys.path.insert(0,'.')
from load import L
from classify import dept,ctype,intent,category
import pandas as pd
inv=json.load(open('../data/inventory.json'))
titles={r['page_path']:r['pagetitle'] for r in L('ga_titles.txt')}
def norm(p):
    p=re.sub(r'https?://(www\.)?wcsafety\.com','',p or '').split('?')[0].split('#')[0]
    p=p.split('&')[0]
    p=re.sub(r'^/collections/[^/]+/products/','/products/',p)
    if len(p)>1: p=p.rstrip('/')
    return p or '/'
rows=collections.defaultdict(lambda:collections.defaultdict(float))
# page metrics
for f in ['ga_pages_products.txt','ga_pages_other.txt']:
    for r in L(f):
        x=rows[norm(r['page_path'])]; x['page_views']+=r['screen_page_views']; x['users']+=r['totalusers']; x['sessions_with_page']+=r['sessions']; x['engaged_sessions_page']+=r['engaged_sessions']
for r in L('ga_events_by_page.txt'):
    x=rows[norm(r['page_path'])]
    if r['event_name']=='affiliate_click':
        x['amazon_click_events']+=r['event_count']; x['amazon_click_users']+=r['active_users']; x['amazon_click_sessions']+=r['sessions']
    elif r['event_name']=='click': x['outbound_click_events_all']+=r['event_count']
    elif r['event_name']=='add_to_cart': x['add_to_cart']+=r['event_count']
amz_ld=collections.Counter()
for r in L('ga_amazon_click_linkdomain.txt'): amz_ld[norm(r['page_path'])]+=r['event_count']
for p,v in amz_ld.items(): rows[p]['amazon_linkclick_events_enh']+=v
def src(sm):
  s=sm.lower()
  if 'chatgpt' in s or 'openai' in s: return 'ChatGPT'
  if 'perplexity' in s: return 'Perplexity'
  if 'copilot' in s: return 'Copilot'
  if any(k in s for k in ['claude.ai','gemini','duck.ai','you.com','phind','meta.ai','grok','deepseek','mistral']): return 'Other AI'
  if s.startswith('bing') or 'bing.com' in s: return 'Bing'
  if s.startswith('google /') or (s.startswith('google') and 'organic' in s): return 'Google'
  if 'duckduckgo' in s: return 'DuckDuckGo'
  if 'yahoo' in s: return 'Yahoo'
  if 'organic' in s or any(k in s for k in ['ecosia','qwant','brave','yandex','baidu','kagi','startpage','msn.com']): return 'Other search'
  if '(not set)' in s or s=='' or 'data not available' in s: return 'Unassigned'
  return 'Referral/Social'
SRC=['Bing','Google','DuckDuckGo','Yahoo','Other search','ChatGPT','Perplexity','Copilot','Other AI','Referral/Social','Unassigned','Direct']
srcagg=collections.defaultdict(lambda:[0,0,0.0,0]) ; devagg=collections.defaultdict(lambda:[0,0,0.0,0])
for r in L('ga_landing_nondirect.txt'):
    p=norm(r['landing_page']); x=rows[p]; s=src(r['session_source_medium']); cs=r['sessions']*r['sessionconversionrate_affiliate_click']
    x['landing_sessions']+=r['sessions']; x['landing_engaged']+=r['engaged_sessions']; x['landing_clicking_sessions']+=cs; x['landing_amazon_clicks']+=r['conversions_affiliate_click']
    x['ls_'+s]+=r['sessions']; x['lcs_'+s]+=cs; x['dev_'+r['devicecategory']]+=r['sessions']
    a=srcagg[s]; a[0]+=r['sessions']; a[1]+=r['engaged_sessions']; a[2]+=cs; a[3]+=r['conversions_affiliate_click']
    d=devagg[r['devicecategory']]; d[0]+=r['sessions']; d[1]+=r['engaged_sessions']; d[2]+=cs; d[3]+=r['conversions_affiliate_click']
for f in ['ga_landing_direct_products.txt','ga_landing_direct_other.txt']:
    for r in L(f):
        p=norm(r['landing_page']); x=rows[p]
        x['landing_sessions']+=r['sessions']; x['landing_engaged']+=r['engaged_sessions']; x['ls_Direct']+=r['sessions']; x['landing_amazon_clicks']+=r['conversions_affiliate_click']; x['direct_engaged']+=r['engaged_sessions']
        x['lcs_Direct']+=min(r['conversions_affiliate_click'],r['sessions'])  # upper-bound estimate
        a=srcagg['Direct']; a[0]+=r['sessions']; a[1]+=r['engaged_sessions']; a[3]+=r['conversions_affiliate_click']
for p,x in rows.items(): x['landing_clicking_sessions']+=x.get('lcs_Direct',0)
# search
for r in L('gsc_pages.txt'):
    x=rows[norm(r['page'])]; x['gsc_clicks']+=r['clicks']; x['gsc_impr']+=r['impressions']; x['gsc_pos_w']+=r['position']*r['impressions']
for r in L('bing_pages.txt'):
    x=rows[norm(r['page'])]; x['bing_clicks']+=r['clicks']; x['bing_impr']+=r['impressions']; x['bing_pos_w']+=r['position']*r['impressions']
    wk={'2026-11-20':'w1','2026-11-27':'w2','2026-12-04':'w3'}[r['date']]; x['bing_clicks_'+wk]+=r['clicks']; x['bing_impr_'+wk]+=r['impressions']; x['bing_posw_'+wk]+=r['position']*r['impressions']
gq=L('gsc_page_query.txt')
for r in gq:
    x=rows[norm(r['page'])]; x['gsc_queries']+=1
# assemble
out=[]
allp=set(rows)|set(inv)
for p in allp:
    x=rows.get(p,{}); v=inv.get(p,{})
    if not v and not (p.startswith(('/blogs/','/products/','/collections/','/pages/')) or p=='/'): continue
    if re.search(r'/tagged/|/checkouts/|/cart|/account|/search|/policies/|/orders/|\(not set\)',p): continue
    if p.startswith('/blogs/') and p.count('/')<3 and p not in inv: continue
    ti=v.get('title') or titles.get(p,'')
    ct=ctype(p,ti); g=lambda k:x.get(k,0)
    swp=g('sessions_with_page'); ls=g('landing_sessions'); lsnd=ls-g('ls_Direct')
    eng_rate=g('engaged_sessions_page')/swp if swp else None
    bot=(g('ls_Direct')>=15 and ls and g('landing_engaged')/ls<0.05)
    rec=dict(url=p,title=ti,in_sitemap=bool(v.get('in_sitemap')),department=dept(p,ti,v.get('product_type','')),equipment_category=category(p,ti,v.get('product_type','')),content_type=ct,search_intent=intent(ct),
      published=v.get('published',''),words=v.get('words'),amazon_links_on_page=v.get('amazon_links'),tracking_ids_on_page=v.get('tracking_ids'),
      landing_sessions=int(ls),landing_sessions_nondirect=int(lsnd),landing_sessions_direct=int(g('ls_Direct')),page_views=int(g('page_views')),users=int(g('users')),sessions_with_page=int(swp),engaged_sessions=int(g('engaged_sessions_page')),
      engagement_rate=eng_rate,amazon_click_events=int(g('amazon_click_events')),amazon_click_users=int(g('amazon_click_users')),amazon_click_sessions=int(g('amazon_click_sessions')),
      amazon_click_session_rate=(g('amazon_click_sessions')/swp if swp else None),
      landing_sessions_with_amazon_click_anywhere=round(g('landing_clicking_sessions'),1),landing_amazon_click_rate=(g('landing_clicking_sessions')/ls if ls else None),
      landing_amazon_click_rate_nondirect=((g('landing_clicking_sessions')-g('lcs_Direct'))/lsnd if lsnd else None),
      **{('ls_'+s):int(g('ls_'+s)) for s in SRC},
      ai_sessions=int(g('ls_ChatGPT')+g('ls_Perplexity')+g('ls_Copilot')+g('ls_Other AI')),
      dev_desktop=int(g('dev_desktop')),dev_mobile=int(g('dev_mobile')),dev_tablet=int(g('dev_tablet')),
      gsc_clicks=int(g('gsc_clicks')),gsc_impressions=int(g('gsc_impr')),gsc_ctr=(g('gsc_clicks')/g('gsc_impr') if g('gsc_impr') else None),gsc_position=(g('gsc_pos_w')/g('gsc_impr') if g('gsc_impr') else None),
      bing_clicks=int(g('bing_clicks')),bing_impressions=int(g('bing_impr')),bing_ctr=(g('bing_clicks')/g('bing_impr') if g('bing_impr') else None),bing_position=(g('bing_pos_w')/g('bing_impr') if g('bing_impr') else None),
      bing_clicks_wk1=int(g('bing_clicks_w1')),bing_clicks_wk3=int(g('bing_clicks_w3')),
      bing_pos_wk1=(g('bing_posw_w1')/g('bing_impr_w1') if g('bing_impr_w1') else None),bing_pos_wk3=(g('bing_posw_w3')/g('bing_impr_w3') if g('bing_impr_w3') else None),
      bot_suspect=bot,revenue_attribution='Unavailable')
    n=g('amazon_click_sessions'); base=swp
    rec['confidence']='High' if base>=100 and n>=10 else 'Medium' if base>=30 and n>=5 else 'Low' if base>0 else 'No data'
    out.append(rec)
df=pd.DataFrame(out)
df.to_pickle('../data/master.pkl')
json.dump({k:v for k,v in srcagg.items()},open('../data/srcagg.json','w')); json.dump({k:v for k,v in devagg.items()},open('../data/devagg.json','w'))
print(len(df), df.in_sitemap.sum(), 'not in sitemap w/ traffic', ((~df.in_sitemap)&(df.page_views>0)).sum())
print(df[['landing_sessions','landing_sessions_nondirect','page_views','amazon_click_events','amazon_click_sessions','gsc_clicks','bing_clicks']].sum())
print('bot suspect pages',df.bot_suspect.sum(), 'their landing sessions', df[df.bot_suspect].landing_sessions.sum())
