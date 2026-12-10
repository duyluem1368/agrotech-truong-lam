#!/usr/bin/env python3
"""Parse phuluc1.txt into structured product records and validate vs ground truth.

Output record: {name, targets:[(crop,target)], company}
Only crop/target are in the PDF; dose/phi/use are NOT.
"""
import json
import re

SRC = 'work/catalog/phuluc1.txt'
CAT = 'agrotech-truong-lam/assets/catalog.json'

FORM = re.compile(r'\d[\d.]*\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', re.I)
NEWPAGE = re.compile(r'^===PAGE\s+\d+===$')
# active-ingredient header: "12  Abamectin" / "12 Abamectin (min 90%)"
ACTHEAD = re.compile(r'^(\d{1,4})\s+([A-ZÀ-Ỹ].*)$')
CUE = re.compile(r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|Inc|Corporation|Company|Agrochemical|Chemical|Sciences|LifeScience|Ecotech|Global)', re.I)


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def split_targets(text):
    """'sâu cuốn lá/lúa; nhện đỏ/cam' -> [('lúa','sâu cuốn lá'),('cam','nhện đỏ')]"""
    out = []
    text = text.strip().rstrip('.').strip()
    if not text:
        return out
    for seg in re.split(r';', text):
        seg = seg.strip()
        if not seg or '/' not in seg:
            continue
        # last '/' separates crop
        idx = seg.rfind('/')
        crop = seg[idx + 1:].strip()
        targets = seg[:idx].strip()
        crop = re.sub(r'^(và|trên)\s+', '', crop).strip()
        if not crop or not targets:
            continue
        for t in re.split(r',| và ', targets):
            t = t.strip()
            if t:
                out.append((crop, t))
    return out


def parse():
    raw = open(SRC, encoding='utf-8').read().split('\n')
    lines = []
    for ln in raw:
        s = ln.rstrip()
        if not s.strip() or NEWPAGE.match(s.strip()):
            continue
        if re.fullmatch(r'\d{1,3}', s.strip()):
            continue
        lines.append(s.strip())

    records = []
    i = 0
    n = len(lines)
    while i < n:
        line = lines[i]
        m = ACTHEAD.match(line)
        if m and not FORM.search(line):
            i += 1
            continue
        # a product line must contain a formulation code somewhere (name line)
        # gather the block until next product/active header
        block = [line]
        j = i + 1
        while j < n:
            nxt = lines[j]
            if ACTHEAD.match(nxt) and not FORM.search(nxt):
                break
            block.append(nxt)
            j += 1
        # parse block
        text = ' '.join(block)
        # company
        cm = CUE.search(text)
        company = ''
        pest_text = text
        if cm:
            company = clean(text[cm.start():])
            pest_text = text[:cm.start()]
        # name = up to first formulation code
        fm = FORM.search(pest_text)
        if fm:
            name = clean(pest_text[:fm.start()])
            rest = pest_text[fm.end():]
            # skip the formulation tokens themselves
            rest = re.sub(r'^[\d.,\s]*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', '', rest, flags=re.I)
            # if multiple forms "3.6EC, 10WP" -> strip leading form list
            rest = re.sub(r'^[\d.]+\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS)?\s*:?\s*', '', rest).strip()
        else:
            name = clean(pest_text)
            rest = ''
        targets = split_targets(rest)
        records.append({'name': name, 'targets': targets, 'company': company})
        i = j
    return records


def norm(s):
    return re.sub(r'\s+', ' ', s or '').strip().lower()


def main():
    recs = parse()
    print('parsed records:', len(recs))
    cat = json.load(open(CAT, encoding='utf-8'))
    gt = [x for x in cat if x.get('url', '').strip()]

    # index ground truth by normalized name
    gt_by = {}
    for x in gt:
        gt_by.setdefault(norm(x['name']), x)

    # build name index from records
    rec_by = {}
    for r in recs:
        rec_by.setdefault(norm(r['name']), r)

    matched = exact_name = 0
    crop_ok = crop_tot = 0
    examples = []
    for nm, x in gt_by.items():
        r = rec_by.get(nm)
        if not r:
            continue
        matched += 1
        truth = {(norm(c), norm(t)) for c in x['registered'] for t in [c.get('target', '')]}
        truth = {(norm(c.get('crop', '')), norm(c.get('target', ''))) for c in x['registered']}
        pred = {(norm(c), norm(t)) for c, t in r['targets']}
        if truth == pred:
            exact_name += 1
        # crop-level accuracy
        for pair in truth:
            crop_tot += 1
            if pair in pred:
                crop_ok += 1
        if len(examples) < 10 and truth != pred:
            examples.append((x['name'], sorted(truth), sorted(pred)))

    print(f'GT rows={len(gt)} name-matched={matched} exact-set={exact_name} ({exact_name/max(matched,1):.1%})')
    print(f'pair recall: {crop_ok}/{crop_tot} = {crop_ok/max(crop_tot,1):.1%}')
    for nm, t, p in examples:
        print('---', nm)
        print('  truth:', t[:6])
        print('  pred :', p[:6])


if __name__ == '__main__':
    main()