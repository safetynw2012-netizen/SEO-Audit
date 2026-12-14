import sys,re,json,collections
sys.path.insert(0,'.')
import pandas as pd,numpy as np
from candidates import C
a=pd.read_pickle('../data/analysis.pkl'); df=a['df']; dp=a['dp']
vol=pd.read_csv('../data/ubersuggest_volumes.tsv',sep='\t').set_index('keyword')
SUG=set("""best ear protection for hunting|best ear protection for indoor range|best ear protection for lawn mowing|best ear protection for woodworking|best ear protection for construction|best ear protection for drummers|best ear protection for musicians|best ear protection for chainsaw|best ear protection for kids|best ear protection for mowing with bluetooth|best ear protection for loud machinery|best ear protection for airport workers|best ear protection for factory work|best smoke detector for garage|best smoke detector for electrical fire|best safety glasses for over glasses|best safety glasses for shooting|best safety glasses for woodworking|best safety glasses for mowing|best safety glasses for big heads|best safety glasses for mechanics|best safety glasses for pickleball|best safety glasses for dental hygienists|best safety glasses for pressure washing|best gloves for cold weather work|best gloves for winter construction|best gloves for freezer work|best gloves for electrician|best gloves for concrete work|best gloves for roofing|best gloves for landscaping|best gloves for warehouse work|best gloves for chemical handling|best gloves for shucking oysters|best gloves for mandoline slicer|best gloves for tattoo|best gloves for hair dye|best gloves for chainsaw work|best gloves for delivery drivers|best gloves for hvac|best gloves for plumbers|best work boots for standing on concrete all day|best work boots for plantar fasciitis|best work boots for flat feet|best work boots for wide feet|best work boots for warehouse workers|best work boots for roofing|best work boots for mechanics|best work boots for hvac|best work boots for lineman|best work boots for welding|best work boots for oilfield|best work boots for hot weather|best work boots for women|best work socks for steel toe boots|best work socks for sweaty feet|best work socks for winter|best hard hat for hot weather|best hard hat for electricians|best hard hat for welders|best hard hat for big heads|best hard hat light|best hard hat ear muffs|best hard hat with chin strap|best mask for mold removal|best mask for sanding drywall|best respirator for auto painting|best respirator for fiberglass insulation|best respirator for epoxy resin|best mask for cleaning mouse droppings|best mask for spraying pesticides|best mask for concrete dust|best mask for resin printing|best mask for nail tech|best mask for ammonia|best respirator for beards|best mask for grinding metal|best mask for chicken coop cleaning|best respirator for airbrushing|best respirator for tear gas|best mask for attic work|best hard hat headlamps|best gloves for cleaning with chemicals""".split('|'))
STOP={'best','for','the','and','a','of','with','to','on','in','all','day'}
def toks(s): return [t for t in re.sub(r'[^a-z0-9 ]',' ',s.lower()).split() if t not in STOP]
syn={'earplugs':'ear','ear':'ear','protection':'','muffs':'muff','earmuffs':'muff','glasses':'glass','gloves':'glove','boots':'boot','shoes':'shoe','socks':'sock','respirator':'mask','mask':'mask','respirators':'mask','detector':'detector','detectors':'detector','alarm':'detector','hats':'hat','kitchens':'kitchen'}
def ntok(s): return set(x for x in (syn.get(t,t[:-1] if t.endswith('s') and len(t)>4 else t) for t in toks(s)) if x)
pages=df[df.in_sitemap & df.url.str.startswith(('/blogs/guides','/blogs/reference','/blogs/how-to','/collections'))].copy()
pages['nt']=(pages.url.str.split('/').str[-1].str.replace('-',' ')+' '+pages.title.fillna('')).map(ntok)
prec=pages[['url','nt','content_type','qualified_sessions','amazon_click_events']].to_dict('records')
dept_rate=dp.amazon_click_rate_qualified.to_dict(); dept_clicks=dp.amazon_click_events.to_dict()
# dept demonstrated guide performance: best-of guides click rate per dept
gd=df[df.content_type=='Best-of buying guide'].groupby('department').agg(q=('qualified_sessions','sum'),c=('amazon_click_sessions','sum'),n=('url','count'))
gd['rate']=gd.c/gd.q.replace(0,np.nan)
prods=df[df.content_type=='Product page'].groupby('department').agg(n=('url','count'),amz=('amazon_links_on_page',lambda s:(s.fillna(0)>0).sum()))
rows=[]
for line in C.strip().splitlines():
    kw,d=line.split('|'); d={'Respirator':'Respiratory'}.get(d,d)
    k=ntok(kw); P={'ear','muff','glove','boot','shoe','sock','glass','goggle','shield','mask','detector','extinguisher','blanket','monitor','hat','cap','headlamp','light','kit','radio','station','mat','vest','jacket','towel','pad','brace','harness','lifeline','ladder','truck','dolly','jack','helmet','can','mop','insole','earplug'}
    prod=k&P; app=k-P
    best=None;bj=-1;cov='Not covered'
    for p in prec:
        if not p['nt']: continue
        j=len(k&p['nt'])/len(k|p['nt'])
        hasprod=bool(prod&p['nt']) if prod else True
        apprec=len(app&p['nt'])/len(app) if app else 1
        lvl=2 if hasprod and apprec>=0.99 else 1 if (hasprod and prod and apprec>=0.3) or (apprec>=0.99 and app) else 0
        score=lvl*10+j
        if score>bj: bj=score;best=p
    lvl=int(bj//10); cov=['Not covered','Partial / adjacent','Covered'][lvl]; bj=round(bj-lvl*10,2)
    v=vol['us_volume'].get(kw); 
    ev='A: measured US volume (Ubersuggest)' if v==v and v is not None else ('B: listed in Ubersuggest keyword DB (volume not returned on free plan)' if any(kw.replace('electricians','electrician')==s or kw.startswith(s) or s.startswith(kw) for s in SUG) else 'C: inferred from site performance / adjacent demand')
    g=gd.rate.get(d,np.nan); 
    perf=(g if g==g else 0)*0.6+dept_rate.get(d,0)*0.4
    amz=prods.amz.get(d,0)
    rows.append(dict(primary_keyword=kw,department=d,us_volume=(int(v) if v==v and v is not None else None),cpc=(vol['cpc'].get(kw) if kw in vol.index else None),difficulty_sd=(vol['sd'].get(kw) if kw in vol.index else None),
        demand_evidence=ev,existing_coverage=cov,closest_existing_url=best['url'] if best else '',closest_match=round(bj,2),cannibalization_risk={'Covered':'High','Partial / adjacent':'Medium','Not covered':'Low'}[cov],
        dept_buying_guide_click_rate=round(g,3) if g==g else None,dept_click_rate=round(dept_rate.get(d,0),3),dept_amazon_clicks_30d=int(dept_clicks.get(d,0)),
        catalog_products_with_amazon_links=int(amz)))
o=pd.DataFrame(rows)
o['demand_score']=np.where(o.us_volume.notna(),np.log10(o.us_volume.fillna(10)+10)/np.log10(15000),np.where(o.demand_evidence.str.startswith('B'),0.45,0.3))
o['perf_score']=(0.6*o.dept_buying_guide_click_rate.fillna(o.dept_click_rate)+0.4*o.dept_click_rate)/0.2
o['comp_score']=np.where(o.difficulty_sd.notna(),1-o.difficulty_sd.fillna(40)/100,0.6)
o['amazon_score']=np.minimum(1,o.catalog_products_with_amazon_links/40)
o['coverage_penalty']=o.existing_coverage.map({'Not covered':1,'Partial / adjacent':0.7,'Covered':0})
o['priority_score']=(100*(0.35*o.demand_score+0.35*o.perf_score.clip(upper=1)+0.15*o.comp_score+0.15*o.amazon_score)*o.coverage_penalty).round(1)
cov=o[o.existing_coverage=='Covered']
o=o[o.existing_coverage!='Covered'].sort_values(['priority_score','dept_amazon_clicks_30d'],ascending=False).head(100).reset_index(drop=True)
o.insert(0,'rank',o.index+1)
o['amazon_availability']='Not verified live (amazon.com not reachable from audit environment); proxy = WC Safety catalog products in department with Amazon links: '+o.catalog_products_with_amazon_links.astype(str)
pd.to_pickle(dict(opps=o,covered=cov),'../data/opps.pkl')
print(len(o),'covered excluded',len(cov)); print(cov[['primary_keyword','closest_existing_url']].to_string())
print(o[['rank','primary_keyword','department','us_volume','demand_evidence','existing_coverage','closest_existing_url','priority_score']].head(30).to_string())
print(o.department.value_counts())
