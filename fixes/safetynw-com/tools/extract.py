#!/usr/bin/env python3
"""Crawl safetynw.com from its sitemap and rebuild the CSVs in ../data.

Usage:  python3 extract.py <empty-work-dir> <output-data-dir>
Standard library only. Re-run after each deploy to re-check the audit counts.
"""
import csv, hashlib, html, json, os, re, ssl, sys, time, urllib.request
from collections import Counter, defaultdict
from urllib.parse import parse_qs, urldefrag, urlparse

SITE = "https://www.safetynw.com"
work, out = sys.argv[1], sys.argv[2]
os.makedirs(work, exist_ok=True); os.makedirs(out, exist_ok=True)
ctx = ssl.create_default_context()


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; site-audit-bot)"})
    try:
        with urllib.request.urlopen(req, timeout=40, context=ctx) as r:
            return r.status, r.read()
    except urllib.error.HTTPError as e:
        return e.code, e.read()


def text(fragment):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", fragment))).strip()


def write(name, header, rows):
    with open(os.path.join(out, name), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f); w.writerow(header); w.writerows(rows)
    print(f"{name}: {len(rows)} rows")


# 1. Crawl every sitemap URL (cached in the work dir).
_, idx = get(SITE + "/sitemap-index.xml")
urls = []
for sm in re.findall(r"<loc>([^<]+)</loc>", idx.decode()):
    urls += re.findall(r"<loc>([^<]+)</loc>", get(sm)[1].decode())
urls = sorted(set(urls))
pages = {}
for u in urls:
    fn = os.path.join(work, hashlib.md5(u.encode()).hexdigest() + ".html")
    st_fn = fn + ".status"
    if not os.path.exists(fn):
        st, body = get(u)
        open(fn, "wb").write(body); open(st_fn, "w").write(str(st)); time.sleep(0.15)
    pages[u] = (int(open(st_fn).read()), open(fn, encoding="utf-8", errors="replace").read())

# 2. Per-page records.
page_rows, link_rows, rtb_rows = [], [], []
products = defaultdict(lambda: {"name": "", "type": "", "cert": "", "query": "", "pages": set(), "n": 0})
external = defaultdict(set)
for u, (status, h) in pages.items():
    path = urlparse(u).path
    section = path.strip("/").split("/")[0] if path != "/" else "(home)"
    is_guide = 'class="pick-list"' in h
    kind = "buying-guide" if is_guide else ("hub-or-info" if path.count("/") <= 2 else "reference")
    title = text(re.search(r"<title>([\s\S]*?)</title>", h).group(1))
    canon = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    robots = re.search(r'<meta name="robots" content="([^"]+)"', h)
    rtb = re.search(r'<p class="best-link">([\s\S]*?)</p>', h)
    rtb_links = re.findall(r'href="([^"]+)"', rtb.group(1)) if rtb else []
    n_amz = 0
    # Each buy button sits in an <li>; take the nearest preceding product name.
    for m in re.finditer(r'<a class="[^"]*"\s+data-aff="([^"]+)" data-product="([^"]+)" href="([^"]+)"', h):
        n_amz += 1
        placement, pid, href = m.group(1), m.group(2), html.unescape(m.group(3))
        before = h[max(0, m.start() - 2500):m.start()]
        if placement == "box":
            name = text(re.findall(r"<strong>([\s\S]*?)</strong>", before)[-1])
            ptype = text((re.findall(r'<span class="buy-type">([\s\S]*?)</span>', before) or [""])[-1])
            cert = text((re.findall(r'<span class="buy-cert">([\s\S]*?)</span>', before) or [""])[-1])
        elif placement == "pick":
            name = text(re.findall(r"<h3>([\s\S]*?)</h3>", before)[-1]); ptype = ""
            cert = text((re.findall(r'<p class="pick-cert">([\s\S]*?)</p>', before) or [""])[-1]).replace("Certified to: ", "")
        else:
            name = text((re.findall(r'<p class="feat-pick">([\s\S]*?)</p>', before) or [""])[-1]).replace("Top pick: ", "")
            ptype = cert = ""
        pu = urlparse(href); q = parse_qs(pu.query)
        link_kind = "search" if pu.path == "/s" else ("product" if re.search(r"/(dp|gp/product)/[A-Z0-9]{10}", pu.path) else "other")
        query, tag = (q.get("k") or [""])[0], (q.get("tag") or [""])[0]
        link_rows.append([path, kind, placement, pid, name, link_kind, tag, query, href])
        p = products[pid]
        p["name"] = p["name"] or name; p["type"] = p["type"] or ptype; p["cert"] = p["cert"] or cert
        p["query"] = query; p["pages"].add(path); p["n"] += 1
    for x in re.findall(r'<a [^>]*href="(https?://[^"]+)"', h):
        x = html.unescape(x); host = urlparse(x).netloc
        if "safetynw.com" not in host and "amazon." not in host:
            external[urldefrag(x)[0]].add(path)
    page_rows.append([path, section, kind, status, title, len(title),
                      "yes" if canon and canon.group(1) == u else "NO", robots.group(1) if robots else "",
                      n_amz, len(re.findall(r'<li class="pick">', h)), h.count("<table"), h.count("<img"),
                      " ".join(rtb_links)])
    if rtb and kind == "reference":
        rtb_rows.append([path, text(re.search(r'<div class="answer">([\s\S]*?)</div>', h).group(1)) if 'class="answer"' in h else "",
                         " ".join(rtb_links)])

write("pages.csv", ["path", "section", "kind", "status", "title", "title_len", "self_canonical", "meta_robots",
                    "amazon_buttons", "picks", "tables", "img_elements", "ready_to_buy_links"], sorted(page_rows))
write("amazon-links.csv", ["page", "page_kind", "placement", "product_id", "product_name", "link_kind", "tag",
                           "search_query", "href"], link_rows)
write("amazon-products.csv", ["product_id", "product_name", "type", "certification_as_shown", "search_query",
                              "buttons", "pages", "asin_TO_FILL", "amazon_title_checked_TO_FILL"],
      [[pid, p["name"], p["type"], p["cert"], p["query"], p["n"], len(p["pages"]), "", ""]
       for pid, p in sorted(products.items(), key=lambda kv: (-kv[1]["n"], kv[0]))])
write("external-links.csv", ["url", "host", "linking_pages", "example_page"],
      [[x, urlparse(x).netloc, len(ps), sorted(ps)[0]] for x, ps in sorted(external.items())])
write("ready-to-buy-current.csv", ["page", "page_answer", "current_ready_to_buy_links"], sorted(rtb_rows))

c = Counter(r[5] for r in link_rows)
print(json.dumps({"pages": len(pages), "non_200": sum(1 for s, _ in pages.values() if s != 200),
                  "amazon_buttons": len(link_rows), "pages_with_amazon": len({r[0] for r in link_rows}),
                  "link_kinds": c, "tags": Counter(r[6] for r in link_rows), "products": len(products),
                  "buying_guides": sum(1 for r in page_rows if r[2] == "buying-guide"),
                  "guides_with_table": sum(1 for r in page_rows if r[2] == "buying-guide" and r[10]),
                  "reference_pages_10plus_buttons": sum(1 for r in page_rows if r[2] == "reference" and r[8] >= 10),
                  "pages_with_img": sum(1 for r in page_rows if r[11]), "external_urls": len(external)}, indent=1))
