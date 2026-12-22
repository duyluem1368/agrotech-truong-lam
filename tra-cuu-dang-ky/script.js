const SEED_DATA = [
  {"active":"Mandipropamid", "formulation":"Mandipropamid 23.4% SC", "india_status":"9(4) Nội địa", "vietnam_status":"Mới tại VN", "crop_pest":"Sương mai/cà chua, khoai tây; thối quả/sầu riêng", "note":"VN hiện có mandipropamid ở dạng hỗn hợp."},
  {"active":"Mandipropamid", "formulation":"Mandipropamid 5% + Mancozeb 60% WG", "india_status":"9(3) Xuất khẩu", "vietnam_status":"Mới tại VN", "crop_pest":"Sương mai/dưa chuột, dưa hấu", "note":"Mancozeb có hạn chế tại Ấn Độ."},
  {"active":"Spiromesifen", "formulation":"Spiromesifen 22.9% SC", "india_status":"9(4) Nội địa", "vietnam_status":"Đã có (STT 1496)", "crop_pest":"Nhện đỏ/ớt, cam, chè, xoài", "note":"Xác nhận hàm lượng w/w hay w/v."},
  {"active":"Spiromesifen", "formulation":"Spiromesifen 15% + Hexythiazox 2.2% + Abamectin 1.15% SC", "india_status":"9(4) Nội địa", "vietnam_status":"Mới tại VN", "crop_pest":"Nhện đỏ/cam, chè, ớt; nhện gié/lúa", "note":"Hỗn hợp ba cơ chế tác động."},
  {"active":"Broflanilide", "formulation":"Broflanilide 300 g/L SC", "india_status":"9(4) Nội địa", "vietnam_status":"Hàm lượng mới", "crop_pest":"Sâu tơ/cải bắp; bọ nhảy/cải xanh", "note":"Cạnh tranh trực tiếp thấp hơn."},
  {"active":"Nitenpyram", "formulation":"Nitenpyram 20% + Pymetrozine 60% DF", "india_status":"9(4) Nội địa", "vietnam_status":"Đã có (STT 1343)", "crop_pest":"Rầy nâu/lúa; bọ phấn trắng/sắn", "note":"DF tương đương WG."},
  {"active":"Nitenpyram", "formulation":"Nitenpyram 15% + Fipronil 20% WP", "india_status":"9(4) Nội địa", "vietnam_status":"Không được phép", "crop_pest":"—", "note":"Fipronil không có trong Danh mục VN."}
];

document.getElementById('searchBtn').addEventListener('click', function() {
  const input = document.getElementById('activesInput').value;
  const query = input.split(',').map(s => s.trim().toLowerCase()).filter(s => s);

  if (query.length === 0) return;

  const matched = SEED_DATA.filter(item => query.includes(item.active.toLowerCase()));

  const resultsDiv = document.getElementById('results');
  resultsDiv.classList.remove('hidden');
  resultsDiv.scrollIntoView({ behavior: 'smooth' });

  document.getElementById('summary').innerHTML = `Đã tìm thấy <strong>${matched.length}</strong> công thức phù hợp cho <strong>${query.length}</strong> hoạt chất yêu cầu.`;

  let tableHtml = '<table><thead><tr><th>Hoạt chất</th><th>Công thức</th><th>CIB Ấn Độ</th><th>Trạng thái VN</th><th>Cây trồng / Đối tượng</th></tr></thead><tbody>';
  matched.forEach(item => {
    tableHtml += `<tr><td>${item.active}</td><td>${item.formulation}</td><td>${item.india_status}</td><td>${item.vietnam_status}</td><td>${item.crop_pest}</td></tr>`;
  });
  tableHtml += '</tbody></table>';
  document.getElementById('tableContainer').innerHTML = tableHtml;

  let prioritiesHtml = '';
  matched.filter(i => i.india_status === '9(4) Nội địa').slice(0, 3).forEach((item, idx) => {
    prioritiesHtml += `<div class="priority-item"><strong>Ưu tiên ${idx + 1}: ${item.formulation}</strong><br>Trạng thái: ${item.india_status} — ${item.vietnam_status}</div>`;
  });
  document.getElementById('priorities').innerHTML = prioritiesHtml || '<p>Không có khuyến nghị đặc biệt cho lựa chọn này.</p>';
});
