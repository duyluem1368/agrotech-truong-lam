#!/usr/bin/env python3
"""
Robust parser for phuluc1.txt (Vietnamese pesticide registry appendix).

Goal: extract for each catalog item (without URL) the registered scope
(đối tượng phòng trừ) as a list of {crop,target,dose:'',phi:'',use:''}.

Design:
- The PDF is a linear stream of tokens. We reconstruct product entries by
  splitting on product-name+formulation boundaries.
- Each entry: name, forms[], raw_text (everything until next entry / active header).
- Company cue splits raw_text into (pest_text, company).
- pest_text is partitioned by formulation labels ("3.6EC:", "10WP:", ...) so
  multi-form products get per-form scopes.
- Validation against URL-backed rows with identical names before applying.
"""
import json
import re
import sys
from collections import defaultdict

SRC = 'work/catalog/phuluc1.txt'
CAT = 'agrotech-truong-lam/assets/catalog.json'

FORM_UNITS = r'(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)'
FORM_ATOM = re.compile(rf'\d+(?:[.,]\d+)?\s*{FORM_UNITS}\b', re.I)
# a leading list of forms like "3.6EC, 10WP"
FORM_LIST = re.compile(rf'^\s*\d+(?:[.,]\d+)?\s*{FORM_UNITS}(?:\s*[,/]\s*\d+(?:[.,]\d+)?\s*{FORM_UNITS})*\s*$', re.I)
NEWPAGE = re.compile(r'^===PAGE\s+\d+===$')
PAGENUM = re.compile(r'^\d{1,3}$')
# active-ingredient header: a number + a chemical-ish name, no formulation unit
ACTHEAD = re.compile(r'^(\d{1,4})\s+([A-ZÀ-Ỹ][^(]*)$')
CUE = re.compile(
    r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|'
    r'Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|'
    r'Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|'
    r'Inc|Corporation|Company|Agrochemical|Chemical|Sciences|LifeScience|Ecotech|Global)',
    re.I)


def clean(s):
    return re.sub(r'\s+', ' ', s or '').strip()


def split_targets(text):
    """'sâu cuốn lá/lúa; nhện đỏ/cam' -> [('lúa','sâu cuốn lá'),('cam','nhện đỏ')]"""
    out = []
    text = (text or '').strip().rstrip('.').strip()
    if not text:
        return out
    for seg in re.split(r';', text):
        seg = seg.strip()
        if not seg or '/' not in seg:
            continue
        idx = seg.rfind('/')
        crop = re.sub(r'^(và|trên)\s+', '', seg[idx + 1:].strip()).strip()
        target_part = seg[:idx].strip()
        if not crop or not target_part:
            continue
        for t in re.split(r',| và ', target_part):
            t = t.strip()
            if t:
                out.append((crop, t))
    return out


def split_forms(forms_text):
    return [clean(x) for x in re.findall(rf'\d+(?:[.,]\d+)?\s*{FORM_UNITS}', forms_text, re.I)]


def load_lines():
    out = []
    for ln in open(SRC, encoding='utf-8'):
        s = ln.rstrip()
        st = s.strip()
        if not st or NEWPAGE.match(st) or PAGENUM.match(st):
            continue
        out.append(st)
    return out


def looks_like_entry_start(line):
    """A line that begins a new product entry: has a form atom AND text before it."""
    m = FORM_ATOM.search(line)
    if not m:
        return False
    head = line[:m.start()].strip()
    if not head:
        return False
    if ACTHEAD.match(line) and not FORM_ATOM.search(line):
        return False
    # head should look like a trade name (letters), not a pure number/chemical
    if not re.search(r'[A-Za-zÀ-ỹ]', head):
        return False
    return True


def build_entries():
    lines = load_lines()
    # Merge into one stream but keep line boundaries to detect entry starts.
    entries = []
    cur = None
    for line in lines:
        if looks_like_entry_start(line):
            if cur:
                entries.append(cur)
            m = FORM_ATOM.search(line)
            head = line[:m.start()].strip()
            # leading forms list before the pest text
            rest = line[m.start():]
            cur = {'name': clean(head), 'forms_raw': '', 'text': rest}
        elif cur is not None:
            # continuation of current entry (pest text / company wrap)
            if ACTHEAD.match(line) and not FORM_ATOM.search(line):
                # new active-ingredient header ends current entry
                entries.append(cur)
                cur = None
            else:
                cur['text'] += ' ' + line
    if cur:
        entries.append(cur)

    # post-process: split name / leading form list / pest / company
    for e in entries:
        text = e['text']
        # leading form list at very start (e.g. "3.6EC, 10WP ...")
        fm = re.match(rf'^\s*(\d+(?:[.,]\d+)?\s*{FORM_UNITS}(?:\s*[,/]\s*\d+(?:[.,]\d+)?\s*{FORM_UNITS})*)(.*)$', text, re.I | re.S)
        lead_forms = []
        if fm:
            lead_forms = split_forms(fm.group(1))
            text = fm.group(2)
        e['lead_forms'] = lead_forms
        # company split
        cm = CUE.search(text)
        if cm:
            e['company'] = clean(text[cm.start():])
            e['pest_text'] = text[:cm.start()]
        else:
            e['company'] = ''
            e['pest_text'] = text
    return entries


