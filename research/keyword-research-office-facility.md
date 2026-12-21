# Keyword research: office, break room, restroom and janitorial supply site

Measured 20–21 December 2026. United States, Google search. 390 keywords with volume, cost per click and difficulty; 13 search results pages checked for who ranks.

Part 2 (competitor rankings, the long tail by brand and model number, and live results checks) is in `keyword-research-deep-dive.md`.

## Where the numbers come from

- **Volume, cost per click (CPC), difficulty:** Ubersuggest keyword database, US location. Volume and CPC are its Google figures; difficulty is its own 0–100 estimate of how hard page one is.
- **Google Ads Keyword Planner:** not used. No Google Ads account is connected to this workspace, and the Google Ads plugin failed to connect. The CPC column is the closest substitute available here.
- **Search Console and Bing Webmaster Tools:** both pulled for the last 30 days across every connected site. They only report queries your existing sites already appear for, and none of those sites is in this niche, so they add almost nothing (details in the last section).
- **Who ranks:** Ubersuggest's stored results pages, collected 7–19 November 2026. Click figures in that section are the tool's estimates.

Files: `office-facility-keywords-master.csv` (all 390 keywords, with segment, cluster and page type), `raw/` (the batches as pulled), `office-facility-autocomplete-phrases.csv` (3,560 Google autocomplete phrases, not measured for volume).

## Findings

1. **Office has the volume; restroom has the value and the openings.** Measured office demand is roughly ten times larger, but it is cheap (median CPC $1.91) and harder to rank for. Restroom keywords are small but advertisers pay more than twice as much per click (median $4.42), and 39 of the 153 measured are both cheap to rank for and expensive to buy. Office has 3 such keywords out of 111.
2. **The product searches are won by stores, not guides.** For all 8 product terms checked, the top organic result is a retailer or distributor page, and guides appear in only 3 of them (an Alsco article, a Zogics guide and a YouTube comparison). Many of those distributors are small sites (authority scores of 6 to 40 out of 100), which is why difficulty is low.
3. **Google answers first.** 12 of 13 results pages checked carry an AI Overview at or near the top, and 9 of 13 carry a shopping product block. Pure fact questions such as "printer paper size" (about 99,000 searches a month across 14 phrasings) are answered on the page and have almost no commercial value (CPC $0.20–$1.82).
4. **The questions a compatibility database answers are real but small.** Dispenser keys: 16 keywords, about 7,100 searches a month. How to open a dispenser: 8 keywords, about 3,750. Refills: 21 keywords, about 24,600 (mostly consumer hand soap). ADA and OSHA restroom rules: 13 keywords, about 9,800. Difficulty is mostly under 30, and the pages ranking today are videos, Reddit threads, PDFs and small stores.
5. **The site's own name terms are tiny.** "Restroom supplies" gets 140 searches a month, "breakroom supplies" 210, "office supplies checklist" 210. "Office supplies" gets 301,000 but people searching it want Staples, Office Depot or a nearby shop. Nobody will find this site by its category name; they will find it by a specific product, part or problem.
6. **Service terms carry the highest prices.** "Office coffee service" and "office coffee services" total 2,180 searches a month at about $28 a click; "office coffee machine rental" is $30.28 at difficulty 13. These are lead referrals, not Amazon sales, and the results are local providers.

## The four segments compared

| Segment | Keywords measured | Combined searches / month | Median CPC | Median difficulty | Keywords with CPC ≥ $5 | Keywords with difficulty ≤ 25 | Both |
|---|---:|---:|---:|---:|---:|---:|---:|
| Office | 111 | 2,931,110 | $1.91 | 32 | 16 | 30 | 3 |
| Janitorial | 74 | 370,260 | $1.96 | 27 | 17 | 36 | 9 |
| Restroom | 153 | 233,130 | $4.42 | 24 | 66 | 88 | 39 |
| Break room | 52 | 204,980 | $2.54 | 27 | 15 | 22 | 10 |

Combined searches double-count overlapping phrasings ("office chair" and "ergonomic office chair"), so read them as relative size, not reachable traffic. "Both" is the count of keywords that are at once valuable (CPC ≥ $5) and open (difficulty ≤ 25).

## Who ranks today

