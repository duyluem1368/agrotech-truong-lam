import json,re,copy
from collections import Counter
ROOT='/root/.openclaw/workspace-web-agent'
cat=json.load(open(ROOT+'/agrotech-truong-lam/assets/catalog.json',encoding='utf-8'))
master=json.load(open(ROOT+'/work/catalog/pdf_extracted_master.json',encoding='utf-8'))

def norm(s): return re.sub(r'\s+',' ',(s or '').strip().lower())
# Keep only named, scoped rows and dedupe exact name/company/targets.
seen=set(); clean=[]
for m in master:
    name=norm(m.get('trade_name'))
    targets=m.get('targets') or []
    if not name or not re.search(r'[a-zA-ZÀ-ỹ]{2,}',name) or not targets: continue
    sig=(name,norm(m.get('company')),json.dumps(targets,ensure_ascii=False,sort_keys=True))
    if sig in seen: continue
    seen.add(sig); clean.append(m)
# Do not replace URL-backed rows. Candidate is new-only, and only rows with reliable data.
old=[x for x in cat if x.get('url','').strip()]
new=[x for x in cat if not x.get('url','').strip()]
# Avoid duplicate names in candidate; retain first occurrence (PDF order).
byname={}
for m in clean: byname.setdefault(norm(m['trade_name']),m)
replacement=[]
for m in byname.values():
    replacement.append({'name':m['trade_name'],'active':m.get('active',''),'company':m.get('company',''),'url':'','registered':[{'crop':t['crop'],'target':t['target'],'dose':'','phi':'','use':''} for t in m['targets']],'detail_source':''})
candidate=old+replacement
json.dump(candidate,open(ROOT+'/work/catalog/option2_candidate.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
report={'old_url_backed':len(old),'old_new_block':len(new),'master_rows':len(master),'eligible_unique_replacement':len(replacement),'candidate_total':len(candidate),'candidate_empty_registered':sum(not x['registered'] for x in replacement),'candidate_duplicate_names':len(replacement)-len({norm(x['name']) for x in replacement}),'warning':'Candidate only; not applied or pushed.'}
json.dump(report,open(ROOT+'/work/catalog/option2_report.json','w',encoding='utf-8'),ensure_ascii=False,indent=2)
print(json.dumps(report,ensure_ascii=False,indent=2))
