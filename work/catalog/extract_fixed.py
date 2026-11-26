import json, re, sys

def norm(s):
    return re.sub(r'[^a-z0-9]+', '', str(s).lower())

def extract_products(pdf_path, catalog_path):
    with open(catalog_path, 'r', encoding='utf-8') as f:
        catalog = json.load(f)
    
    cat_names = {norm(x['name']): x for x in catalog}
    
    # Simple line-by-line heuristic as PDF table extraction failed
    with open('work/catalog/phuluc1.txt', 'r', encoding='utf-8') as f:
        lines = f.readlines()
    
    new_products = []
    # Heuristic: Find lines starting with a number and containing "/" or "EC" etc
    for line in lines:
        line = line.strip()
        # Look for pattern: 1 Name/Format ...
        # Based on file: "1 Abamectin" ... "Ababetter 5EC"
        if not line: continue
        
        # This is a very rough heuristic: check if line looks like a product name followed by format
        # If line contains common formats like EC, WP, WG...
        if re.search(r'\s+(EC|WP|WG|SC|SL|EW)\b', line, re.I):
            # Attempt to extract name
            parts = line.split()
            # Simple assumption: Name is before format
            # This needs manual review before production
            name = parts[0]
            if name not in ['1', '2', '3', 'I.', 'TT']:
                if norm(name) not in cat_names:
                     new_products.append({"name": name, "raw": line})
    return new_products

new_prods = extract_products('/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf', 'agrotech-truong-lam/assets/catalog.json')
print(f"Found {len(new_prods)} potential new products.")
for p in new_prods[:10]: print(p)
