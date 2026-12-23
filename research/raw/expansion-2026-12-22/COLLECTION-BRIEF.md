# Expansion research brief (one brand per worker)

Context: a reference site lists, per commercial restroom dispenser model, the refills the
manufacturer names for it, plus keys, batteries, indicator lights, opening/loading steps and
manuals, each backed by the manufacturer's own documentation. We are deciding which brand to
add next. You research ONE brand and report facts only.

Use web search (and page fetch if it works; many manufacturer and retailer sites block
fetching, so search results are fine). Do not guess. If you cannot find something, say
"not found". Record the URL for every statement. Do not include any personal or project
details in searches. Spend at most about 25 searches.

Answer these four questions.

## 1. Manufacturer documentation (most important)
On the manufacturer's OWN website(s), is there per-model documentation for:
 a. which refills fit which dispenser (by model / SKU number, not just a family name)
 b. replacement key part numbers
 c. battery type and quantity
 d. indicator / LED light meanings
 e. troubleshooting steps
 f. opening and loading instructions
 g. installation / mounting (heights, templates)
 h. downloadable manuals or instruction sheets (PDF)
 i. replacement parts lists
 j. discontinued models and their successors
For each letter give: yes / partial / not found, one example URL, and one concrete example of
what it says (e.g. "model 59462A manual lists 4 D-cell batteries"). Note whether the pages are
reachable by search (indexed) and whether PDFs are public.

## 2. Model line-up
List the 6 to 10 dispenser models that look most widely sold in the US (model number, name,
product type) and, where the manufacturer states them, the refill SKUs for each with the URL.

## 3. Amazon availability
Search for the brand's dispensers, refills and keys on Amazon (queries like
"amazon <brand> <model>", "<refill SKU> amazon"). Report what search results show: are
dispensers listed? refills by the case? keys? Give listing titles and URLs as seen. Do NOT
treat any ASIN as verified; just report presence, pack size wording, and whether listings look
first-party, third-party or unavailable. Say plainly if search could not show Amazon results.

## 4. Search competition
For each query listed for your brand, report the top results you can see (domain, page type:
manufacturer / distributor / marketplace / video / forum / independent reference site) and
whether any result is a model-specific compatibility or troubleshooting reference (not a
product listing). Name any independent site that already does model-by-model lookup for this
brand.

## Output
Write a JSON file at the path given in your task with this shape, then reply with a 10-line
plain summary:
{
 "brand": "...",
 "manufacturer_domains": ["..."],
 "documentation": { "a_refill_compatibility": {"status":"yes|partial|not found","url":"...","example":"..."}, ... "j_discontinued_successors": {...} },
 "documentation_notes": "...",
 "models": [ {"model":"...","name":"...","type":"...","refills":[{"sku":"...","name":"...","source_url":"..."}],"source_url":"..."} ],
 "amazon": { "dispensers":"...", "refills":"...", "keys":"...", "examples":[{"title":"...","url":"..."}], "caveats":"..." },
 "competition": [ {"query":"...","results":[{"domain":"...","type":"...","note":"..."}],"reference_site_present":"yes|no|unclear"} ],
 "risks": ["..."],
 "searches_used": 0
}
