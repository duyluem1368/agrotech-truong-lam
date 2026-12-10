#!/usr/bin/env python3
"""
Extract ALL products from the PDF using pdfplumber table extraction.
Handles:
- Varying table structures (3, 5, 6, 9 columns)
- Multi-formulation products (split by formulation labels like "3.6EC:", "10WP:")
- Products spanning multiple rows (continuation rows)
- Clean output: list of {trade_name, formulation, targets, company}
"""
import pdfplumber
import json
import re

PDF_PATH = "/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf"
OUTPUT_FILE = "work/catalog/pdf_extracted_master.json"

# Regex to identify formulation labels in the scope column
FORM_LABEL = re.compile(r'(\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG))\s*:', re.I)

# Clean text
def clean(s):
    if not s:
        return ""
    return re.sub(r'\s+', ' ', s).strip()

def parse_targets_block(text):
    """Parse the pest/crop text into list of {crop, target}.
    Handles:
    - 'sâu cuốn lá/lúa; nhện đỏ/cam'
    - '3.6EC: sâu xanh/cà chua; 10WP: sâu tơ/bắp cải'
    """
    text = clean(text)
    if not text:
        return []
    
    # First, split by formulation labels to handle multi-form products
    # We'll return all targets with their formulation tag
    result = []
    
    # Split by formulation labels
    parts = FORM_LABEL.split(text)
    # parts alternates: text_before, label, text_after, label, text_after...
    
    current_form = None
    for i, part in enumerate(parts):
        part = clean(part)
        if not part:
            continue
        if FORM_LABEL.match(part + ':'):  # This is a formulation label
            current_form = part.upper()
        else:
            # This is target text for current_form
            targets = parse_simple_targets(part)
            for crop, target in targets:
                result.append({
                    'formulation': current_form,
                    'crop': crop,
                    'target': target
                })
    
    # If no formulation labels found, parse as single block
    if not any(FORM_LABEL.match(p + ':') for p in parts):
        result = []
        targets = parse_simple_targets(text)
        for crop, target in targets:
            result.append({
                'formulation': None,
                'crop': crop,
                'target': target
            })
    
    return result

def parse_simple_targets(text):
    """Parse simple target text: 'sâu cuốn lá/lúa; nhện đỏ/cam' -> [('lúa', 'sâu cuốn lá'), ('cam', 'nhện đỏ')]"""
    out = []
    text = text.strip().rstrip('.').strip()
    if not text:
        return out
    for seg in re.split(r';', text):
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
                out.append((crop, t))
    return out