| Keyword | Searches / month | Top organic results (authority score) | Google's own blocks |
|---|---:|---|---|
| paper towel dispenser | 14,800 | Amazon (95), Bobrick (39), Janitors Supply Co (24), American Specialties (33), Choice Builder Solutions (16) | AI Overview, products ×2, video, images |
| multifold paper towels | 2,400 | GPack USA (6), CleanRite Supply (14), Economic.com (25), a YouTube "C-fold vs multifold" video | AI Overview, products ×3 |
| c fold paper towels | 1,900 | CleanRite Supply (14), Alsco "pros and cons" article (40), YouTube, Cantwell Cleary (19) | AI Overview, products ×3 |
| urinal screens | 3,600 | JaniSource (24), Staples (82), Zogics guide (39), Amazon best sellers (95) | AI Overview, products ×2 |
| xlerator hand dryer | 2,900 | Hand Dryers and More (24), a Shopify store (8), HandDryer.com (24), Hand Dryer Supply (16), Excel Dryer (44) | AI Overview, products |
| janitor cart | 2,900 | Sandy Trading (24), Lowe's (90), Office Depot (84), eBay (93), Quality Chemical (22) | products ×2, images |
| paper towel dispenser key | 1,600 | Amazon (95), Janitorial Superstore (22), DispenserKeys.com (19), YouTube | AI Overview, products |
| how to open a gojo soap dispenser | 1,000 | YouTube ×3, Reddit r/Custodians, a manual PDF, WebstaurantStore video | AI Overview, short videos |
| trash bag size chart | 590 | Amazon (95), Glad (64), Hefty (54), Champion Supply PDF (20), Orizon Bags (5), HEMC Bags (7) | images, AI Overview |
| best office coffee machine | 1,300 | Reddit (92), Coffeeness (50), Miller and Bean (14), Sur La Table (68), Amazon best sellers | AI Overview, products |
| copy paper | 27,100 | OfficeSupply.com (52), BulkOfficeSupply (41), ReStockIt (45), Costco (87), Best Buy (91), Amazon | products ×3, AI Overview |
| ada bathroom requirements | 5,400 | YouTube, Ferguson (61), ADAchecklist.org (37), WebstaurantStore (69), ICC code site (64), ADA.gov (70) | AI Overview |
| office coffee service | 880 | Aramark (36), The Coffee Corp (8), local providers, Community Coffee (51) | AI Overview, local map pack |

What this means for page design, as inference from the pattern above rather than something measured: to rank for a product term the page has to work like a category page (a filterable list of real products with specifications), which the planned compatibility database can generate. Article-style pages fit the how-to, key, sizing, comparison and "best" queries.

## Tier 1: restroom, janitorial and break room product terms that are open and valuable

Difficulty ≤ 25, at least 300 searches a month, CPC ≥ $3. 48 keywords, 103,220 combined searches a month.

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| paper towel dispenser | 14,800 | $5.82 | 21 |
| floor scrubber walk behind | 8,100 | $12.37 | 22 |
| walk behind floor scrubber | 6,600 | $14.43 | 19 |
| commercial vacuum | 5,400 | $3.46 | 22 |
| commercial trash can | 4,400 | $17.52 | 20 |
| commercial vacuum sanitaire | 4,400 | $5.20 | 20 |
| commercial vacuum cleaners | 4,400 | $4.30 | 20 |
| paper towel dispenser tork | 4,400 | $7.37 | 22 |
| urinal screens | 3,600 | $6.68 | 17 |
| janitor cart | 2,900 | $4.37 | 16 |
| auto paper towel dispenser | 2,900 | $4.10 | 22 |
| toilet paper dispenser | 2,900 | $7.31 | 25 |
| xlerator hand dryer | 2,900 | $34.81 | 12 |
| office snacks | 2,400 | $3.23 | 20 |
| multifold paper towels | 2,400 | $3.50 | 13 |
| trash can liners | 1,900 | $3.35 | 19 |
| georgia pacific paper towel dispenser | 1,900 | $8.28 | 19 |
| hand sanitizer dispenser purell | 1,900 | $4.90 | 22 |
| dyson airblade hand dryer | 1,900 | $17.75 | 23 |
| c fold paper towels | 1,900 | $4.06 | 18 |
| gojo soap dispenser | 1,900 | $11.56 | 19 |
| bulk paper towels | 1,600 | $3.45 | 21 |
| jumbo roll toilet paper | 1,600 | $3.16 | 20 |
| bobrick toilet paper dispenser | 1,300 | $10.76 | 21 |
| toilet seat covers and dispenser | 1,300 | $10.54 | 16 |
| hand dryer wall guard | 1,300 | $5.43 | 14 |
| hand sanitizer bulk | 1,300 | $6.55 | 24 |
| commercial toilet paper dispenser | 880 | $13.96 | 24 |
| toilet paper dispenser roll | 880 | $4.96 | 23 |
| office coffee | 720 | $10.56 | 16 |
| commercial office coffee machines | 590 | $10.77 | 16 |
| bathroom air freshener commercial | 590 | $5.38 | 14 |
| tork toilet paper dispenser | 590 | $12.78 | 25 |
| enmotion paper towels | 590 | $4.92 | 24 |
| georgia pacific paper towels | 590 | $6.71 | 24 |
| office coffee machine | 480 | $5.20 | 24 |
| commercial office coffee maker | 480 | $12.98 | 18 |
| disinfectant wipes bulk | 480 | $8.57 | 17 |
| commercial trash can with lid | 480 | $8.14 | 21 |
| sanitary napkin disposal bag | 480 | $4.03 | 19 |
| toilet paper dispenser georgia pacific | 480 | $7.60 | 24 |
| coreless toilet paper | 480 | $3.42 | 15 |
| office coffee maker | 390 | $4.02 | 21 |
| cheap bulk paper towels | 390 | $3.19 | 23 |
| wall mount hand sanitizer dispenser | 390 | $6.56 | 20 |
| keurig office coffee machine | 320 | $4.72 | 20 |
| jumbo roll toilet paper dispenser | 320 | $3.78 | 18 |
| hardwound paper towels | 320 | $3.47 | 13 |

