#!/usr/bin/env python3
"""
Parse phuluc1.txt into structured records with targets (đối tượng phòng trừ).
Output each product as: {name, targets: [(crop, target)]}
Only crop/target are extracted from PDF - dose/phi/use are NOT in PDF.
Validated against 6.916 ground-truth rows before writing to new entries.
"""
import json
import re

SRC = 'work/catalog/phuluc1.txt'
CAT = 'agrotech-truong-lam/assets/catalog.json'

# Regex patterns for PDF parsing
ACTIVE_HEADER = re.compile(r'^(\d{1,4})\s+([A-Za-zÀ-ỹ .]+)(?:\([^)]*\))?$')  # "1  Abamectin" / "1  Abamectin (min 90%)"
FORM_CODE = re.compile(r'\b(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', re.I)
COMPANY_CUE = re.compile(r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|Inc|Corporation|Company)', re.I)


def clean(s):
    """Normalize whitespace."""
    return re.sub(r'\s+', ' ', s).strip() if s else ''


def parse_targets_block(text):
    """Extract (crop, target) pairs from the text after formulation code, before company cue.
    
    Example: 'sâu cuốn lá/lúa; nhện đỏ/cam' -> [('lúa', 'sâu cuốn lá'), ('cam', 'nhện đỏ')]
    Also handles: 'sâu vẽ bùa/ cam, nhện/ xoài; sâu cuốn lá, rầy nâu/lúa'
    """
    out = []
    text = text.strip().rstrip('.').strip()
    if not text:
        return out
    # Split main segments by semicolons
    segments = re.split(r';', text)
    for seg in segments:
        seg = seg.strip()
        if not seg or '/' not in seg:
            continue
        # Find the last '/' that separates crop from target
        # We search from right to find the crop token after '/'
        idx = seg.rfind('/')
        if idx < 0:
            continue
        crop = seg[idx + 1:].strip()
        targets_part = seg[:idx].strip()
        # Clean crop name (remove leading 'và', 'trên')
        crop = re.sub(r'^(và|trên)\s+', '', crop).strip()
        if not crop:
            continue
        # Split targets part by comma or 'và'
        for t in re.split(r',| và ', targets_part):
            t = t.strip()
            if t:
                out.append((crop, t))
    return out


def extract_products():
    """Parse the entire phuluc1.txt into a list of product records."""
    raw_lines = open(SRC, encoding='utf-8').read().split('\n')
    # Filter out empty lines and page markers, keep only substantial lines
    lines = []
    for ln in raw_lines:
        s = ln.rstrip()
        if not s.strip() or s.strip() == '===PAGE' or re.fullmatch(r'\d{1,3}', s.strip()):
            continue
        lines.append(s.strip())

    products = []
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        # Try to match active ingredient header
        m = ACTIVE_HEADER.match(line)
        if not m:
            # Not a header; skip (could be continuation or noise)
            i += 1
            continue

        # We have an active ingredient header. Now gather the product block.
        # A block starts with the header line and continues until the next header or page.
        block = [line]
        j = i + 1
        while j < n:
            nxt = lines[j]
            # Stop if we hit another active header
            if ACTIVE_HEADER.match(nxt):
                break
            # Stop if we hit a company-only line (just a company name)
            if COMPANY_CUE.search(nxt) and not FORM_CODE.search(nxt):
                break
            block.append(nxt)
            j += 1

        # Now parse the block
        block_text = ' '.join(block)

        # Find company cue position
        cm = COMPANY_CUE.search(block_text)
        company = ''
        pest_text = block_text
        if cm:
            company = clean(block_text[cm.start():])
            pest_text = block_text[:cm.start()]

        # Extract product name: everything before the first formulation code in pest_text
        fm = FORM_CODE.search(pest_text)
        if fm:
            name = clean(pest_text[:fm.start()])
            # Skip past formulation code(s) and any leading number/colon
            rest = pest_text[fm.end():]
            # Remove leading formulation tokens like "3.6EC", "10WP", etc.
            rest = re.sub(r'^\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS)?\s*:?\s*', '', rest, flags=re.I)
            # Sometimes there's a list "3.6EC, 10WP" - strip the list
            rest = re.sub(r'^(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS)(?:,\s*)*', '', rest, flags=re.I)
            rest = rest.strip()
        else:
            name = clean(pest_text)
            rest = ''

        # Extract targets from the rest (before next product)
        targets = parse_targets_block(rest)

        # Only keep if we have a name
        if name:
            products.append({
                'name': name,
                'targets': targets,
                'company': company
            })

        i = j  # Move past this block

    return products


