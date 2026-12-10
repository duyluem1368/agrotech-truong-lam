#!/usr/bin/env python3
"""
Parser danh mục thuốc BVTV 2026 theo toạ độ cột (coordinate-based).

Cấu trúc trang PDF (landscape 842 x 595):
  STT        x0 ~  70 - 102
  Hoạt chất  x0 ~ 104 - 257
  Tên TM     x0 ~ 258 - 386
  Đối tượng  x0 ~ 387 - 656
  Công ty    x0 ~ 657 - 840

Nguyên tắc:
- Mỗi dòng (row) = các word có cùng toạ độ 'top' (gộp trong dung sai 3px).
- Hoạt chất là "khối cha": khi gặp STT + hoạt chất -> mở khối mới.
- Dòng chỉ có hoạt chất (không STT) = hoạt chất bị xuống dòng -> nối vào khối cha.
- Dòng có tên thương phẩm = sản phẩm con, kế thừa hoạt chất của khối cha hiện hành.
- Dòng chỉ có công ty / đối tượng (không tên TM) = phần nối tiếp của sản phẩm liền trước.
"""
import json
import re
import sys

import pdfplumber

PDF = "/root/.openclaw/media/inbound/4.1._Phụ_lục_1_-_Danh_mục_được_phép_sử_dụng---c2c0096a-804e-4a89-ba26-6ce7261661cf.pdf"
OUT = "/root/.openclaw/workspace-web-agent/output/pdf_extract_v2.json"
REPORT = "/root/.openclaw/workspace-web-agent/output/pdf_extract_v2_report.json"

COLS = {
    "stt": (60, 103),
    "active": (104, 257),
    "trade": (258, 386),
    "target": (387, 656),
    "company": (657, 845),
}

FORMULATION = ("SC", "EC", "WP", "WG", "SL", "OD", "SP", "EW", "ME", "FS", "HN",
               "SD", "DP", "GR", "SG", "WDG", "DF", "WP", "L", "SE", "CS", "ZC")

HEADER_PATTERNS = [
    "phụ lục", "danh mục", "thuốc bảo vệ thực vật", "hoạt chất", "thương phẩm",
    "đối tượng", "tổ chức", "đăng ký", "trang", "ban hành", "thông tư",
    "bộ nông nghiệp", "stt", "tt", "common name", "trade name", "applicant",
]


def col_of(word):
    x = word["x0"]
    for name, (lo, hi) in COLS.items():
        if lo <= x < hi:
            return name
    return None


def group_rows(words, tol=3.0):
    rows = []
    for w in sorted(words, key=lambda w: (w["top"], w["x0"])):
        placed = False
        for row in rows:
            if abs(row["top"] - w["top"]) <= tol:
                row["words"].append(w)
                placed = True
                break
        if not placed:
            rows.append({"top": w["top"], "words": [w]})
    for row in rows:
        row["words"].sort(key=lambda w: w["x0"])
    rows.sort(key=lambda r: r["top"])
    return rows


def cell_text(row, col):
    lo, hi = COLS[col]
    parts = [w["text"] for w in row["words"] if lo <= w["x0"] < hi]
    return " ".join(parts).strip()


def is_header(row):
    text = " ".join(w["text"] for w in row["words"]).lower()
    if row["top"] < 62:
        return True
    if re.fullmatch(r"\d{1,3}", text.strip()):
        return True
    hits = sum(1 for p in HEADER_PATTERNS if p in text)
    return hits >= 2 or (hits >= 1 and len(text) < 60)


def clean(s):
    return re.sub(r"\s+", " ", s or "").strip()


def looks_like_product(name):
    if len(name) < 2:
        return False
    if not re.search(r"[A-Za-zÀ-ỹ]", name):
        return False
    if any(bad in name.lower() for bad in ["phụ lục", "danh mục", "hoạt chất", "thương phẩm"]):
        return False
    return True


def split_target(raw):
    """'nhện đỏ/lạc; rầy nâu/lúa' -> [{target, crop}]"""
    out = []
    for part in re.split(r"[;]", raw):
        part = clean(part)
        if not part:
            continue
        if "/" in part:
            tgt, crop = part.split("/", 1)
            out.append({"target": clean(tgt), "crop": clean(crop)})
        else:
            out.append({"target": part, "crop": ""})
    return out


def main():
    products = []
    current_active = ""
    active_stt = None
    stats = {"pages": 0, "rows": 0, "active_blocks": 0, "no_active": 0}
    unknown_active = []

    with pdfplumber.open(PDF) as pdf:
        stats["pages"] = len(pdf.pages)
        for pno, page in enumerate(pdf.pages, start=1):
            rows = group_rows(page.extract_words())
            for row in rows:
                if is_header(row):
                    continue
                stats["rows"] += 1
                stt = cell_text(row, "stt")
                active = clean(cell_text(row, "active"))
                trade = clean(cell_text(row, "trade"))
                target = clean(cell_text(row, "target"))
                company = clean(cell_text(row, "company"))

                # 1) Khối hoạt chất mới
                if re.fullmatch(r"\d{1,4}", stt) and active:
                    current_active = re.sub(r"^\d+\s*", "", active).strip()
                    active_stt = stt
                    stats["active_blocks"] += 1
                    continue

                # 2) Hoạt chất xuống dòng
                if active and not trade and not re.fullmatch(r"\d{1,4}", stt):
                    if current_active:
                        current_active = f"{current_active} {active}".strip()
                    else:
                        current_active = active
                        stats["active_blocks"] += 1
                    continue

                # 3) Sản phẩm mới
                if trade and looks_like_product(trade):
                    if not current_active:
                        stats["no_active"] += 1
                        unknown_active.append({"page": pno, "name": trade})
                    products.append({
                        "name": trade,
                        "active": current_active,
                        "active_stt": active_stt,
                        "company": company,
                        "target_raw": target,
                        "registered": split_target(target),
                        "page": pno,
                    })
                    continue

                # 4) Nối tiếp dòng trên
                if products and (company or target) and not trade:
                    last = products[-1]
                    if company:
                        last["company"] = clean(f"{last['company']} {company}")
                    if target:
                        last["target_raw"] = clean(f"{last['target_raw']} {target}")
                        extra = split_target(target)
                        for e in extra:
                            if e not in last["registered"]:
                                last["registered"].append(e)

    # Chuẩn hoá lần cuối
    for p in products:
        p["name"] = clean(p["name"])
        p["active"] = clean(p["active"])
        p["company"] = clean(p["company"])
        p["detail_source"] = f"PDF 2026 (trang {p['page']})"
        p.pop("target_raw", None)

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(products, f, ensure_ascii=False, indent=2)

    report = {
        "stats": stats,
        "products": len(products),
        "companies": len({p["company"] for p in products}),
        "no_active_count": stats["no_active"],
        "no_active_sample": unknown_active[:30],
        "sample": products[:5] + products[len(products) // 2:len(products) // 2 + 5] + products[-5:],
    }
    with open(REPORT, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=2)

    print(json.dumps({k: v for k, v in report.items() if k != "sample"}, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    sys.exit(main())