## Tier 2: questions the compatibility database and calculators answer

### Dispenser keys

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| key for paper towel dispenser | 1,900 | $1.94 | 17 |
| paper towel dispenser key | 1,600 | $1.59 | 29 |
| key for toilet paper dispenser | 720 | $1.35 | 25 |
| how to open paper towel dispenser without key | 390 | $0.00 | 32 |
| georgia pacific paper towel dispenser key | 390 | $0.68 | 20 |
| san jamar paper towel dispenser key | 390 | $1.27 | 26 |
| tork paper towel dispenser key | 320 | $2.54 | 19 |
| paper towel dispenser key replacement | 260 | $1.08 | 29 |
| gojo soap dispenser key | 210 | $0.50 | 20 |
| kimberly clark paper towel dispenser key | 170 | $1.52 | 18 |
| universal paper towel dispenser key | 170 | $1.08 | 25 |
| bobrick paper towel dispenser key | 140 | $1.00 | 29 |
| cintas paper towel dispenser key | 140 | $0.85 | 25 |
| enmotion paper towel dispenser key | 110 | $0.97 | 27 |
| marathon paper towel dispenser key | 90 | $0.74 | 22 |
| scott paper towel dispenser key | 70 | $1.63 | 28 |

### How to open or refill a dispenser

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| how to open a gojo soap dispenser | 1,000 | $3.48 | 37 |
| how do you open a gojo soap dispenser | 880 | $0.00 | 6 |
| how to open paper towel dispenser | 590 | $0.00 | 32 |
| how to open paper towel dispenser without key | 390 | $0.00 | 32 |
| gojo soap dispenser open | 320 | $1.35 | 36 |
| how to open a kimberly clark paper towel dispenser | 260 | $0.00 | 32 |
| how to change a gojo soap dispenser | 170 | $7.83 | 26 |
| purell dispenser refill how to open | 140 | $0.00 | 27 |

### Refills and "what fits"

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| hand soap refill | 6,600 | $1.73 | 18 |
| foaming hand soap refill | 5,400 | $1.42 | 23 |
| foam hand soap refill | 4,400 | $1.71 | 31 |
| foam soap dispenser refill | 2,900 | $1.42 | 36 |
| dial hand soap refill | 1,300 | $1.54 | 25 |
| soap dispenser refill | 1,000 | $6.04 | 16 |
| gojo soap dispenser refill | 880 | $4.57 | 27 |
| scott paper towels for dispenser | 480 | $6.55 | 18 |
| purell soap dispenser refill | 320 | $6.52 | 24 |
| tork paper towel dispenser refill | 210 | $8.62 | 28 |
| cintas soap dispenser refill | 210 | $4.33 | 27 |
| soap dispenser refill bags | 210 | $8.46 | 24 |
| purell dispenser refill how to open | 140 | $0.00 | 27 |
| paper towel dispenser refill | 140 | $4.42 | 18 |
| georgia pacific paper towel dispenser refill | 140 | $4.23 | 16 |
| san jamar paper towel dispenser refill | 140 | $5.52 | 29 |
| hand soap dispenser refill | 140 | $3.99 | 23 |
| ecolab soap dispenser refill | 110 | $1.78 | 21 |
| purell dispenser refill | 110 | $17.70 | 21 |
| commercial soap dispenser refill | 110 | $7.10 | 30 |
| kimberly clark paper towel dispenser refill | 90 | $7.37 | 23 |
| enmotion paper towels 89460 | 90 | $4.05 | 16 |

