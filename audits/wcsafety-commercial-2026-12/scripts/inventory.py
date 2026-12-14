import json,glob,re,os,sys,html
from xml.etree import ElementTree as ET
B=sys.argv[1]
raw=B+'/crawl/raw'
inv={}
def amz(h):
    links=re.findall(r'href="(https?://(?:www\.)?(?:amazon\.[a-z.]+|amzn\.to)[^"]*)"',h or '')
    tags=set(re.findall(r'[?&](?:amp;)?tag=([A-Za-z0-9_-]+)',' '.join(links)))
    asins=set(re.findall(r'/(?:dp|gp/product)/([A-Z0-9]{10})',' '.join(links)))
    return len(links),tags,asins
for f in sorted(glob.glob(raw+'/products_*.json')):
    for p in json.load(open(f))['products']:
        n,t,a=amz(p.get('body_html'))
        inv['/products/'+p['handle']]=dict(title=p['title'],product_type=p.get('product_type',''),vendor=p.get('vendor',''),tags=','.join(p.get('tags',[]) if isinstance(p.get('tags'),list) else [p.get('tags','')]),published=p.get('published_at','')[:10],amazon_links=n,tracking_ids=','.join(sorted(t)),asins=len(a),words=len(re.sub('<[^>]+>',' ',p.get('body_html') or '').split()))
for f in sorted(glob.glob(raw+'/collections_*.json')):
    for c in json.load(open(f))['collections']:
        n,t,a=amz(c.get('description'))
        inv['/collections/'+c['handle']]=dict(title=c['title'],product_type='',vendor='',tags='',published=(c.get('published_at') or '')[:10],amazon_links=n,tracking_ids=','.join(sorted(t)),asins=len(a),words=len(re.sub('<[^>]+>',' ',c.get('description') or '').split()),products_count=c.get('products_count'))
ns={'a':'http://www.w3.org/2005/Atom'}
for f in sorted(glob.glob(raw+'/atom_*.xml')):
    try: root=ET.parse(f).getroot()
    except Exception as e: print('bad',f,e); continue
    for e in root.findall('a:entry',ns):
        url=e.find('a:link',ns).get('href').replace('https://wcsafety.com','')
        if url in inv: continue
        c=e.find('a:content',ns); h=c.text if c is not None else ''
        n,t,a=amz(h)
        inv[url]=dict(title=e.find('a:title',ns).text,product_type='',vendor='',tags='',published=e.find('a:published',ns).text[:10],amazon_links=n,tracking_ids=','.join(sorted(t)),asins=len(a),words=len(re.sub('<[^>]+>',' ',h or '').split()),internal_product_links=len(re.findall(r'href="/products/',h or '')))
sm=[l.strip().replace('https://wcsafety.com','') for l in open(B+'/crawl/urls.txt')]
for u in sm:
    if u not in inv: inv[u]=dict(title='',missing_meta=1)
    inv[u]['in_sitemap']=1
json.dump(inv,open(B+'/data/inventory.json','w'))
import collections
print(len(inv),'urls; in sitemap',sum(1 for v in inv.values() if v.get('in_sitemap')),'missing meta',sum(1 for v in inv.values() if v.get('missing_meta')))
print(collections.Counter(u.split('/')[1]+'/'+(u.split('/')[2] if u.startswith('/blogs') else '') for u,v in inv.items() if v.get('missing_meta')))
print('tracking ids',collections.Counter(t for v in inv.values() for t in (v.get('tracking_ids') or '').split(',') if t))
print('pages w/ amazon links',sum(1 for v in inv.values() if v.get('amazon_links',0)>0))
print('product types',collections.Counter(v.get('product_type') for v in inv.values() if v.get('product_type') is not None).most_common(40))
