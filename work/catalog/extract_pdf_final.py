#!/usr/bin/env python3
"""
Final extraction from PDF with correct column handling.
Handles both 3-col and 5-col table structures.
Extracts: active_ingredient, trade_name, scope (parsed to crop/target), company
"""
import pdfplumber, re, json

PDF_PATH = "/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf"
OUTPUT_FILE = "work/catalog/pdf_extracted_final.json"

FORM_CODE = re.compile(r'\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', re.I)
COMPANY_CUE = re.compile(r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|Inc|Corporation|Company)', re.I)

def clean(s):
    if not s: return ""
    return re.sub(r'\s+', ' ', s).strip()

def parse_scope(text):
    """Parse scope text into list of {crop, target, formulation}"""
    text = clean(text)
    if not text:
        return []
    
    # Split by formulation labels like "3.6EC:", "10WP:"
    parts = re.split(r'(\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\s*:)', text, flags=re.I)
    
    result = []
    current_form = None
    
    for part in parts:
        part = clean(part)
        if not part:
            continue
        if re.match(r'\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\s*$', part, re.I):
            current_form = part.upper().replace(' ', '')
            continue
        
        # Parse target/crop pairs
        for seg in re.split(r';', part):
            seg = seg.strip()
            if not seg or '/' not in seg:
                continue
            idx = seg.rfind('/')
            if idx < 0:
                continue
            crop = seg[idx + 1:].strip()
            targets_part = seg[:idx].strip()
            crop = re.sub(r'^(và|trên)\s+', '', crop).strip()
            if not crop or not targets_part:
                continue
            for t in re.split(r',| và ', targets_part):
                t = t.strip()
                if t:
                    result.append({
                        'formulation': current_form,
                        'crop': crop,
                        'target': t
                    })
    return result

def extract_all():
    products = []
    current_product = None
    current_active = ""
    
    with pdfplumber.open(PDF_PATH) as pdf:
        print(f"Total pages: {len(pdf.pages)}")
        
        for page_num, page in enumerate(pdf.pages):
            tables = page.extract_tables()
            if not tables:
                continue
            
            for table in tables:
                for row in table:
                    if not row:
                        continue
                    
                    # Normalize
                    row = [clean(cell) if cell else "" for cell in row]
                    
                    # Skip headers/section titles
                    joined = " ".join(row)
                    if any(h in joined for h in ['TT', 'HOẠT CHẤT', 'TÊN THƯƠNG PHẨM', 'ĐỐI TƯỢNG', 'TỔ CHỨC', 'THUỐC SỬ DỤNG', 'Thuốc trừ', 'Thuốc diệt']):
                        continue
                    if all(not c or c.isdigit() for c in row):
                        continue
                    
                    # Determine table structure
                    # 5-col: [TT, active, trade, scope, company]
                    # 3-col: [trade, scope, company] (continuation of active from previous)
                    
                    active = ""
                    trade = ""
                    scope = ""
                    company = ""
                    
                    if len(row) >= 5 and (row[0].isdigit() or re.match(r'\d+', row[0])):
                        # 5-col structure
                        active = row[1] if len(row) > 1 else ""
                        trade = row[2] if len(row) > 2 else ""
                        scope = row[3] if len(row) > 3 else ""
                        company = row[4] if len(row) > 4 else ""
                        if active:
                            current_active = active
                    elif len(row) >= 3:
                        # 3-col structure (continuation)
                        trade = row[0]
                        scope = row[1]
                        company = row[2]
                        active = current_active
                    else:
                        continue
                    
                    # Check if this is a new product (has trade name with formulation code)
                    if trade and FORM_CODE.search(trade) and not COMPANY_CUE.search(trade):
                        # Save previous
                        if current_product:
                            products.append(current_product)
                        
                        # Parse scope
                        targets = parse_scope(scope)
                        
                        current_product = {
                            'active': active,
                            'trade_name': trade,
                            'scope_raw': scope,
                            'company': company,
                            'targets': targets,
                            'page': page_num + 1
                        }
                    elif current_product and (scope or company):
                        # Continuation row
                        if scope:
                            current_product['scope_raw'] += " " + scope
                            current_product['targets'] = parse_scope(current_product['scope_raw'])
                        if company and not current_product['company']:
                            current_product['company'] = company
        
        if current_product:
            products.append(current_product)
    
    print(f"Extracted {len(products)} raw product entries")
    
    # Expand multi-formulation products
    expanded = []
    for p in products:
        trade_raw = p['trade_name']
        targets = p['targets']
        active = p['active']
        company = p['company']
        
        # Check if trade name has multiple formulations
        forms_in_name = FORM_CODE.findall(trade_raw)
        
        if len(forms_in_name) > 1 and targets:
            # Check if targets have formulation labels
            form_labels = set(t['formulation'] for t in targets if t['formulation'])
            if form_labels:
                # Base name without formulations
                base = re.sub(r'\s+\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)(?:\s*,\s*\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG))*$', '', trade_raw, flags=re.I)
                base = clean(base)
                
                for form_label in sorted(form_labels):
                    form_targets = [t for t in targets if t['formulation'] == form_label]
                    if form_targets:
                        expanded.append({
                            'trade_name': f"{base} {form_label}",
                            'active': active,
                            'company': company,
                            'targets': [{'crop': t['crop'], 'target': t['target']} for t in form_targets],
                            'page': p['page']
                        })
                continue
        
        # Single formulation
        expanded.append({
            'trade_name': trade_raw,
            'active': active,
            'company': company,
            'targets': [{'crop': t['crop'], 'target': t['target']} for t in targets],
            'page': p['page']
        })
    
    print(f"Expanded to {len(expanded)} product-formulation records")
    
    # Deduplicate by trade_name + company + targets
    seen = set()
    final = []
    for p in expanded:
        sig = (p['trade_name'].lower(), p['company'].lower(), json.dumps(p['targets'], ensure_ascii=False, sort_keys=True))
        if sig not in seen:
            seen.add(sig)
            final.append(p)
    
    print(f"After dedupe: {len(final)} records")
    
    # Save
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(final, f, ensure_ascii=False, indent=2)
    
    print(f"Saved to {OUTPUT_FILE}")
    
    # Print samples
    for p in final[:20]:
        print(f"  {p['trade_name']} | active={p['active'][:40] if p['active'] else 'MISSING'} | company={p['company'][:30]} | targets={len(p['targets'])}")

if __name__ == '__main__':
    extract_all()