### Paper towel and toilet paper types

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| multifold paper towels | 2,400 | $3.50 | 13 |
| c fold paper towels | 1,900 | $4.06 | 18 |
| multifold vs c fold | 140 | $0.00 | 11 |
| hardwound paper towels | 320 | $3.47 | 13 |
| types of paper towels | 170 | $1.34 | 27 |
| paper towel sizes | 480 | $1.26 | 18 |
| jumbo roll toilet paper | 1,600 | $3.16 | 20 |
| coreless toilet paper | 480 | $3.42 | 15 |
| coreless toilet paper dispenser | 110 | $17.75 | 16 |
| commercial toilet paper | 1,000 | $6.26 | 37 |
| commercial toilet paper rolls | 170 | $5.18 | 27 |
| bulk toilet paper | 2,900 | $4.22 | 27 |
| bulk paper towels | 1,600 | $3.45 | 21 |
| toilet paper calculator | 1,300 | $0.00 | 43 |
| how much toilet paper per person | 90 | $0.00 | 36 |

### ADA and OSHA

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| ada bathroom requirements | 5,400 | $8.22 | 35 |
| ada compliant toilet paper dispenser | 1,300 | $12.34 | 15 |
| osha restroom requirements | 880 | $1.05 | 58 |
| ada bathroom requirements pdf | 390 | $8.25 | 33 |
| ada toilet paper dispenser height | 390 | $12.17 | 18 |
| ada bathroom requirements commercial buildings | 260 | $6.85 | 25 |
| ada bathroom requirements residential | 260 | $7.54 | 36 |
| how many toilets per employee | 210 | $0.06 | 49 |
| commercial ada bathroom requirements | 210 | $7.48 | 36 |
| california ada bathroom requirements | 170 | $6.27 | 22 |
| ada bathroom requirements california | 140 | $5.62 | 21 |
| osha restroom requirements per employee | 110 | $0.02 | 53 |
| ada sanitary napkin disposal | 90 | $6.58 | 16 |

"ADA bathroom requirements" is held by Ferguson, ADA.gov and the code publisher. The product-specific versions ("ada compliant toilet paper dispenser", "ada toilet paper dispenser height") are open at difficulty 15–18 with CPC above $12.

### Trash bag and liner sizing

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| trash bags sizes | 8,100 | $1.24 | 46 |
| trash bag size chart | 590 | $1.13 | 17 |
| what size trash bag | 170 | $1.56 | 19 |
| commercial trash can size | 170 | $6.17 | 24 |
| simplehuman trash bag size chart | 110 | $2.81 | 37 |
| what size trash bag for 5 gallon bucket | 70 | $0.31 | 27 |
| what size trash bag for 35 quart can | 50 | $5.57 | 20 |
| what size trash bag for kitchen | 50 | $1.40 | 20 |
| what size trash bag for 32 gallon trash can | 40 | $1.39 | 17 |
| what size trash bag for 13 gallon can | 30 | $1.96 | 25 |
| what size trash bag for 32 gallon can | 30 | $1.80 | 24 |
| what size trash bag for 20 gallon can | 30 | $0.95 | 25 |
| what size trash bag for bathroom | 30 | $5.84 | 23 |
| trash can liners | 1,900 | $3.35 | 19 |
| 13 gallon trash bags | 18,100 | $1.15 | 23 |
| 55 gallon trash bags | 4,400 | $2.11 | 24 |

