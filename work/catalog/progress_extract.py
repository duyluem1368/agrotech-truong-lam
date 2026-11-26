import re,json
from pypdf import PdfReader
pdf='/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf'
r=PdfReader(pdf); rows=[]
# Candidate product entries: line starts with a non-numeric token and contains formulation; retain page/raw for audit.
pat=re.compile(r'^\s*([A-Za-zÀ-ỹĐđΩ][\wÀ-ỹĐđΩ’\-\s\.\(\)]+?)\s+((?:\d+(?:\.\d+)?\s*(?:EC|EW|WP|WG|SC|SL|GR|ME|SE|HN|OD|CS|FS|SG|DP|G))|(?:WP|EC|WG|SC|SL|GR|ME)\b)',re.I)
for pn,p in enumerate(r.pages,1):
 t=p.extract_text() or ''
 for line in t.splitlines():
  m=pat.match(line)
  if m and len(m.group(1).strip())>1:
   rows.append({'page':pn,'name_raw':(m.group(1)+' '+m.group(2)).strip(),'raw':line.strip()})
json.dump(rows,open('work/catalog/progress-candidates.json','w'),ensure_ascii=False,indent=2)
print('pages',len(r.pages),'candidate rows',len(rows),'pages_seen',len(set(x['page'] for x in rows)))
