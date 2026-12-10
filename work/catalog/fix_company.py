#!/usr/bin/env python3
"""Rebuild applicant (company) for PDF-derived rows, validated against URL-backed rows."""
import json
import re

SRC = 'work/catalog/phuluc1.txt'
CAT = 'agrotech-truong-lam/assets/catalog.json'

# formulation code attached to a number, e.g. 5.8EC, 70WP, 18.76SC, 800WG
FORM = re.compile(r'\d[\d.]*\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', re.I)
NEWPAGE = re.compile(r'^===PAGE\s+\d+===$')
NEWID = re.compile(r'^\d{1,4}\s+\S')
CUE = re.compile(r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|Inc|Corporation|Company|Agrochemical|Chemical|Sciences|LifeScience|Ecotech|Global)', re.I)
SCOPE = re.compile(r'\S+/\S+')


def clean(s):
    return re.sub(r'\s+', ' ', s).strip()


def parse(text):
    out = []
    for ln in text.split('\n'):
        s = ln.strip()
        if not s or NEWPAGE.match(s) or re.fullmatch(r'\d{1,3}', s):
            continue
        out.append(s)
    return out


def extract(lines, start):
    # find cue on the name line, else look a couple lines ahead
    buf = None
    j = start
    look = 0
    while j < len(lines) and look < 3:
        m = CUE.search(lines[j])
        if m:
            buf = [lines[j][m.start():]]
            j += 1
            break
        # stop if we hit another product id
        if NEWID.match(lines[j]):
            return ''
        j += 1
        look += 1
    if buf is None:
        return ''
    while j < len(lines):
        nxt = lines[j]
        if FORM.search(nxt) or NEWID.match(nxt) or CUE.search(nxt):
            break
        if SCOPE.search(nxt):
            break
        buf.append(nxt)
        j += 1
    comp = clean(' '.join(buf))
    sm = SCOPE.search(comp)
    if sm:
        comp = comp[:sm.start()].strip()
    fm = FORM.search(comp)
    if fm:
        comp = comp[:fm.start()].strip()
    return comp


def main():
    lines = parse(open(SRC, encoding='utf-8').read())
    cat = json.load(open(CAT, encoding='utf-8'))

    # validate on ground truth
    gt = [x for x in cat if x.get('url', '').strip()]
    names = {x['name'] for x in gt}
    found = {}
    for idx, line in enumerate(lines):
        for nm in names:
            if nm not in found and line.startswith(nm):
                found[nm] = extract(lines, idx)

    ok = over = under = empty = 0
    ex = []
    for x in gt:
        p = found.get(x['name'], '')
        t = x['company'].strip()
        if not p:
            empty += 1
        elif p == t:
            ok += 1
        elif FORM.search(p) or SCOPE.search(p) or len(p) > len(t) + 5:
            over += 1
            if len(ex) < 8:
                ex.append(('OVER', x['name'], t, p))
        else:
            under += 1
            if len(ex) < 8:
                ex.append(('UNDER', x['name'], t, p))
    tot = len(gt)
    print(f'GT={tot} exact={ok} ({ok/tot:.1%}) over={over} under={under} empty={empty}')
    for k, nm, t, p in ex:
        print(f'  {k} {nm}\n    truth={t}\n    pred ={p}')


if __name__ == '__main__':
    main()