## Tier 3: break room

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| water cooler dispenser | 12,100 | $1.90 | 33 |
| coffee stirrers | 8,100 | $0.55 | 20 |
| water cooler dispenser bottleless | 8,100 | $3.54 | 28 |
| countertop water cooler dispenser | 6,600 | $2.08 | 19 |
| disposable coffee cups with lids | 4,400 | $0.97 | 23 |
| office coffee machines | 3,600 | $6.70 | 32 |
| office snacks | 2,400 | $3.23 | 20 |
| coffee station organizer | 2,400 | $0.80 | 28 |
| small office refrigerator | 1,900 | $1.22 | 28 |
| good office snacks | 1,600 | $3.19 | 25 |
| good office coffee machine | 1,600 | $5.60 | 34 |
| avalon bottom loading water cooler dispenser | 1,600 | $0.40 | 26 |
| best office coffee machine | 1,300 | $5.68 | 23 |
| best office coffee system | 1,300 | $4.57 | 22 |
| office coffee | 720 | $10.56 | 16 |
| commercial office coffee machines | 590 | $10.77 | 16 |
| office coffee bar | 590 | $2.44 | 31 |
| office coffee machine | 480 | $5.20 | 24 |
| commercial office coffee maker | 480 | $12.98 | 18 |
| office coffee maker | 390 | $4.02 | 21 |
| keurig office coffee machine | 320 | $4.72 | 20 |
| coffee creamer bulk | 320 | $2.54 | 20 |

Left out on purpose: K-Cup terms (40,500 for "k cups" and many brand variants) are household grocery searches, and "coffee station" (14,800) is mostly home décor and café names.

## Tier 4: office

Open office product terms (difficulty ≤ 30, at least 2,000 searches a month):

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| paper shredder | 49,500 | $0.84 | 30 |
| dry erase board markers | 40,500 | $1.01 | 27 |
| dry erase board with marker | 33,100 | $0.88 | 28 |
| printer paper | 33,100 | $1.36 | 24 |
| letter printer paper | 33,100 | $0.40 | 25 |
| copy paper | 27,100 | $2.25 | 28 |
| dry erase board | 27,100 | $1.30 | 22 |
| laminator with sheets | 27,100 | $0.80 | 30 |
| brother p touch label maker | 22,200 | $2.01 | 24 |
| envelopes 10 | 22,200 | $2.65 | 24 |
| brother label maker | 14,800 | $1.99 | 30 |
| magnet for dry erase board | 9,900 | $2.09 | 17 |
| file folders that hang | 9,900 | $0.69 | 28 |
| hanging file folders | 9,900 | $0.88 | 22 |
| brother p touch label printer | 8,100 | $3.05 | 28 |
| brother toner ink | 8,100 | $3.26 | 24 |
| shipping boxes corrugated | 8,100 | $12.60 | 22 |
| thermal label printer for shipping | 6,600 | $1.77 | 24 |
| where do i buy shipping boxes | 6,600 | $3.14 | 24 |
| large shipping boxes | 5,400 | $3.04 | 26 |
| bubble mailers poly | 5,400 | $3.73 | 24 |
| reams of copy paper | 4,400 | $1.52 | 30 |
| legal pads | 4,400 | $2.13 | 16 |
| 20lb copy paper | 2,400 | $1.91 | 22 |

Office terms to avoid at launch:

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| office chair | 201,000 | $3.15 | 32 |
| ergonomic office chair | 246,000 | $2.63 | 65 |
| standing desk | 135,000 | $5.36 | 69 |
| whiteboard | 135,000 | $1.89 | 80 |
| binders | 90,500 | $1.41 | 85 |
| envelopes | 110,000 | $5.10 | 86 |
| stapler | 40,500 | $2.18 | 73 |
| laminator | 33,100 | $2.92 | 71 |
| cardstock | 49,500 | $1.12 | 72 |
| label maker | 90,500 | $1.98 | 52 |
| shipping boxes | 49,500 | $6.21 | 61 |
| sticky notes | 60,500 | $1.34 | 51 |
| ink cartridges | 14,800 | $2.94 | 53 |
| toner cartridge | 5,400 | $6.90 | 50 |
| office supplies | 301,000 | $4.63 | 23 |

Most are very hard (difficulty 50–86) or mixed in meaning ("binders" and "whiteboard" include trading-card binders and online whiteboard software). "Office chair" and "office supplies" show low difficulty scores, but I did not check their results pages and would not trust those scores: they are among the most contested shopping terms there are.

