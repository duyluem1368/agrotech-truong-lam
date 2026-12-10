#!/usr/bin/env python3
"""
Extract table from PDF using pdfplumber with layout preservation.
This keeps column structure so we can properly separate Trade Name, Pest/Crop, and Applicant.
"""
import pdfplumber
import json
import re
from pathlib import Path

PDF_PATH = "/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---854fc2d4-9546-4de6-982c-4cf98993b469.pdf"
OUT_DIR = Path("work/catalog/batch_1")
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Column boundaries (x-coordinates) - need to calibrate
# Trade Name | Pest/Crop | Applicant

def extract_with_pdfplumber():
    all_rows = []
    
    with pdfplumber.open(PDF_PATH) as pdf:
        print(f"Total pages: {len(pdf.pages)}")
        
        # First, let's examine the first few pages to understand column layout
        for page_num, page in enumerate(pdf.pages[:5]):
            words = page.extract_words(x_tolerance=2, y_tolerance=2, keep_blank_chars=False)
            if not words:
                continue
            
            # Get x-coordinates to find column boundaries
            xs = sorted(set(w['x0'] for w in words))
            print(f"\nPage {page_num+1} x-coordinates (first 50): {xs[:50]}")
            
            # Try extracting tables
            tables = page.extract_tables(table_settings={
                "vertical_strategy": "lines",
                "horizontal_strategy": "lines",
                "explicit_vertical_lines": [],
                "explicit_horizontal_lines": [],
            })
            
            if tables:
                print(f"  Found {len(tables)} tables via lines strategy")
                for t_idx, table in enumerate(tables):
                    print(f"  Table {t_idx}: {len(table)} rows x {len(table[0]) if table else 0} cols")
                    for row in table[:3]:
                        print(f"    {row}")
            else:
                # Try text-based table extraction
                tables2 = page.extract_tables(table_settings={
                    "vertical_strategy": "text",
                    "horizontal_strategy": "text",
                })
                if tables2:
                    print(f"  Found {len(tables2)} tables via text strategy")
                    for t_idx, table in enumerate(tables2):
                        print(f"  Table {t_idx}: {len(table)} rows x {len(table[0]) if table else 0} cols")
                        for row in table[:3]:
                            print(f"    {row}")
    
    return all_rows

if __name__ == "__main__":
    extract_with_pdfplumber()