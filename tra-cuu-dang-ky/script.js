document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    const quickTags = document.getElementById('quickTags');
    const reportContainer = document.getElementById('reportContainer');

    function renderReport(query) {
        const database = window.DOSSIER_DATABASE || [];
        const q = query.toLowerCase().trim();

        if (!q) {
            // Default show Nitenpyram or first item as featured Suman report
            renderDossierCard(database[0]);
            return;
        }

        const matched = database.find(item => 
            item.active.toLowerCase().includes(q) || 
            item.cas.toLowerCase().includes(q) ||
            item.group.toLowerCase().includes(q)
        );

        if (matched) {
            renderDossierCard(matched);
            return;
        }

        const vietnamMatches = (window.VN_CATALOG || []).filter(item =>
            item.active.toLowerCase().includes(q)
        );
        if (vietnamMatches.length) {
            renderVietnamCatalogReport(query, vietnamMatches);
            return;
        }

        renderNewActiveReport(query);
    }

    function escapeHtml(value) {
        return String(value || '').replace(/[&<>'"]/g, char => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        })[char]);
    }

    function renderVietnamCatalogReport(query, matches) {
        const rows = matches.flatMap(item => item.records.map(record => ({
            ...record, active: item.active
        })));
        reportContainer.innerHTML = `
            <div class="dossier-report">
                <div class="report-header">
                    <div class="report-title-row">
                        <div>
                            <h2>Kết quả tra cứu: ${escapeHtml(query)}</h2>
                            <p class="report-subtitle">Nguồn nền: Phụ lục I Thông tư 75/2025/TT-BNNMT · ${matches.length} công thức hoạt chất phù hợp</p>
                        </div>
                        <span class="status-tag status-pending">Dữ liệu Việt Nam · Chưa đối chiếu quốc tế</span>
                    </div>
                    <div class="report-stats-grid">
                        <div class="stat-card"><span class="number">${matches.length}</span><span class="label">Công thức hoạt chất</span></div>
                        <div class="stat-card"><span class="number">${rows.length}</span><span class="label">Bản ghi sản phẩm</span></div>
                        <div class="stat-card"><span class="number">—</span><span class="label">CIB&RC đang đối chiếu</span></div>
                        <div class="stat-card"><span class="number">—</span><span class="label">ICAMA đang đối chiếu</span></div>
                    </div>
                </div>
                <div class="report-body">
                    <div class="summary-box"><strong>Kết luận sơ bộ:</strong> Từ khóa xuất hiện trong Danh mục thuốc BVTV được phép sử dụng tại Việt Nam. Bảng dưới đây là dữ liệu trích xuất từ tài liệu nguồn; cần kiểm tra lại bản PDF pháp quy trước khi sử dụng cho hồ sơ đăng ký.</div>
                    <h3 class="report-section-title">1. Bản ghi tại Việt Nam</h3>
                    <div class="table-scroll"><table class="dossier-table">
                        <thead><tr><th>STT</th><th>Hoạt chất / Công thức</th><th>Tên thương phẩm</th><th>Cây trồng – đối tượng</th><th>Đơn vị đăng ký</th><th>Trang nguồn</th></tr></thead>
                        <tbody>${rows.map(r => `<tr><td>${escapeHtml(r.stt)}</td><td><strong>${escapeHtml(r.active)}</strong></td><td>${escapeHtml(r.trade)}</td><td>${escapeHtml(r.pest)}</td><td>${escapeHtml(r.applicant)}</td><td>${escapeHtml(r.page)}</td></tr>`).join('')}</tbody>
                    </table></div>
                    <h3 class="report-section-title">2. Đối chiếu quốc tế</h3>
                    <div class="summary-box"><strong>Ấn Độ – CIB&RC:</strong> Chưa có bản ghi đã xác minh trong kho hiện tại.<br><strong>Trung Quốc – ICAMA:</strong> Chưa có bản ghi đã xác minh trong kho hiện tại. Hệ thống không tự tạo số đăng ký.</div>
                </div>
            </div>`;
    }

    function renderNewActiveReport(query) {
        reportContainer.innerHTML = `
            <div class="dossier-report">
                <div class="report-header"><div class="report-title-row"><div><h2>Hồ sơ sơ bộ: ${escapeHtml(query)}</h2><p class="report-subtitle">Hoạt chất mới hoặc chưa nhận diện trong kho dữ liệu hiện tại</p></div><span class="status-tag status-pending">Cần thẩm định đăng ký mới</span></div></div>
                <div class="report-body">
                    <div class="summary-box"><strong>Tình trạng Việt Nam:</strong> Không tìm thấy từ khóa này trong dữ liệu đã trích xuất từ Phụ lục I Thông tư 75/2025. Điều này không tự động khẳng định hoạt chất bị cấm; cần kiểm tra tên đồng nghĩa, CAS và tài liệu pháp quy gốc.</div>
                    <table class="dossier-table"><thead><tr><th>Thị trường</th><th>Kết quả hiện tại</th><th>Hành động đề xuất</th></tr></thead><tbody>
                        <tr><td>🇻🇳 Việt Nam</td><td>Chưa tìm thấy trong kho</td><td>Kiểm tra tên đồng nghĩa/CAS và quy trình đăng ký hoạt chất mới</td></tr>
                        <tr><td>🇮🇳 CIB&RC Ấn Độ</td><td>Chưa đối chiếu</td><td>Tra cứu technical, 9(3), 9(4) và formulation</td></tr>
                        <tr><td>🇨🇳 ICAMA Trung Quốc</td><td>Chưa đối chiếu</td><td>Tra cứu số PD/LS, registrant và công thức</td></tr>
                    </tbody></table>
                </div>
            </div>`;
    }

    function renderDossierCard(item) {
        reportContainer.innerHTML = `
            <div class="dossier-report">
                <div class="report-header">
                    <div class="report-title-row">
                        <div>
                            <h2>${item.active} (${item.group})</h2>
                            <p class="report-subtitle">Mã CAS: <code>${item.cas}</code> | Cơ chế tác động: ${item.irac}</p>
                        </div>
                        <div class="badge-group">
                            <span class="status-tag status-active">Báo cáo chuẩn Suman 3 Trụ Cột</span>
                        </div>
                    </div>
                    
                    <div class="report-stats-grid">
                        <div class="stat-card">
                            <span class="number">${item.stats.total_formulations}</span>
                            <span class="label">Tổng công thức đánh giá</span>
                        </div>
                        <div class="stat-card">
                            <span class="number">${item.stats.india_94}</span>
                            <span class="label">Đăng ký 9(4) Ấn Độ</span>
                        </div>
                        <div class="stat-card">
                            <span class="number">${item.stats.india_93}</span>
                            <span class="label">Đăng ký 9(3) Ấn Độ</span>
                        </div>
                        <div class="stat-card">
                            <span class="number">${item.stats.vietnam_listed}</span>
                            <span class="label">Đã có trong Danh mục VN</span>
                        </div>
                    </div>
                </div>

                <div class="report-body">
                    <div class="summary-box">
                        <strong>Tổng quan chiến lược:</strong> ${item.summary}
                    </div>

                    <h3 class="report-section-title">1. Bảng Xếp Hạng Ưu Tiên & Cơ Hội Đăng Ký</h3>
                    <table class="dossier-table">
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Sản phẩm đề xuất</th>
                                <th>Trạng thái pháp lý</th>
                                <th>Lý do & Cơ hội thương mại</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${item.priorities.map((p, idx) => `
                                <tr>
                                    <td><strong>${idx + 1}</strong></td>
                                    <td><strong>${p.product}</strong></td>
                                    <td><span class="status-tag status-active">${p.status}</span></td>
                                    <td>${p.rationale}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    <h3 class="report-section-title">2. Đối Chiếu 3 Trụ Cột Pháp Lý (VN - Ấn Độ - Trung Quốc)</h3>
                    <div class="pillar-tabs" id="pillarTabs-${item.id}">
                        <button class="pillar-tab-btn active" data-pane="vn">🇻🇳 1. Việt Nam (Thông tư 75)</button>
                        <button class="pillar-tab-btn" data-pane="india">🇮🇳 2. Ấn Độ (CIB&RC)</button>
                        <button class="pillar-tab-btn" data-pane="china">🇨🇳 3. Trung Quốc (ICAMA)</button>
                    </div>

                    <div class="pillar-content-area">
                        <!-- Pane VN -->
                        <div class="pillar-pane vn active">
                            <table class="dossier-table">
                                <thead>
                                    <tr>
                                        <th>STT</th>
                                        <th>Sản phẩm / Hàm lượng & Dạng</th>
                                        <th>Trạng thái VN</th>
                                        <th>Cây trồng & Đối tượng phòng trừ</th>
                                        <th>Đơn vị đăng ký</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${item.formulations.map(f => `
                                        <tr>
                                            <td>${f.no}</td>
                                            <td><strong>${f.product}</strong><br><small style="color:#64748b">${f.note}</small></td>
                                            <td><span class="status-tag ${f.vn_status.includes('Đã có') ? 'status-active' : 'status-pending'}">${f.vn_status}</span></td>
                                            <td>${f.crop_pest}</td>
                                            <td>${f.applicant}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>

                        <!-- Pane India -->
                        <div class="pillar-pane india">
                            <table class="dossier-table">
                                <thead>
                                    <tr>
                                        <th>Phân loại CIB&RC</th>
                                        <th>Sản phẩm / Hàm lượng</th>
                                        <th>Công ty sở hữu</th>
                                        <th>Loại đăng ký</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${item.india.map(i => `
                                        <tr>
                                            <td><span class="status-tag status-active">${i.registration}</span></td>
                                            <td><strong>${i.product}</strong><br><small style="color:#64748b">${i.formulation}</small></td>
                                            <td>${i.company}</td>
                                            <td>${i.type}</td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>

                        <!-- Pane China -->
                        <div class="pillar-pane china">
                            <table class="dossier-table">
                                <thead>
                                    <tr>
                                        <th>Mã ICAMA (PD/LS)</th>
                                        <th>Tên sản phẩm & Hàm lượng</th>
                                        <th>Đơn vị đăng ký (Registrant)</th>
                                        <th>Loại hình</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    ${item.china.map(c => `
                                        <tr>
                                            <td><code>${c.registration}</code></td>
                                            <td><strong>${c.product}</strong><br><small style="color:#64748b">${c.formulation}</small></td>
                                            <td>${c.company}</td>
                                            <td><span class="status-tag status-pending">${c.type}</span></td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Bind pillar tabs
        const tabsWrapper = document.getElementById(`pillarTabs-${item.id}`);
        if (tabsWrapper) {
            const btns = tabsWrapper.querySelectorAll('.pillar-tab-btn');
            const parentPane = tabsWrapper.nextElementSibling;
            btns.forEach(btn => {
                btn.addEventListener('click', () => {
                    btns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const paneName = btn.getAttribute('data-pane');
                    parentPane.querySelectorAll('.pillar-pane').forEach(p => {
                        p.classList.toggle('active', p.classList.contains(paneName));
                    });
                });
            });
        }
    }

    searchInput.addEventListener('input', (e) => {
        renderReport(e.target.value);
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        renderReport('');
    });

    quickTags.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tag')) {
            const activeName = e.target.getAttribute('data-active');
            searchInput.value = activeName;
            renderReport(activeName);
        }
    });

    // Initial render default report (Nitenpyram)
    renderReport('Nitenpyram');
});
