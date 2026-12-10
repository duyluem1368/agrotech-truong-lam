#!/usr/bin/env python3
"""
Extract 200 product records (registered) from PDF using pdfplumber layout preservation.
Each product: {name, registered: [{crop, target, dose, phi, use}], company}
"""
import pdfplumber
import json
import re
import os
from pathlib import Path

PDF_PATH = "/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf"
OUT_DIR = Path("work/catalog/batch_1")
OUT_DIR.mkdir(parents=True, exist_ok=True)

def clean(s):
    return re.sub(r'\s+', ' ', s).strip() if s else ''

def parse_targets_from_text(txt):
    """Extract (crop, target) pairs from the text after formulation code.
    
    The PDF table gives the targets text which contains entries for each formulation.
    Example: '3.6EC: sâu xanh/ cà chua; nhện gié, sâu cuốn lá nhỏ/\nlúa; sâu tơ/ cải bắp; bọ trĩ/ dưa hấu\n22.2WP: sâu tơ/ bắp cải; rầy nâu, sâu cuốn lá, nhện gié/ lúa; sâu xanh/ cà chua; bọ trĩ/ dưa hấu'
    
    We need to split by formulation markers (like '3.6EC:', '22.2WP:') and then split each segment into (crop, target).
    """
    if not txt:
        return []
    
    # Normalize whitespace to single spaces
    txt = re.sub(r'\s+', ' ', txt)
    
    # Split by formulation markers like "3.6EC:", "10WP:", etc.
    # These markers always appear at start of a new formulation block
    blocks = re.split(r'(?=\d+[\w.]*\s*[EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG])', txt)
    
    results = []
    
    for block in blocks:
        block = block.strip()
        if not block:
            continue
        
        # Try to find formulation code at start
        fm = re.match(r'(\d+[\w.]?\s*[EC|WP|WG|SC|SL|EW|GR|ME|SE|OD|SP|SG|TB|DP|BR|RB|FS|DS|CS|PA|LS|LG])\s*:\s*(.*)', block)
        if fm:
            form = fm.group(1).strip()
            rest = fm.group(2).strip()
        else:
            # No formulation code found, treat the whole block as one entry with empty form
            form = ''
            rest = block
        
        # Now parse the targets from rest
        # Segments separated by semicolons
        for seg in re.split(r';', rest):
            seg = seg.strip()
            if not seg or '/' not in seg:
                continue
            
            # Find last '/' to separate crop from target
            idx = seg.rfind('/')
            if idx < 0:
                continue
            
            crop = seg[idx+1:].strip()
            targets_part = seg[:idx].strip()
            
            # Clean crop name
            crop = re.sub(r'^(và|trên)\s+', '', crop).strip()
            if not crop:
                continue
            
            # Split targets_part by comma or 'và'
            for t in re.split(r',| và ', targets_part):
                t = t.strip()
                if t:
                    results.append({
                        'crop': crop,
                        'target': t,
                        'dose': '',
                        'phi': '',
                        'use': ''
                    })
    
    return results

