# safetynw.com — fix work order and data

Companion to `audits/safetynw-com-2026-12-16.md`. The site's source is
not in this repository, so nothing here is applied to the live site.
These files are the worklists and the acceptance checks for whoever
makes the changes in the site build.

## Files

| File | Rows | Use |
| --- | --- | --- |
| `data/respiratory-ready-to-buy-proposed.csv` | 18 | Proposed per-page "Ready to buy?" links for the respiratory section (audit 3.1). Three rows are marked HARD RULE. |
| `data/ready-to-buy-current.csv` | 66 | What every reference page shows today, next to the page's own answer text. Use it to write per-page lists for the other ten sections. |
| `data/amazon-products.csv` | 297 | One row per product, most-placed first, with an empty `asin_TO_FILL` column (audit 3.3). |
| `data/amazon-links.csv` | 710 | Every Amazon button: page, placement (`pick`, `box`, `home`), product, tag, search query, current URL. |
| `data/pages.csv` | 121 | Every page: type, status, title, canonical check, button, pick, table and image counts. |
| `data/external-links.csv` | 450 | Every external source URL and how many pages link to it (audit 3.8). Not status-checked. |
| `tools/extract.py` | — | Re-crawls the sitemap and regenerates the generated CSVs above. Standard library only. |

`respiratory-ready-to-buy-proposed.csv` is hand-written and is not
overwritten by the script.

## Work order

Do these in order. Each has a check that `tools/extract.py` or a text
search can confirm after deploy.

### 1. Per-page "Ready to buy?" links (audit 3.1) — do first

- Change the `best-link` block from a per-section list to a per-page
  list. Default to **no block** when a page has no list, never to the
  whole section.
- Apply the three HARD RULE rows now:
  - `/respiratory/two-pack-paint-respirator/`: remove the FFP3, powered
    and reusable guide links.
  - `/respiratory/respirator-for-beards/`: keep only the powered
    respirator guide.
  - `/respiratory/spray-painting-mask/`: remove the FFP3 guide link.
- Have the remaining 15 rows confirmed by the person responsible for
  respiratory content before applying them.
- Add a build check: a page can declare product classes it rules out
  (for example `filtering`, `tight-fitting`), each buying guide declares
  its class, and the build fails if a page links a guide in a class it
  rules out. This stops the same fault returning with new pages.

**Check:** in `data/pages.csv`, the `ready_to_buy_links` column for the
three pages above no longer contains `best-ffp3-mask`.

### 2. Amazon tracking ID (audit 3.2) — owner action

- In Amazon Associates UK, confirm whether `safetynw04-20` is a
  tracking ID on the UK account and whether a test click is recorded.
- If not, replace it with the UK ID in the one place the build sets it.

**Check:** the `tags` line printed by `extract.py` shows a single tag,
and it is the one Amazon UK reports clicks against.

### 2a. Consent handler: clear the GA disable flag on accept (audit 4)

- In the consent click handler, change
  `if (c === 'yes') { start(); return; }` to
  `if (c === 'yes') { window['ga-disable-' + GA4_ID] = false; start(); return; }`.
- In GA4 Admin, register `placement` as an event-scoped custom
  dimension (owner action; the site already sends it).

**Check:** on any page, click Reject, then "Cookie settings", then
Accept. In the browser console `window['ga-disable-G-VH40CKQGX2']` is
`false` and a request to `google-analytics.com/g/collect` appears.

### 3. Direct product links (audit 3.3)

- Add an optional `asin` field to the product data. Render
  `https://www.amazon.co.uk/dp/<ASIN>?tag=<tag>` when present and the
  current search link when absent.
- Fill `asin_TO_FILL` in `data/amazon-products.csv`, buying-guide picks
  first. Record an ASIN only after matching the listing's model number
  and stated certification to the page; put the listing title in
  `amazon_title_checked_TO_FILL` as the record of that check.
- Leave the field empty for products not sold on amazon.co.uk and
  consider removing the button for those.

**Check:** `link_kinds` printed by `extract.py` shows `product` rising
and `search` falling; no `other`.

### 4. Fewer buttons above the explanation (audit 3.4)

- On reference pages, show at most four products in the top "What to
  buy" box. Move the rest below the explanation or replace them with a
  link to the matching buying guide.

**Check:** `reference_pages_10plus_buttons` printed by `extract.py` is
0 (it is 18 today).

### 5. Comparison tables (audit 3.5)

- Generate a table on each buying guide from the existing pick fields:
  model, certified standard and class, key distinguishing attributes,
  best for.

**Check:** `guides_with_table` equals `buying_guides` (6 of 38 today).

### 6. Maker evidence links (audit 3.6)

- For the 8 guides and 48 picks listed in the audit, link each pick's
  "Certified to" line to the maker's own page or datasheet. Remove any
  pick for which no maker source can be found, since the disclosure
  page says such products are not listed.

### 7. Reviewer and images (audit 3.7) — owner decision

- Name a qualified reviewer for the respiratory, ladders and fire
  sections and show the name and review date on those pages.
- Add original or licensed images and an `og:image` per page.

### 8. External links (audit 3.8)

- Status-check every URL in `data/external-links.csv` from an
  unrestricted network. Start with the 72 legislation.gov.uk URLs, the
  GOV.UK URLs and the manufacturer PDFs.

## Re-running the checks

```
python3 fixes/safetynw-com/tools/extract.py /tmp/snw-work fixes/safetynw-com/data
```

The first argument is an empty directory used as a page cache; delete
it to force a fresh crawl. The script prints the summary counts quoted
in the audit's verification table.

## Not included

- ASINs. amazon.co.uk could not be reached from the audit environment
  and none were guessed.
- The owner's `SafetyNW-UK-Affiliate-Audit.html` and
  `SafetyNW-Claude-Work-Order.md`. They were referred to but not
  supplied. If that work order differs from this one, treat it as the
  owner's instruction and this file as the verified data behind it.
