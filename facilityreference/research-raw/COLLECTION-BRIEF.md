# Evidence-gathering brief (Tork, US market)

You are collecting MANUFACTURER evidence for a dispenser/refill compatibility database.
The only acceptable source is Tork's own US site: URLs beginning https://www.torkglobal.com/us/en/ (case-insensitive "US").
Pages for other countries (gb, ca, nz, au, ie, ae, za ...) use different article numbers: IGNORE them completely, do not record anything from them.

## How to work
- Use the WebSearch tool with `allowed_domains: ["torkglobal.com"]` and `mode: "standard"`. You cannot open pages directly (the host is blocked); the search tool's result text is the only view of the page you get.
- One product per query works best: put the article number and the product name in the query, e.g. `Tork Matic Paper Hand Towel Roll Dispenser White H1 5510202 "works with" refills units per case`.
- Record a fact ONLY if the search result attributes it to a /us/en/ page. Never fill anything from your own memory or from what "should" be true. Never infer compatibility from a system letter (H1, S4 ...): a refill is compatible with a dispenser only if a US page lists that article number against that dispenser (either the dispenser page's "Works with" list or the refill page's compatible-dispenser list).
- If a result is hedged, contradictory, or you could not find something, leave the field null/empty and add a line to `not_found` or `conflicts`.
- Budget: at most 30 searches. Stop when the listed targets are covered.

## Output
Write ONE JSON file (path given in your task) with this shape, then reply with a 5-line summary only (counts + anything surprising). Valid JSON, no comments.

{
  "dispensers": [{
    "article": "", "name": "", "url": "", "color": "", "system_code_on_page": "",
    "works_with": [{"article": "", "name": "", "source_url": ""}],
    "replaces": [{"article": "", "source_url": ""}],
    "replaced_by": {"article": "", "source_url": ""} ,
    "discontinued": null,
    "battery": {"text": "", "source_url": ""},
    "power_accessory": {"text": "", "source_url": ""},
    "capacity": {"text": "", "source_url": ""},
    "dimensions": {"text": "", "source_url": ""},
    "mounting": {"text": "", "source_url": ""},
    "lock_or_key": {"text": "", "source_url": ""},
    "indicator": {"text": "", "source_url": ""},
    "documents": [{"title": "", "url": ""}],
    "notes": ""
  }],
  "refills": [{
    "article": "", "name": "", "url": "", "system_code_on_page": "",
    "units_per_case": null, "unit_label": "rolls|packs|bottles",
    "per_unit": {"text": "e.g. 700 ft per roll / 884 towels / 1 L bottle / 2500 doses", "source_url": ""},
    "ply": null,
    "works_with_dispensers": [{"article": "", "name": "", "source_url": ""}],
    "notes": ""
  }],
  "guides": [{
    "url": "", "title": "",
    "facts": [{"topic": "opening|loading|key|battery|indicator_light|troubleshooting|installation|mounting_height|cleaning", "applies_to": "which dispenser type/model the page says this applies to", "text": "close paraphrase or quote of what the page says"}]
  }],
  "accessories": [{"article": "", "name": "", "url": "", "text": "", "compatible_with": [""]}],
  "conflicts": [""],
  "not_found": [""]
}

Use null or omit a field when there is no evidence. Each `source_url` must be the /us/en/ page the fact came from.