def extract_200_products():
    # First, load the catalog to know which names to prioritize
    cat = json.load(open('agrotech-truong-lam/assets/catalog.json', encoding='utf-8'))
    new_entries = [x for x in cat if not x.get('url', '').strip()]
    
    # Take first 200 new entries
    targets_200 = new_entries[:200]
    
    # Build lookup: normalize name -> entry
    # These new entries have names like '3.6EC, 10WP', need to map from PDF
    
    records = []
    used_names = set()
    
    with pdfplumber.open(PDF_PATH) as pdf:
        print(f"Total pages: {len(pdf.pages)}")
        
        product_count = 0
        page_num = 0
        
        while product_count < 200 and page_num < len(pdf.pages):
            page = pdf.pages[page_num]
            words = page.extract_words(x_tolerance=3, y_tolerance=3, keep_blank_chars=False)
            
            if not words:
                page_num += 1
                continue
            
            # Get table from page using lines strategy
            tables = page.extract_tables(table_settings={
                "vertical_strategy": "lines",
                "horizontal_strategy": "lines",
            })
            
            if not tables:
                page_num += 1
                continue
            
            table = tables[0]  # Take first table found
            
            for row in table:
                if not row or len(row) < 2:
                    continue
                
                # Row format typically: [trade_name, pest_crop_text, applicant_text]
                # But some rows might have different formats (headers, empty)
                
                trade_name = clean(row[0]) if len(row) > 0 else ''
                pest_crop_text = clean(row[1]) if len(row) > 1 else ''
                applicant = clean(row[2]) if len(row) > 2 else ''
                
                # Skip headers, empty, or non-product rows
                if not trade_name or trade_name in ('TT', 'I.', '1.', 'Thuốc trừ sâu', 'Hóa chất'):
                    continue
                if trade_name.startswith('===') or trade_name.startswith('===PAGE'):
                    continue
                # Skip very short or obviously header-like names
                if len(trade_name) < 2:
                    continue
                
                # Normalize name for lookup
                norm_name = re.sub(r'\s+', ' ', trade_name).strip()
                
                # Avoid duplicates
                if norm_name in used_names:
                    continue
                used_names.add(norm_name)
                
                # Parse targets from pest_crop_text
                registered = parse_targets_from_text(pest_crop_text)
                
                # If no targets found from text parsing, try fallback: 
                # maybe the whole text is just one target
                if not registered and pest_crop_text:
                    # Try simple split
                    for seg in re.split(r';', pest_crop_text):
                        seg = seg.strip()
                        if '/' in seg:
                            idx = seg.rfind('/')
                            crop = seg[idx+1:].strip()
                            tgt = seg[:idx].strip()
                            if crop and tgt:
                                registered = [{
                                    'crop': crop,
                                    'target': tgt,
                                    'dose': '',
                                    'phi': '',
                                    'use': ''
                                }]
                                break
                
                # Build record
                rec = {
                    'name': norm_name,
                    'registered': registered,
                    'company': applicant
                }
                
                records.append(rec)
                product_count += 1
                
                if product_count >= 200:
                    break
            
            page_num += 1
    
    # Save results
    out_json = OUT_DIR / "batch_1_candidates.json"
    out_md = OUT_DIR / "batch_1_report.md"
    
    with open(out_json, 'w', encoding='utf-8') as f:
        json.dump(records, f, ensure_ascii=False, indent=2)
    
    # Generate report markdown table
    with open(out_md, 'w', encoding='utf-8') as f:
        f.write(f"# Batch 1: 200 Product Registered Extraction Report\n\n")
        f.write(f"Total products extracted: {len(records)}\n\n")
        f.write("| STT | Tên sản phẩm | Đối tượng phòng trugh (Crop/Target) | Công ty/\n")
        f.write("|-----|--------------|--------------------------------------|------------\n")
        
        for i, rec in enumerate(records, 1):
            # Format registered objects
            reg_str = ""
            if rec['registered']:
                # Show first 2 targets for brevity
                targets = rec['registered'][:2]
                for t in targets:
                    targets_str = f"Crop: {t['crop']}, Target: {t['target']}"
                    reg_str += targets_str + "; "
                if len(rec['registered']) > 2:
                    reg_str += f"... +{len(rec['registered'])-2} more"
            else:
                reg_str = "Không tìm thấy"
            
            company = rec.get('company', '')[:25] if rec.get('company') else ''
            f.write(f"| {i} | {rec['name'][:35]:35} | {reg_str[:60]:60} | {company:25}|\n")
    
    print(f"\n=== DONE ===")
    print(f"Extracted {len(records)} product records")
    print(f"Saved to: {out_json}")
    print(f"Report: {out_md}")
    
    # Print stats
    with_targets = sum(1 for r in records if r['registered'])
    print(f"Products with registered targets: {with_targets}/{len(records)} ({with_targets/len(records)*100:.1f}%)")
    
    return records

if __name__ == "__main__":
    extract_200_products()