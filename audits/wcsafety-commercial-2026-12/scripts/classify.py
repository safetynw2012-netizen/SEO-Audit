import re
DEPTS=[
 ('Janitorial & Sanitation',r'rubbermaid|recycling|dehumidif|microfiber|trash|liner|toilet|towel|tissue|soap|mop|cleaner|cleaning|odoban|enzyme|sanitiz|disinfect|wipes|carpet|bucket|broom|spray-bottle|dispenser|baby-changing|hand-dryer|paper|janitor|custodial|vacuum|degreaser|bleach|floor-'),
 ('Tools & Jobsite',r'wrench|stud-?finder|drill|saw-|tool|jobsite|camera|security|knee-pad|kneepad|tape-measure|level|clamp|socket|multimeter|machine-skates|toughbox'),
 ('Gas Detection',r'bw-clip|bwc2|honeywell-bw|calibration-gas|chlorine-detector|oxygen-detector|ammonia-detector|fixed-gas|gas-detection|forensics|gas-(monitor|detector|leak)|4-gas|multi-?gas|h2s|single-gas|bump-test|gasdog|gas-alert|lel|oxygen-monitor|methane|radon'),
 ('Fire, Smoke & CO',r'smoke|carbon-monoxide|co-alarm|co-detector|fire-extinguish|fire-blanket|fire-escape|fire-|kidde|first-alert|smco|heat-detector|flammable'),
 ('Respiratory',r'saccharin|bitrex|fit-test|supplied-air|silica|5p71|3m-(2\d{3}|5\d{3}|6\d{3}|7\d{3}|8\d{3}|60\d{3}|fx|ff|hf|secure)|honeywell-north|north-7|msa-advantage|msa-gm|miller-lpr|organic-vapor|respirator|n95|n99|p100|kn95|r95|mask|cartridge|papr|filter|scba|dust-mask|asbestos|wildfire-smoke|6000-series|6500|7500|half-face|full-face|gerson|ff-400|secure-click|moldex'),
 ('Hearing',r'ear-?plug|ear-?muff|hearing|nrr|decibel|impact-sport|noise|howard-leight|earplug'),
 ('Eye & Face',r'wiley-x|bolle|anti-fog|safety-glass|goggle|face-shield|eyewear|eye-protection|eyewash|eye-wash|uvex|pyramex|sunglass|z87|welding-lens|lens'),
 ('Welding',r'weld|speedglas|jackson-safety-rebel|esab|miller-classic|lincoln|plasma|auto-darkening'),
 ('Head Protection',r'hard-?hat|helmet|bump-cap|head-protection'),
 ('Hand Protection',r'exam|glove|sleeve|cut-resist|nitrile|latex|ansi-isea-105|hand-protection|mechanics'),
 ('Foot Protection',r'boot|shoe|footwear|insole|sock|astm-f2413|metatarsal|toe|superfeet|slip-resistant|overshoe'),
 ('Hi-Vis & Workwear',r'ergo|back-support|hi-?vis|high-visib|vest|rain-gear|jacket|hoodie|sweatshirt|coverall|apparel|workwear|heated|ansi-107|class-[23]|bib|cooling|kneepad|knee-pad'),
 ('Fall Protection',r'rope-grab|dbi-sala|tripod|microloc|harness|lanyard|lifeline|fall-|anchor|srl|guardrail|ladder|scaffold|roof'),
 ('First Aid & Emergency',r'bandage|gauze|wound|cpr|radio|weather|power-station|generator|first-aid|emergency|72-hour|trauma|burn|aed|survival|kit|bleed|tourniquet|pet-first'),
 ('Material Handling',r'conveyor|pallet|hand-truck|dolly|cart|lift|hoist|forklift|cargo|ratchet|strap|tie-down|dock|caster'),
 ('Lighting & Electrical',r'flashlight|headlamp|light|lamp|extension-cord|electric|voltage|gfci|arc-flash|lockout|tagout|loto|cord'),
 ('Facility & Spill',r'spill|absorbent|cabinet|storage|mat|stair|tread|sign|tape|barrier|cone|wash|shower|safety-can|drum|containment|janitorial|bollard'),
]
PT2D={'Safety Glasses':'Eye & Face','Face Shields':'Eye & Face','Safety Goggles':'Eye & Face','Disposable Respirator':'Respiratory','Respirator Cartridges':'Respiratory','Respirator Filter':'Respiratory','Respirator Cartridge':'Respiratory','Ear Plugs':'Hearing','Earmuffs':'Hearing','Ear Muffs':'Hearing','Earplug Dispenser':'Hearing','Disposable Earplugs':'Hearing','Banded Earplugs':'Hearing','Reusable Earplugs':'Hearing','Lanyard':'Fall Protection','Self-Retracting Lifelines':'Fall Protection','Full Body Harnesses':'Fall Protection','Ladder':'Fall Protection','Safety Footwear':'Foot Protection','Cut-Resistant Gloves':'Hand Protection','Cut Resistant Gloves':'Hand Protection','Nitrile Gloves':'Hand Protection','Latex Gloves':'Hand Protection','Impact-Resistant Gloves':'Hand Protection','Safety Gloves':'Hand Protection','Hard Hat':'Head Protection','Safety Helmet':'Head Protection','Carbon Monoxide Alarm':'Fire, Smoke & CO','Fire Extinguisher':'Fire, Smoke & CO','Cargo Control':'Material Handling','Hand Truck':'Material Handling','Utility Cart':'Material Handling','Eyewash Station':'Facility & Spill','Welding Helmet':'Welding','Gas Detectors':'Gas Detection','Hi-Vis Shirt':'Hi-Vis & Workwear','72 Hour Kit':'First Aid & Emergency','Pet First Aid':'First Aid & Emergency','Workplace First Aid Kit':'First Aid & Emergency'}
STRONG=[('Respiratory',r'n95|kn95|n99|p100|respirator|dust-mask'),('Hand Protection',r'glove'),('First Aid & Emergency',r'emergency-kit|first-aid'),('Hearing',r'ear-?plug|ear-?muff|earplug|earmuff|-nrr|nrr-|decibel|hearing-protect|impact-sport|howard-leight|noise-level|plugstation|battleplugs')]
def dept(url,title='',ptype=''):
    if ptype in PT2D: return PT2D[ptype]
    s=(url.split('/')[-1]+'-'+re.sub(r'[^a-z0-9]+','-',(title or '').lower()))
    for d,p in STRONG:
        if re.search(p,url.split('/')[-1]): return d
    for d,p in DEPTS:
        if re.search(p,s): return d
    pt=(ptype or '').lower()
    for d,p in DEPTS:
        if pt and re.search(p,re.sub(r'[^a-z0-9]+','-',pt)): return d
    return 'General / Site'