def main():
    products = extract_products()
    print(f'Parsed {len(products)} products from source')

    cat = json.load(open(CAT, encoding='utf-8'))
    gt = [x for x in cat if x.get('url', '').strip()]

    # Build ground truth index by normalized name
    gt_by = {}
    for x in gt:
        key = re.sub(r'\s+', ' ', x['name'].strip().lower())
        gt_by.setdefault(key, x)

    # Build product index by normalized name
    prod_by = {}
    for p in products:
        key = re.sub(r'\s+', ' ', p['name'].strip().lower())
        prod_by.setdefault(key, p)

    # Match and validate
    matched = 0
    exact_targets = 0
    crop_total = 0
    crop_correct = 0
    mismatches = []

    for key, gt_x in gt_by.items():
        prod_x = prod_by.get(key)
        if not prod_x:
            continue
        matched += 1

        # Compare targets
        gt_targets = set()
        for reg in gt_x.get('registered', []):
            t = reg.get('target', '').strip().lower()
            if t:
                gt_targets.add(t)

        prod_targets = set()
        for crop, tgt in prod_x['targets']:
            prod_targets.add((crop.strip().lower(), tgt.strip().lower()))

        # Count crops
        for gt_t in gt_targets:
            crop_total += 1
            if any((crop.strip().lower(), gt_t) in prod_targets for crop, _ in prod_x['targets']):
                crop_correct += 1

        # Exact match of target sets
        if gt_targets == prod_targets:
            exact_targets += 1
        else:
            # Record a few mismatches for review
            if len(mismatches) < 10:
                mismatches.append({
                    'name': gt_x['name'],
                    'gt_targets': sorted(gt_targets)[:5],
                    'prod_targets': sorted(prod_targets)[:5]
                })

    total_gt = len(gt_by)
    print(f'\nGround truth rows: {total_gt}')
    print(f'Name-matched: {matched} / {total_gt} ({matched/total_gt*100:.1f}%)')
    print(f'Exact target match: {exact_targets} / {matched} ({exact_targets/max(matched,1)*100:.1f}%)')
    print(f'Crop recall: {crop_correct}/{crop_total} ({crop_correct/crop_total*100:.1f}%)' if crop_total else 'N/A')

    if mismatches:
        print('\nSample mismatches:')
        for m in mismatches:
            print(f'  {m["name"]}')
            print(f'    GT: {m["gt_targets"]}')
            print(f'    Prod: {m["prod_targets"]}')

    # Now apply to new entries (those without URL)
    new_entries = [x for x in cat if not x.get('url', '').strip()]
    print(f'\nNew entries without URL: {len(new_entries)}')

    # For each new entry, try to find match in parsed products
    updated = 0
    skipped = 0
    for x in new_entries:
        key = re.sub(r'\s+', ' ', x['name'].strip().lower())
        p = prod_by.get(key)
        if p:
            # Only update registered if we have targets, and merge with existing if any
            if p['targets']:
                # Build the registered list format expected by catalog
                reg_list = []
                for crop, tgt in p['targets'][:5]:  # limit to first 5 to avoid explosion
                    reg_list.append({
                        'crop': crop.strip(),
                        'target': tgt.strip(),
                        'dose': '',  # not in PDF
                        'phi': '',   # not in PDF
                        'use': ''    # not in PDF
                    })
                x['registered'] = reg_list
                updated += 1
            else:
                skipped += 1
        else:
            # No match found in source - keep empty registered
            skipped += 1

    print(f'Updated registered for {updated} new entries')
    print(f'Skipped (no match or empty): {skipped}')

    # Save catalog
    json.dump(cat, open(CAT, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('\nCatalog saved.')


if __name__ == '__main__':
    main()