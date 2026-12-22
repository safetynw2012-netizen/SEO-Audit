# Independent review

Nothing in this folder is filled in yet. The public build is refused until it is.

## Why a second person has to do this

Every product fact in `data/` was read from Tork's US website through a web-search
relay, because the machine that built the site could not open torkglobal.com
directly. A search relay returns a summary of the page, and summaries of the same
page did not always agree. So each ledger entry is marked
`"method": "search-relay", "review": "pending-direct-check"`.

The reviewer must be someone other than the person or tool that entered the data.

## What to check

Work from `deliverables/evidence-ledger.csv` (one row per recorded statement) and
`deliverables/compatibility-matrix.csv` (one row per dispenser and refill pair).

1. Open `source_url` in a browser, on the **US / English** site.
2. Confirm the page says what `claim_recorded` says, for the article number named.
3. For compatibility rows, confirm the refill's article number appears in that
   dispenser's compatible-products list (or the dispenser's number in the refill's
   list). A matching system code on its own does not count.
4. If it matches, set that entry's `review` to `direct-verified` in `data/evidence.json`
   and add `"verified_on"` and `"verified_by"`.
5. If it does not match, do not edit the claim to fit. Remove the fact or the
   compatibility row in `scripts/seed-data.mjs`, re-run `node scripts/seed-data.mjs`,
   and note it in `deliverables/outstanding-issues.md`.
6. Work through the open questions in `deliverables/outstanding-issues.md`.
7. Run `npm test` and `npm run test:browser`. Both must pass.

Rows marked `one-side` in the compatibility matrix were seen on only one of the two
pages (dispenser page or refill page). Check those first.

## Recording approval

When every entry is `direct-verified`, run `node scripts/validate.mjs` to print the
current data hash blockers, then create `review/approval.json`:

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
