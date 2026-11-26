import json, re

def process_line(line, active, applicant):
    # Dòng mẫu: "Ababetter 5EC nhện đỏ/ quýt; sâu cuốn lá/lúa"
    # Dòng mẫu: "Abakill 3.6EC, 10WP 3.6EC: rầy nâu... 10WP:..."
    
    # Regex tìm Tên + Quy cách (thường là từ đầu dòng đến trước phần nội dung phạm vi)
    # Tên thường đi kèm EC, WP, WG, SC...
    match = re.match(r'^([A-Za-z0-9\-\s]+ (?:EC|WP|WG|SC|SL|EW|GR|ME|SE|WP))\s*(.*)', line, re.I)
    if match:
        name_formulation = match.group(1).strip()
        scope = match.group(2).strip()
        return {"name": name_formulation, "active": active, "company": applicant, "scope": scope, "is_new": True}
    return None

def main():
    # Giả lập duyệt qua danh sách dòng (đã được làm sạch cơ bản từ phuluc1.txt)
    # Cấu trúc file: Theo từng cụm 5 cột
    # Do trích xuất thô, em sẽ làm script phân tích theo cấu trúc cụm dữ liệu
    products = []
    current_active = ""
    current_applicant = ""
    
    with open('work/catalog/phuluc1.txt', 'r', encoding='utf-8') as f:
        lines = f.readlines()
        
    for line in lines:
        line = line.strip()
        # Tìm hoạt chất (dòng có chữ "Abamectin")
        if "Abamectin" in line and len(line) < 30:
            current_active = line
            continue
        
        # Tìm các dòng thương phẩm
        res = process_line(line, current_active, current_applicant)
        if res:
            products.append(res)
            
    with open('work/catalog/extracted_v2.json', 'w', encoding='utf-8') as f:
        json.dump(products, f, ensure_ascii=False, indent=2)
    print(f"Trích xuất thành công {len(products)} sản phẩm mẫu")

main()