Paper-size questions, for reference only:

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| printer paper size | 22,200 | $1.18 | 19 |
| what is the size of a printer paper | 14,800 | $0.51 | 23 |
| letter size printer paper | 12,100 | $0.82 | 27 |
| what size is printer paper | 9,900 | $0.20 | 20 |
| standard printer paper size | 9,900 | $0.58 | 26 |
| printer paper dimensions | 9,900 | $0.74 | 21 |
| what size is normal printer paper | 6,600 | $1.09 | 24 |
| what is standard printer paper size | 6,600 | $0.61 | 18 |

## Service and lead terms

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| office coffee machine rental | 170 | $30.28 | 13 |
| office coffee service | 880 | $28.44 | 24 |
| office coffee services | 1,300 | $28.28 | 27 |
| office water delivery | 390 | $21.24 | 41 |
| rent office coffee machine | 210 | $21.00 | 12 |
| office snacks delivered | 140 | $19.66 | 32 |
| paper shredder service | 14,800 | $7.49 | 47 |
| rent a floor scrubber | 6,600 | $2.11 | 28 |

## Highest cost per click

| Keyword | US searches / month | CPC | Difficulty (0–100) |
|---|---:|---:|---:|
| xlerator hand dryer | 2,900 | $34.81 | 12 |
| commercial hand dryer | 1,300 | $21.33 | 26 |
| coreless toilet paper dispenser | 110 | $17.75 | 16 |
| dyson airblade hand dryer | 1,900 | $17.75 | 23 |
| purell dispenser refill | 110 | $17.70 | 21 |
| commercial trash can | 4,400 | $17.52 | 20 |
| outdoor commercial trash can | 1,300 | $16.51 | 29 |
| breakroom supplies | 210 | $15.90 | 19 |
| restroom supplies | 140 | $15.67 | 27 |
| dyson hand dryer | 3,600 | $15.56 | 32 |
| walk behind floor scrubber | 6,600 | $14.43 | 19 |
| commercial toilet paper dispenser | 880 | $13.96 | 24 |
| tork multifold paper towels | 90 | $13.55 | 15 |
| hand dryer | 5,400 | $13.21 | 35 |
| office supplies for small business | 170 | $13.08 | 42 |
| commercial office coffee maker | 480 | $12.98 | 18 |
| tork toilet paper dispenser | 590 | $12.78 | 25 |
| pens bulk | 1,900 | $12.70 | 24 |
| shipping boxes corrugated | 8,100 | $12.60 | 22 |
| floor scrubber walk behind | 8,100 | $12.37 | 22 |
| ada compliant toilet paper dispenser | 1,300 | $12.34 | 15 |
| corrugated shipping boxes | 14,800 | $12.30 | 38 |
| ada toilet paper dispenser height | 390 | $12.17 | 18 |
| sanitary napkin disposal | 720 | $11.87 | 30 |
| tork paper towel dispenser | 3,600 | $11.82 | 26 |
| tork paper towels dispenser | 50 | $11.82 | 25 |
| gojo soap dispenser | 1,900 | $11.56 | 19 |
| tork paper towels | 1,300 | $11.54 | 26 |
| commercial soap dispenser wall mount | 480 | $11.17 | 35 |
| hand dryer bathroom | 2,400 | $11.03 | 36 |

High CPC here mostly marks commercial buyers of installed equipment (hand dryers, dispensers, commercial bins). Several of these products are sold through specialist dealers as well as Amazon.

## Recommended first pages, mapped to keywords