def per_form_scopes(entry):
    """Return dict form->[(crop,target)] plus 'ANY' for unlabeled text."""
    pest = entry['pest_text']
    forms = entry['lead_forms'] or []
    # split by labeled form segments "3.6EC:" etc.
    labeled = list(re.finditer(rf'(\d+(?:[.,]\d+)?\s*{FORM_UNITS})\s*:', pest, re.I))
    result = {}
    if labeled:
        for k, mt in enumerate(labeled):
            form = clean(mt.group(1))
            start = mt.end()
            end = labeled[k + 1].start() if k + 1 < len(labeled) else len(pest)
            seg = pest[start:end]
            result.setdefault(form, []).extend(split_targets(seg))
        # text before first label (rare)
        pre = pest[:labeled[0].start()]
        if split_targets(pre):
            result.setdefault('ANY', []).extend(split_targets(pre))
    else:
        tg = split_targets(pest)
        if tg:
            if len(forms) == 1:
                result[forms[0]] = tg
            else:
                result['ANY'] = tg
    return result


def norm_name(s):
    s = clean(s).lower()
    s = s.replace('’', "'")
    return s


def main():
    entries = build_entries()
    print(f'entries parsed: {len(entries)}')

    cat = json.load(open(CAT, encoding='utf-8'))
    need = [x for x in cat if not x.get('url', '').strip()]
    gt = [x for x in cat if x.get('url', '').strip()]

    # index entries by normalized name
    by_name = defaultdict(list)
    for e in entries:
        by_name[norm_name(e['name'])].append(e)

    # ---- validation on ground truth ----
    gt_pairs_total = gt_pairs_hit = 0
    gt_rows_matched = 0
    gt_rows_exact = 0
    mismatch_samples = []
    for x in gt:
        key = norm_name(x['name'])
        # catalog name may include form; entry name excludes form -> match by prefix
        cands = [e for en, lst in by_name.items() if key.startswith(en) or en.startswith(key) for e in lst]
        if not cands:
            continue
        gt_rows_matched += 1
        truth = {(norm_name(c.get('crop', '')), norm_name(c.get('target', ''))) for c in x.get('registered', [])}
        # union of all candidate scopes
        pred = set()
        for e in cands:
            for form, tg in per_form_scopes(e).items():
                pred.update((norm_name(a), norm_name(b)) for a, b in tg)
        for p in truth:
            gt_pairs_total += 1
            if p in pred:
                gt_pairs_hit += 1
        if truth and truth <= pred:
            gt_rows_exact += 1
        elif len(mismatch_samples) < 8:
            mismatch_samples.append((x['name'], sorted(truth)[:4], sorted(pred)[:4]))
    print(f'GT rows matched by name: {gt_rows_matched}/{len(gt)}')
    if gt_pairs_total:
        print(f'GT pair recall: {gt_pairs_hit}/{gt_pairs_total} = {gt_pairs_hit/gt_pairs_total:.1%}')
    print(f'GT rows fully covered: {gt_rows_exact}/{gt_rows_matched}')
    for nm, t, p in mismatch_samples:
        print('  MISS', nm, '\n    truth', t, '\n    pred ', p)

    # ---- apply to needed rows (high confidence only) ----
    cand = []
    for x in need:
        key = norm_name(x['name'])
        cands = [e for en, lst in by_name.items() if key.startswith(en) or en.startswith(key) for e in lst]
        if not cands:
            continue
        # choose entry whose name is the longest prefix match
        cands.sort(key=lambda e: len(e['name']), reverse=True)
        e = cands[0]
        scopes = per_form_scopes(e)
        # build registered: only if every scope pair is well-formed
        reg = []
        ok = True
        for form, tg in scopes.items():
            if form == 'ANY':
                ok = False  # ambiguous form -> skip for safety
            for crop, target in tg:
                if not crop or not target:
                    ok = False
                reg.append({'crop': crop, 'target': target, 'dose': '', 'phi': '', 'use': ''})
        if ok and reg:
            cand.append({'name': x['name'], 'company': e['company'], 'registered': reg,
                         'forms': scopes})

    print(f'\nhigh-confidence candidates: {len(cand)} / {len(need)}')
    json.dump(cand, open('work/catalog/registered_candidates.json', 'w', encoding='utf-8'),
              ensure_ascii=False, indent=2)
    for c in cand[:8]:
        print('  ', c['name'], '->', [(r['crop'], r['target']) for r in c['registered']][:4])


if __name__ == '__main__':
    main()