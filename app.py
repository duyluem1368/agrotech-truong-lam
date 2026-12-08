from flask import Flask, jsonify, request, render_template_string, send_from_directory
import os
import csv

app = Flask(__name__)

# Thư mục chứa static files (logo)
os.makedirs('static', exist_ok=True)

# Load dữ liệu từ file CSV gốc
def load_csv_database():
    csv_path = '/root/.openclaw/workspace-compliance/trademark_group05_dataset.csv'
    database = []
    try:
        with open(csv_path, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for i, row in enumerate(reader, 1):
                database.append({
                    "id": i,
                    "trademarks": row.get('TenNhanHieu', ''),
                    "app_number": row.get('SoDon', ''),
                    "filing_date": row.get('NgayNopDon', ''),
                    "cert_number": row.get('SoVanBang', ''),
                    "issue_date": row.get('NgayCap', ''),
                    "expiry_date": "",  # Không có trong CSV
                    "owner": row.get('ChuSoHuu', ''),
                    "tax_code": "",  # Không có trong CSV
                    "address": row.get('DiaChi', ''),
                    "status": row.get('TinhTrang', ''),
                    "nice_class": row.get('NhomNice', ''),
                    "goods_services": row.get('DanhMucHangHoa', ''),
                    "representative": ""
                })
    except FileNotFoundError:
        print(f"CSV file not found: {csv_path}")
    except Exception as e:
        print(f"Error loading CSV: {e}")
    return database

MOCK_DATABASE = load_csv_database()

HTML_TEMPLATE = """
<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Tra cứu Nhãn hiệu - Trường Lâm</title>
    <style>
        :root {
            --primary: #0056b3;
            --success: #137333;
            --bg: #f4f6f9;
            --card-bg: #ffffff;
            --text: #202124;
            --gray: #5f6368;
        }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: var(--bg); margin: 0; padding: 15px; color: var(--text); }
        .container { max-width: 700px; margin: 0 auto; }
        
        .header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; background: #fff; padding: 12px 16px; border-radius: 12px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); }
        .logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; border: 2px solid var(--primary); }
        .header-title h2 { color: var(--primary); margin: 0; font-size: 18px; }
        .header-title p { color: var(--gray); font-size: 12px; margin: 2px 0 0 0; }
        
        .search-box { display: flex; gap: 8px; margin-bottom: 10px; background: #fff; padding: 8px; border-radius: 12px; box-shadow: 0 2px 6px rgba(0,0,0,0.05); }
        .filters { background:#fff; padding:10px 12px; border-radius:10px; margin-bottom:20px; font-size:14px; box-shadow:0 2px 6px rgba(0,0,0,0.05); }
        .filters label { margin-right:18px; cursor:pointer; }
        input { flex: 1; padding: 12px; font-size: 15px; border: 1px solid #dfe1e5; border-radius: 8px; outline: none; }
        input:focus { border-color: var(--primary); box-shadow: 0 0 0 2px rgba(0,86,179,0.2); }
        button { padding: 12px 20px; background: var(--primary); color: #fff; border: none; border-radius: 8px; font-size: 15px; font-weight: 600; cursor: pointer; }
        button:hover { background: #004085; }

        .card { background: var(--card-bg); border-radius: 12px; padding: 16px; margin-bottom: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); border-left: 5px solid var(--primary); }
        .card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 12px; border-bottom: 1px solid #eee; padding-bottom: 8px; }
        .card-header h3 { margin: 0; color: var(--primary); font-size: 18px; word-wrap: break-word; }
        .status-badge { padding: 4px 8px; background: #e6f4ea; color: var(--success); border-radius: 6px; font-weight: 700; font-size: 12px; white-space: nowrap; }
        
        .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-size: 14px; margin-bottom: 10px; }
        .info-item span { color: var(--gray); display: block; font-size: 12px; }
        .info-full { font-size: 14px; margin-top: 6px; border-top: 1px dashed #eee; padding-top: 6px; }
        .info-full span { color: var(--gray); font-size: 12px; display: block; }

        .no-result { text-align: center; color: var(--gray); padding: 40px; background: #fff; border-radius: 12px; }
        
        .stats { font-size: 13px; color: var(--gray); margin-bottom: 12px; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <img src="/static/logo.jpg" alt="Logo Trường Lâm" class="logo">
            <div class="header-title">
                <h2>Tra cứu Nhãn hiệu SHTT</h2>
                <p>Hệ thống tra cứu dữ liệu văn bằng - Trường Lâm</p>
            </div>
        </div>

        <div class="search-box">
            <input type="text" id="keyword" placeholder="Nhập tên nhãn hiệu, số đơn hoặc chủ sở hữu..." value="{{ query }}">
            <button onclick="search()">Tra cứu</button>
        </div>

        <div class="filters">
            <b>Phạm vi tra cứu:</b>
            <label><input type="checkbox" id="source-ip" {% if source_ip %}checked{% endif %}> Sở hữu trí tuệ (Cục SHTT)</label>
            <label><input type="checkbox" id="source-pesticide" {% if source_pesticide %}checked{% endif %}> Danh mục thuốc BVTV</label>
        </div>

        <div id="results">
            {% if results is not none %}
                {% if results|length > 0 %}
                    <p class="stats">Tìm thấy <b>{{ results|length }}</b> kết quả phù hợp (tổng {{ total }} nhãn hiệu Nhóm 05):</p>
                    {% for item in results %}
                    <div class="card">
                        <div class="card-header">
                            <div>
                                <h3>{{ item.trademarks }}</h3>
                                <small style="color: var(--gray);">Số đơn: <b>{{ item.app_number }}</b></small>
                            </div>
                            <span class="status-badge">{{ item.status }}</span>
                        </div>
                        
                        <div class="info-grid">
                            <div class="info-item">
                                <span>Số văn bằng</span>
                                <b>{{ item.cert_number if item.cert_number else 'Đang cập nhật' }}</b>
                            </div>
                            <div class="info-item">
                                <span>Nhóm Nice</span>
                                <b>{{ item.nice_class }}</b>
                            </div>
                            <div class="info-item">
                                <span>Ngày nộp đơn</span>
                                {{ item.filing_date if item.filing_date else 'Đang cập nhật' }}
                            </div>
                            <div class="info-item">
                                <span>Ngày cấp</span>
                                {{ item.issue_date if item.issue_date else 'Đang cập nhật' }}
                            </div>
                        </div>

                        <div class="info-full">
                            <span>Chủ sở hữu</span>
                            <b>{{ item.owner }}</b>
                        </div>

                        <div class="info-full">
                            <span>Địa chỉ</span>
                            {{ item.address }}
                        </div>

                        <div class="info-full">
                            <span>Danh mục hàng hóa / dịch vụ bảo hộ</span>
                            <i>{{ item.goods_services }}</i>
                        </div>
                    </div>
                    {% endfor %}
                {% else %}
                    <div class="no-result">Không tìm thấy nhãn hiệu hoặc chủ sở hữu phù hợp với từ khóa "<b>{{ query }}</b>".</div>
                {% endif %}
            {% endif %}
        </div>
    </div>

    <script>
        function search() {
            const q = document.getElementById('keyword').value;
            const ip = document.getElementById('source-ip').checked ? '1' : '0';
            const pesticide = document.getElementById('source-pesticide').checked ? '1' : '0';
            window.location.href = "/?q=" + encodeURIComponent(q) + "&ip=" + ip + "&pesticide=" + pesticide;
        }
        document.getElementById('keyword').addEventListener('keypress', function (e) {
            if (e.key === 'Enter') { search(); }
        });
    </script>
</body>
</html>
"""

@app.route('/', methods=['GET'])
def index():
    query = request.args.get('q', '').strip()
    source_ip = request.args.get('ip', '1') == '1'
    source_pesticide = request.args.get('pesticide', '0') == '1'
    if not source_ip and not source_pesticide:
        source_ip = True
    selected_db = MOCK_DATABASE if source_ip else []
    if source_pesticide:
        pesticide_csv = '/root/.openclaw/workspace-compliance/trademark_group05_full.csv'
        if os.path.exists(pesticide_csv):
            with open(pesticide_csv, encoding='utf-8-sig') as f:
                for i, row in enumerate(csv.DictReader(f), 1):
                    selected_db.append({
                        'id': 100000+i, 'trademarks': row.get('TenSanPham', row.get('TenNhanHieu', '')),
                        'app_number': row.get('SoDon', ''), 'filing_date': row.get('NgayNopDon', ''),
                        'cert_number': row.get('SoVanBang', ''), 'issue_date': row.get('NgayCap', ''),
                        'expiry_date': '', 'owner': row.get('ChuSoHuu', row.get('ToChucDangKy', '')),
                        'tax_code': '', 'address': row.get('DiaChi', ''), 'status': row.get('TinhTrang', 'Danh mục BVTV'),
                        'nice_class': '5', 'goods_services': row.get('HoatChat', row.get('DanhMucHangHoa', '')), 'representative': ''
                    })
    if not query:
        return render_template_string(HTML_TEMPLATE, results=None, query="", total=len(selected_db), source_ip=source_ip, source_pesticide=source_pesticide)
    
    q_upper = query.upper()
    results = [
        item for item in selected_db 
        if q_upper in item['trademarks'].upper() or 
           q_upper in item['owner'].upper() or 
           q_upper in item['app_number'].upper() or 
           q_upper in item['cert_number'].upper() or
           q_upper in item['address'].upper() or
           q_upper in item['goods_services'].upper()
    ]
    return render_template_string(HTML_TEMPLATE, results=results, query=query, total=len(selected_db), source_ip=source_ip, source_pesticide=source_pesticide)

@app.route('/static/<path:filename>')
def serve_static(filename):
    return send_from_directory('static', filename)

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=False)