| # | Page | Type | Main keywords (searches / month) |
|---|---|---|---|
| 1 | Paper towel dispenser finder | Product table | paper towel dispenser (14,800), paper towel dispenser wall mount (8,100), auto / automatic paper towel dispenser (2,900 / 2,400), touchless (1,900) |
| 2 | Tork dispensers and what fits them | Brand compatibility | paper towel dispenser tork (4,400), tork paper towel dispenser (3,600), tork paper towels (1,300), tork toilet paper dispenser (590), tork key (320), tork refill (210) |
| 3 | Georgia-Pacific and enMotion | Brand compatibility | georgia pacific paper towel dispenser (1,900), enmotion paper towels (590), georgia pacific paper towels (590), GP key (390) |
| 4 | Kimberly-Clark and Scott | Brand compatibility | scott paper towels (4,400), kimberly clark paper towel dispenser (880), scott paper towels for dispenser (480), how to open (260) |
| 5 | Dispenser key guide | Reference | key for paper towel dispenser (1,900), paper towel dispenser key (1,600), key for toilet paper dispenser (720), 13 brand and replacement key terms (about 2,850 combined) |
| 6 | How to open a paper towel dispenser | How-to | how to open paper towel dispenser (590), without key (390), Kimberly-Clark (260) |
| 7 | Multifold vs C-fold vs hardwound | Comparison | multifold paper towels (2,400), c fold paper towels (1,900), hardwound (320), multifold vs c fold (140) |
| 8 | Toilet paper dispenser finder | Product table | toilet paper dispenser (2,900), commercial toilet paper dispenser (880), bobrick (1,300), jumbo roll toilet paper (1,600), coreless toilet paper (480) |
| 9 | ADA-compliant dispensers and mounting heights | Reference | ada compliant toilet paper dispenser (1,300), ada toilet paper dispenser height (390), ada sanitary napkin disposal (90) |
| 10 | GOJO and Purell dispensers: open, refill, match | Brand compatibility | gojo soap dispenser (1,900), hand sanitizer dispenser purell (1,900), how to open a gojo soap dispenser (1,000 + 880), gojo refill (880) |
| 11 | Soap dispenser refill matcher | Reference | soap dispenser refill (1,000), commercial soap dispenser (1,000), purell soap dispenser refill (320), hand sanitizer bulk (1,300) |
| 12 | Hand dryers | Product table | hand dryer (5,400), dyson hand dryer (3,600), xlerator hand dryer (2,900), commercial hand dryer (1,300), hand dryer wall guard (1,300) |
| 13 | Urinal screens | Product table | urinal screens (3,600), bathroom air freshener commercial (590) |
| 14 | Toilet seat covers and dispensers | Product table | toilet seat covers (22,200), disposable toilet seat covers (8,100), toilet seat covers and dispenser (1,300) |
| 15 | Commercial trash cans and liner sizing | Product table plus size chart | commercial trash can (4,400), trash can liners (1,900), trash bag size chart (590), outdoor commercial trash can (1,300) |
| 16 | Janitor carts, mop buckets and wringers | Product table | mop bucket (27,100), mop bucket and wringer (8,100), janitor cart (2,900), slippery when wet floor sign (5,400) |
| 17 | Commercial vacuums | Product table | commercial vacuum (5,400), commercial vacuum cleaners (4,400) |
| 18 | Office coffee machines | Buying guide | office coffee machines (3,600), best office coffee machine (1,300), best office coffee system (1,300), commercial office coffee machines (590) |
| 19 | Water coolers for offices | Product table | water cooler dispenser (12,100), bottleless (8,100), countertop (6,600) |
| 20 | Office snacks | Buying guide | office snacks (2,400), good office snacks (1,600) |
| 21 | Copy paper | Product table plus weight and size reference | copy paper (27,100), printer paper (33,100), reams of copy paper (4,400), 10 ream copy paper case (1,900) |
| 22 | Toilet paper and paper towel usage calculator | Calculator | toilet paper calculator (1,300), bulk toilet paper (2,900), bulk paper towels (1,600) |

Pages 1–17 are restroom and janitorial, which is where the open, valuable keywords are. Pages 18–21 are the best break room and office entries. The calculator is listed last because its keyword is harder than it looks (difficulty 43) and has no advertiser value on its own.

## What Search Console and Bing Webmaster showed

Search Console, last 30 days, every connected property, filtered to office, restroom, janitorial and break room words: 54 queries matched, several of them off-topic word matches such as "coffee plant". All had 0 clicks and 1–14 impressions. That is too little to say anything about demand.

Bing Webmaster, last 30 days: 383 queries across the connected sites, almost all about the sites' own topics. Four were in this niche, each with a single click: "what kind of paper towels are compatible with scott hard roll paper towel dispenser from the 1980s", "scott hard roll paper towels purple core", "h2 vs h3 paper towell" and "osha bathroom requirements". They are examples of how people phrase compatibility questions, nothing more.

## Limits

- Volumes are rounded monthly averages and do not show seasonality.
- Difficulty is one tool's estimate. The results-page check supports it for the restroom terms but covered only 13 keywords.
- 390 keywords is a sample. The 3,560 autocomplete phrases and most model-number searches (for example "enmotion paper towels 89460", 90 a month) are not measured; model-level demand is likely larger in total than it appears here, but that is not proven by this data.
- CPC measures what advertisers pay, which is a proxy for buyer value. It is not commission and says nothing about basket size.
