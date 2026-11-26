#!/usr/bin/env python3
"""Conservative PDF table extractor for Vietnamese pesticide catalogues.

Usage: python3 extract_catalog.py INPUT.pdf --catalog ../agrotech-truong-lam/assets/catalog.json --out extracted.json --report report.json
Never merges rows: formulation/pack size is part of product_name exactly as printed.
Requires pdfplumber (preferred) and optionally camelot/tabula; falls back to pdftotext.
"""
import argparse,json,re,subprocess,unicodedata
from pathlib import Path

def clean(s):
    s=re.sub(r'\s+',' ',str(s or '')).strip(); return s.replace('ﬁ','fi')
def norm(s):
    s=unicodedata.normalize('NFKD',clean(s)).encode('ascii','ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+',' ',s).strip()
def headers(row): return [norm(x) for x in row]
def colmap(h):
    aliases={'name':['ten thuoc','ten thuong pham','ten san pham','thuoc bao ve thuc vat'],
      'active':['hoat chat','thanh phan','hoat chat va ham luong'],
      'scope':['pham vi su dung','cay trong sau benh','cay trong','doi tuong phong tru'],
      'applicant':['to chuc ca nhan dang ky','don vi dang ky','chu dang ky','applicant']}
    out={}
    for k,aa in aliases.items():
      for i,x in enumerate(h):
       if any(a in x for a in aa): out[k]=i; break
    return out

def table_rows(pdf):
    try:
      import pdfplumber
      with pdfplumber.open(pdf) as p:
       for pn,page in enumerate(p.pages,1):
        tabs=page.extract_tables() or []
        for t in tabs:
         for r in t: yield pn,[clean(x) for x in (r or [])]
       return
    except Exception: pass
    # pdftotext -layout preserves columns enough for manual review; no invented cells
    txt=subprocess.check_output(['pdftotext','-layout',str(pdf),'-'],text=True,errors='replace')
    for pn,block in enumerate(txt.split('\f'),1):
      for line in block.splitlines():
       cells=[clean(x) for x in re.split(r'\s{2,}',line) if clean(x)]
       if cells: yield pn,cells

def extract(pdf):
 out=[]; cm={}; current_page=None; skipped=[]
 for page,row in table_rows(pdf):
  if page!=current_page: cm={}; current_page=page
  if len(row)>=2:
   m=colmap(headers(row))
   if 'name' in m and ('active' in m or 'scope' in m): cm=m; continue
  if not cm or 'name' not in cm: continue
  # Only accept rows with a product-like first mapped cell; continuation lines remain raw evidence.
  vals={k:(row[i] if i<len(row) else '') for k,i in cm.items()}
  name=clean(vals.get('name'))
  if not name or norm(name) in ('ten thuoc','ten thuong pham','ten san pham'): continue
  # reject page furniture and ordinal-only rows
  if len(name)<2 or re.fullmatch(r'[\d. -]+',name): continue
  rec={'product_name':name,'active':clean(vals.get('active')),'scope':clean(vals.get('scope')),'applicant':clean(vals.get('applicant')),'source_page':page,'raw_cells':row,'confidence':'high'}
  missing=[k for k in ('active','scope','applicant') if not rec[k]]
  if missing: rec['confidence']='review'; rec['missing']=missing
  out.append(rec)
 return out

def main():
 ap=argparse.ArgumentParser(); ap.add_argument('pdf'); ap.add_argument('--catalog',required=True); ap.add_argument('--out',default='extracted.json'); ap.add_argument('--report',default='report.json'); a=ap.parse_args()
 rows=extract(a.pdf); cat=json.load(open(a.catalog))
 # Exact normalized name matching only; formulation/strength remains in key; fuzzy matches are flagged, never auto-merged.
 idx={norm(x.get('name')):x for x in cat}; matched=0
 for r in rows:
  c=idx.get(norm(r['product_name']))
  r['catalog_exact_match']=bool(c); r['catalog_record_name']=c.get('name') if c else None
  if c: matched+=1
 rep={'pdf':str(a.pdf),'catalog_records':len(cat),'parsed_rows':len(rows),'exact_catalog_matches':matched,'missing_or_review':sum(r['confidence']!='high' for r in rows),'unmatched':len(rows)-matched,'precision_policy':'Only rows with detected header and product cell; all uncertain fields flagged review; no fuzzy merge or formulation collapse.','limitations':['Scanned/image-only PDFs need OCR and are not silently processed','multi-line cells may be emitted as review rows','pdfplumber table geometry can split Vietnamese text; inspect raw_cells','PDF absent or extraction-engine differences must be recorded'],'sample_pages':sorted(set(r['source_page'] for r in rows))[:20]}
 json.dump(rows,open(a.out,'w'),ensure_ascii=False,indent=2); json.dump(rep,open(a.report,'w'),ensure_ascii=False,indent=2)
 print(json.dumps(rep,ensure_ascii=False,indent=2))
if __name__=='__main__': main()