def category(url,title='',ptype=''):
    if ptype: return ptype
    slug=url.rstrip('/').split('/')[-1]
    s=re.sub(r'^(best|top|how-to|what-is|why|do|does|are|is|can)-','',slug)
    s=re.sub(r'-(20\d\d|review|ranked|compared|guide|explained|chart|for-.*|vs-.*)$','',s)
    return s[:60]
def ctype(url,title=''):
    slug=url.rstrip('/').split('/')[-1]; t=(title or '').lower()
    if url.startswith('/products/'): return 'Product page'
    if url.startswith('/collections/'): return 'Collection page'
    if url.startswith('/pages/') or url in ('/','/agents.md') or url.startswith('/blogs/news'): return 'Site / informational page'
    if re.search(r'calculator',slug): return 'Calculator'
    if re.search(r'replacement-parts|-parts$|spare-parts|parts-list',slug): return 'Replacement parts'
    if '-vs-' in slug or ('compared' in slug and 'best' not in slug): return 'Product comparison'
    if url.startswith('/blogs/product-reviews/'): return 'Individual product review'
    if re.match(r'(best|top|highest|cheapest|most)-',slug) or 'ranked' in slug: return 'Best-of buying guide'
    if url.startswith('/blogs/how-to-guide/') or slug.startswith('how-to'): return 'How-to guide'
    if re.search(r'osha|ansi|astm|nfpa|niosh|cfr|msha|regulation|requirement|standard|compliance|code|law|rule|1910|1926|z87|z89|en-?166|csa',slug): return 'Regulatory reference'
    if url.startswith('/blogs/reference/'): return 'Technical reference'
    if url.startswith('/blogs/guides/'):
        if re.search(r'selection|choose|choosing|buying|guide',slug): return 'Selection / buying guide'
        return 'Technical reference'
    return 'Other'
def intent(ct):
    return {'Best-of buying guide':'Commercial investigation','Product comparison':'Commercial investigation','Individual product review':'Commercial investigation','Selection / buying guide':'Commercial investigation','Product page':'Transactional','Collection page':'Transactional','Replacement parts':'Transactional','Calculator':'Informational (tool)','How-to guide':'Informational','Technical reference':'Informational','Regulatory reference':'Informational (compliance)'}.get(ct,'Navigational / utility')
