document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('searchInput');
  const clear = document.getElementById('clearSearch');
  const tags = document.getElementById('quickTags');
  const container = document.getElementById('reportContainer');
  const esc = v => String(v ?? '—').replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const status = value => `<span class="status-tag ${/chưa|đang/i.test(value) ? 'status-pending' : 'status-active'}">${esc(value)}</span>`;
  const stateGuide = `
    <section class="suman-section"><h3>2. Hướng dẫn đọc trạng thái pháp lý</h3>
      <div class="guide-grid">
        <div><b>9(4) Nội địa</b><span>Sản phẩm có đăng ký sử dụng nội địa tại Ấn Độ.</span></div>
        <div><b>9(3) Xuất khẩu</b><span>Hồ sơ phục vụ xuất khẩu; cần xác minh tình trạng công thức.</span></div>
        <div><b>Đã có tại Việt Nam</b><span>Có bản ghi trong Phụ lục I Thông tư 75/2025.</span></div>
        <div><b>Chưa đối chiếu</b><span>Không phải kết luận “không có”; cần kiểm tra nguồn chính thức.</span></div>
      </div>
    </section>`;
  function table(head, body, cls='') { return `<div class="table-scroll"><table class="dossier-table ${cls}"><thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`; }
  function notice(market, text) { return `<div class="verification-note"><b>${market}:</b> ${text}</div>`; }

  function render(item) {
    const fs = item.formulations || [];
    const priorities = item.priorities || [];
    const india = item.india || [];
    const china = item.china || [];
    const hasInternational = india.some(x => !/chưa đối chiếu|đang tra cứu/i.test(x.registration||'')) || china.some(x => !/chưa đối chiếu|đang tra cứu/i.test(x.registration||''));
    const headerStats = [
      ['Tổng công thức', item.stats?.total_formulations ?? fs.length],
      ['CIB&RC 9(4)', item.stats?.india_94 ?? 0],
      ['CIB&RC 9(3)', item.stats?.india_93 ?? 0],
      ['Bản ghi Việt Nam', item.stats?.vietnam_listed ?? fs.length]
    ];
    const priorityRows = priorities.length ? priorities.map((p,i)=>`<tr><td>${i+1}</td><td><b>${esc(p.product)}</b></td><td>${status(p.status || p.india_cib || 'Chưa đối chiếu')}</td><td>${esc(p.rationale || p.crop_pest || 'Cần thẩm định chuyên sâu')}</td></tr>`).join('') : `<tr><td>1</td><td><b>Chưa xếp hạng tự động</b></td><td>${status('Cần đối chiếu')}</td><td>Kho dữ liệu Việt Nam đã nhận diện bản ghi; chưa đủ dữ liệu CIB&RC/ICAMA để đưa ra ưu tiên đăng ký.</td></tr>`;
    const vnRows = fs.map((f,i)=>`<tr><td>${i+1}</td><td><b>${esc(f.product)}</b><br><small>${esc(f.note||'Phụ lục I TT75')}</small></td><td>${status(f.vn_status || 'Có trong Danh mục VN')}</td><td>${esc(f.crop_pest)}</td><td>${esc(f.applicant)}</td></tr>`).join('');
    const indiaRows = india.map(x=>`<tr><td>${status(x.registration)}</td><td><b>${esc(x.product)}</b><br><small>${esc(x.formulation)}</small></td><td>${esc(x.company)}</td><td>${esc(x.type)}</td></tr>`).join('');
    const chinaRows = china.map(x=>`<tr><td>${status(x.registration)}</td><td><b>${esc(x.product)}</b><br><small>${esc(x.formulation)}</small></td><td>${esc(x.company)}</td><td>${esc(x.type)}</td></tr>`).join('');
    container.innerHTML = `<article class="suman-document">
      <header class="suman-cover">
        <div class="cover-kicker">AGROTECH TRƯỜNG LÂM · BÁO CÁO TRA CỨU PHÁP LÝ</div>
        <h2>ĐÁNH GIÁ KHẢ NĂNG ĐĂNG KÝ<br><strong>${esc(item.active).toUpperCase()}</strong></h2>
        <p>Đối chiếu danh mục Việt Nam, CIB&RC Ấn Độ và ICAMA Trung Quốc</p>
        <div class="cover-meta"><span>Hoạt chất: <b>${esc(item.active)}</b></span><span>CAS: <b>${esc(item.cas)}</b></span><span>Ngày tra cứu: <b>${new Date().toLocaleDateString('vi-VN')}</b></span></div>
      </header>
      <section class="suman-section executive"><h3>1. Tóm tắt điều hành</h3><p>${esc(item.summary || 'Báo cáo tự động được tạo từ dữ liệu danh mục hiện có.')}</p><p><b>Nhóm/cơ chế:</b> ${esc(item.group)} · ${esc(item.irac)}</p><div class="report-stats-grid">${headerStats.map(s=>`<div class="stat-card"><span class="number">${esc(s[1])}</span><span class="label">${s[0]}</span></div>`).join('')}</div></section>
      ${stateGuide}
      <section class="suman-section"><h3>3. Bảng ưu tiên cơ hội đăng ký</h3>${table(['Ưu tiên','Sản phẩm/công thức','Trạng thái','Cơ sở đánh giá'],priorityRows)}</section>
      <section class="suman-section"><h3>4. Đánh giá chi tiết tại Việt Nam</h3>${notice('Nguồn', 'Phụ lục I Thông tư 75/2025/TT-BNNMT. Các bản ghi cần được đối chiếu lại với văn bản gốc trước khi dùng cho hồ sơ pháp lý.')}${table(['STT','Tên thương phẩm / Dạng','Tình trạng VN','Cây trồng – đối tượng','Tổ chức đề nghị đăng ký'],vnRows)}</section>
      <section class="suman-section"><h3>5. Đối chiếu CIB&RC Ấn Độ</h3>${!hasInternational ? notice('Mức xác minh', 'Chưa có dữ liệu quốc tế đã xác minh cho hoạt chất/công thức này. Không suy luận trạng thái 9(3), 9(4) hoặc khả năng cung ứng.') : ''}${table(['Phân loại / Số hồ sơ','Sản phẩm – hàm lượng','Registrant / công ty','Loại hình'],indiaRows)}</section>
      <section class="suman-section"><h3>6. Đối chiếu ICAMA Trung Quốc</h3>${table(['Mã PD/LS','Sản phẩm – hàm lượng','Registrant','Loại hình'],chinaRows)}</section>
      <section class="suman-section conclusion"><h3>7. Kết luận & khuyến nghị</h3><ol><li><b>Việt Nam:</b> ${fs.length ? `đã ghi nhận ${fs.length} bản ghi liên quan trong danh mục trích xuất.` : 'chưa có bản ghi trong kho hiện tại.'}</li><li><b>Ấn Độ và Trung Quốc:</b> chỉ sử dụng thông tin có nhãn xác minh; phần “chưa đối chiếu” cần nghiên cứu hồ sơ nguồn.</li><li><b>Khuyến nghị hành động:</b> xác nhận CAS/tên đồng nghĩa, technical source, CIB certificate/ICAMA registration, specification, CoA, MSDS và lộ trình khảo nghiệm Việt Nam trước khi quyết định đầu tư.</li></ol></section>
      <footer class="report-disclaimer">Tài liệu sàng lọc chiến lược, không thay thế ý kiến tư vấn pháp lý hoặc xác nhận của cơ quan quản lý.</footer>
    </article>`;
  }
  function find(q) { const d=window.DOSSIER_DATABASE||[]; const x=q.toLowerCase().trim(); return d.find(i=>i.active.toLowerCase()===x)||d.find(i=>i.active.toLowerCase().includes(x)||i.id.includes(x)); }
  function run(q) { const item=find(q); if(item) render(item); else container.innerHTML=`<div class="no-results"><div class="no-results-icon">🔍</div><h3>Chưa nhận diện được hoạt chất “${esc(q)}”</h3><p>Hãy thử tên hoạt chất, tên đồng nghĩa hoặc CAS. Khi chưa có bản ghi, hệ thống không tự tạo dữ liệu pháp lý.</p></div>`; }
  input.addEventListener('input',e=>run(e.target.value)); clear.addEventListener('click',()=>{input.value='';run('Nitenpyram')}); tags.addEventListener('click',e=>{if(e.target.matches('.filter-tag')){input.value=e.target.dataset.active;run(input.value)}}); run('Nitenpyram');
});