def extract_all():
    products = []
    current_product = None
    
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
                    
                    # Normalize row - filter None
                    row = [clean(cell) if cell else "" for cell in row]
                    
                    # Skip header rows and section headers
                    if any(h in " ".join(row) for h in ['TT', 'HOẠT CHẤT', 'TÊN THƯƠNG PHẨM', 'ĐỐI TƯỢNG', 'TỔ CHỨC', 'THUỐC SỬ DỤNG', 'Thuốc trừ', 'Thuốc diệt']):
                        continue
                    if all(not c or c.isdigit() for c in row):
                        continue
                    
                    # Try to identify columns based on content patterns
                    # Find which column has trade name (has formulation code)
                    # Which has scope (has '/' pattern)
                    # Which has company (has 'Công ty', 'CP ', 'TNHH', etc.)
                    
                    # Heuristic: row with 3 cols: [trade, scope, company]
                    # Row with 5 cols: [STT, active, trade, scope, company]
                    # Row with 6 cols: full header
                    # Row with 9 cols: some variant
                    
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
                    
                    # Normalize row - filter None
                    row = [clean(cell) if cell else "" for cell in row]
                    
                    # Skip header rows and section headers
                    if any(h in " ".join(row) for h in ['TT', 'HOẠT CHẤT', 'TÊN THƯƠNG PHẨM', 'ĐỐI TƯỢNG', 'TỔ CHỨC', 'THUỐC SỬ DỤNG', 'Thuốc trừ', 'Thuốc diệt']):
                        continue
                    if all(not c or c.isdigit() for c in row):
                        continue
                    
                    active_col = -1
                    trade_col = -1
                    scope_col = -1
                    company_col = -1
                    
                    # Semantic column positions based on observed PDF structure
                    if len(row) >= 5 and any(x in row[0] for x in ['1','2','3','4','5','6','7','8','9']):
                        # Standard 5-6 col row: [TT, active, trade, scope, company]
                        active_col = 1; trade_col = 2; scope_col = 3; company_col = 4
                    elif len(row) >= 3:
                        # 3 col row (no TT/active): [trade, scope, company]
                        trade_col = 0; scope_col = 1; company_col = 2
                    
                    # Update current_active if we are in a row with active col
                    if active_col >= 0 and row[active_col]:
                        current_active = row[active_col]
                    
                    # If we found a trade name, this is a new product row
                    if trade_col >= 0 and row[trade_col] and FORM_CODE.search(row[trade_col]):
                        # Save previous product
                        if current_product:
                            products.append(current_product)
                        
                        trade_name = row[trade_col]
                        scope_text = row[scope_col] if scope_col >= 0 else ""
                        company = row[company_col] if company_col >= 0 else ""
                        
                        # Parse targets
                        targets = parse_targets_block(scope_text)
                        
                        current_product = {
                            'trade_name_raw': trade_name,
                            'active': current_active,
                            'scope_raw': scope_text,
                            'company_raw': company,
                            'targets_parsed': targets,
                            'page': page_num + 1
                        }
                    
                    # If no trade name but has scope/company - might be continuation row
                    elif current_product and (scope_col >= 0 or company_col >= 0):
                        # Append to current product
                        if scope_col >= 0 and row[scope_col]:
                            current_product['scope_raw'] += " " + row[scope_col]
                            # Re-parse targets
                            current_product['targets_parsed'] = parse_targets_block(current_product['scope_raw'])
                        if company_col >= 0 and row[company_col]:
                            # Only update if current is empty or this is a new value
                            if not current_product['company_raw'] or len(row[company_col]) > len(current_product['company_raw']):
                                current_product['company_raw'] = row[company_col]
        
        # Don't forget last product
        if current_product:
            products.append(current_product)
    
    print(f"Extracted {len(products)} raw product entries")
    
    # Now expand multi-formulation products
    expanded = []
    for p in products:
        trade_raw = p['trade_name_raw']
        targets = p['targets_parsed']
        
        # Check if trade name contains multiple formulations
        forms_in_name = FORM_CODE.findall(trade_raw)
        
        if len(forms_in_name) > 1 and targets:
            # Check if targets have formulation labels matching
            form_labels_in_targets = [t['formulation'] for t in targets if t['formulation']]
            if form_labels_in_targets:
                # Split by formulation
                base_name = re.sub(r'\s+\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)(?:\s*,\s*\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG))*$', '', trade_raw, flags=re.I)
                base_name = clean(base_name)
                
                for form_label in form_labels_in_targets:
                    form_targets = [t for t in targets if t['formulation'] == form_label]
                    if form_targets:
                        expanded.append({
                            'trade_name': f"{base_name} {form_label}",
                            'company': p['company_raw'],
                            'targets': [{'crop': t['crop'], 'target': t['target']} for t in form_targets],
                            'page': p['page']
                        })
                continue
        
        # Single formulation or no formulation labels in targets
        expanded.append({
            'trade_name': trade_raw,
            'active': p.get('active', ''),
            'company': p['company_raw'],
            'targets': [{'crop': t['crop'], 'target': t['target']} for t in targets],
            'page': p['page']
        })
    
    print(f"Expanded to {len(expanded)} product-formulation records")
    
    # Save
    with open(OUTPUT_FILE, 'w', encoding='utf-8') as f:
        json.dump(expanded, f, ensure_ascii=False, indent=2)
    
    print(f"Saved to {OUTPUT_FILE}")
    
    # Print some samples
    for p in expanded[:20]:
        print(f"  {p['trade_name']} | {p['company']} | targets: {len(p['targets'])}")

# Patterns
FORM_CODE = re.compile(r'\d+(?:\.\d+)?\s*(?:EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG)\b', re.I)
COMPANY_CUE = re.compile(r'(Công ty|Cơ sở|Viện |DNTN|Doanh nghiệp|Bayer|Syngenta|BASF|Corteva|FMC|UPL|Sumitomo|Nihon|Kumiai|Arysta|Isagro|Sipcam|ADAMA|Nufarm|Bioseen|Rainbow|Forward|Map Pacific|Asiagro|Sundat|Lion Agrevo|Pacific|Group|Co\.,|Pte|Ltd|Inc|Corporation|Company)', re.I)

if __name__ == '__main__':
    extract_all()