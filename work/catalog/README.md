# PDF catalog extraction evidence

`extract_catalog.py` is a conservative, auditable extractor. It preserves the printed product name (including formulation/strength/pack-size), source page, and raw cells; it never fuzzy-matches or merges formulations. Exact normalized name comparison against `assets/catalog.json` is only an annotation.

## Run
```bash
python3 work/catalog/extract_catalog.py '/path/4.1._Phụ_lục...pdf' \
 --catalog agrotech-truong-lam/assets/catalog.json \
 --out work/catalog/extracted.json --report work/catalog/report.json
```

The requested PDF was not present anywhere in this workspace at inspection time, so no page sample or precision estimate could honestly be run. `report.json` is therefore produced only when the input is supplied. For evidence, sample at least pages 1, a middle page, and the final page; manually inspect `raw_cells` and every `confidence=review` row. Precision should be reported as audited correct rows / audited rows, separately for product name, active ingredient, scope, and applicant; do not treat exact catalog matching as extraction correctness.

Known limits: scanned PDFs require OCR; multi-line cells and repeated headers can split rows; table geometry varies. Missing fields are explicitly flagged, and uncertain rows must not be published without review. Catalog has 6,919 records (observed from current JSON); schema fields include `name`, `active`, `company`, `registered`, `url`, `detail_source`. PDF `applicant` can be compared to catalog `company`, but differing legal-name spellings should be reviewed, not merged.
