# Independent review

Nothing in this folder is filled in yet. The public build is refused until it is.

## Where the data stands

Every product fact in `data/` was read directly from Tork's US website
(`www.torkglobal.com/us/en/`) or from a manual that a Tork product page links to
(`tork-images.essity.com`). A dated copy of each page, guide and manual is stored in
`sources/tork/`. Each ledger entry holds the exact wording the fact rests on, and the
build checks that the wording is present in the stored copy. A fact whose wording is
not in the copy cannot be built into the site.

That check proves the wording exists in the source. It does not prove the wording was
read correctly, applied to the right article number, or summarised fairly. That is the
reviewer's job, and it has not been done: every entry is
`"review": "pending-independent-review"`.

The reviewer must be someone other than the person or tool that entered the data.

## What to check

Work from these files in `deliverables/`:

| File | One row per |
| --- | --- |
| `evidence-ledger.csv` | recorded statement, with its exact source wording |
| `compatibility-matrix.csv` | dispenser and refill pair |
| `source-snapshots.csv` | stored manufacturer page, guide or manual |
| `field-coverage.csv` | dispenser, showing which fields are filled or empty |
| `outstanding-issues.md` | open question |

1. Open `source_url` in a browser, on the **US / English** site. For a manual, open the
   PDF; `manual_linked_from` shows the product page that links to it.
2. Find `exact_wording_from_source`. The column `wording_found_in` says where to look:
   - `page-text`: the visible text of the page.
   - `product-record`: the product data the page is built from. The same value is
     visible on the page under Product specifications, Works with, Delivery details
     or Downloads. The stored line is a label plus the value, for example
     `Spec Height: 14.65 in` or `Works with: [290088]`.
   - `pdf-text`: the text layer of the manual.
3. Confirm that `claim_recorded`, and the sentence shown on the site, say no more than
   the wording supports, for the article number named.
4. Compatibility: on the dispenser's page, expand the full "Works with" list (the page
   shows the first eight until expanded) and confirm the refill's article number is
   there. Then confirm the dispenser's number is in the refill page's list. A matching
   system code on its own does not count.
5. Entries with a `note` deserve a closer look. One rests on a diagram, not a sentence.
6. If an entry is right, set its `review` to `independent-verified` in
   `data/evidence.json` and add `"verified_by"` and `"verified_on"`.
7. If it is not right, do not edit the claim to fit. Remove or correct the fact in
   `scripts/seed-data.mjs`, re-run `npm run seed`, and note it in
   `deliverables/outstanding-issues.md`. Re-running the seed resets review states, so
   correct the script first and review afterwards.
8. Work through the open questions in `deliverables/outstanding-issues.md`.
9. Run `npm test` and `npm run test:browser`. Both must pass.

If Tork has changed a page since the stored copy was taken, `npm run fetch:sources`
followed by `npm run seed` rebuilds the data from the current pages and fails on any
wording that is no longer present.

## Recording approval

When every entry is `independent-verified`, run `npm run validate` to print the
remaining blockers, then create `review/approval.json`:

```json
{
  "reviewer": "Name of the reviewer",
  "reviewer_is_independent": true,
  "reviewed_on": "YYYY-MM-DD",
  "data_sha256": "value of data_sha256 in dist/build.json from a preview build of the reviewed data",
  "notes": "Anything the publisher should know"
}
```

The hash ties the approval to the exact data that was reviewed. Any later change to a
file in `data/` invalidates it and the public build is refused again.

## Also needed before a public build

- Publisher name, contact email and the analytics service (placeholders on
  `/about/`, `/contact/` and `/privacy/`; the public build stops while any remain).
- Amazon: an Associates tag in `data/amazon.json`, and for each product a listing
  that a person has opened and matched on title, manufacturer article number and
  pack size. Until `links_active` is true and a product is `verified`, no link is
  rendered for it.
