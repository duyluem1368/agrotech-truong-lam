document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    const quickTags = document.getElementById('quickTags');
    const reportContainer = document.getElementById('reportContainer');

    function renderReport(query) {
        const db = window.REPORTS_DB || [];
        const q = query.toLowerCase().trim();

        if (!q) {
            renderReportCard(db[0]);
            return;
        }

        const matched = db.find(item => 
            item.active.toLowerCase().includes(q) || 
            item.id.includes(q)
        );

        if (!matched) {
            reportContainer.innerHTML = `
                <div class="no-results">
                    <div class="no-results-icon">🔍</div>
                    <h3>Không tìm thấy báo cáo cho hoạt chất "${query}"</h3>
                    <p>Vui lòng thử lại với tên hoạt chất khác (ví dụ: Nitenpyram, Abamectin, Buprofezin, Mandipropamid...).</p>
                </div>
            `;
            return;
        }

        renderReportCard(matched);
    }

    function renderReportCard(item) {
        reportContainer.innerHTML = `
            <div class="dossier-report">
                <div class="report-header">
                    <div class="report-title-row">
                        <div>
                            <h2>Báo Cáo Chuyên Sâu: ${item.active}</h2>
                            <p class="report-subtitle">Định dạng chuẩn Suman Chemical Industries · Đối chiếu 3 trụ cột (VN - Ấn Độ - Trung Quốc)</p>
                        </div>
                        <div class="badge-group">
                            <span class="status-tag status-active">Bản Báo Cáo Chuẩn</span>
                        </div>
                    </div>
                </div>
                <div class="report-body">
                    <pre class="suman-report-pre">${escapeHtml(item.content)}</pre>
                </div>
            </div>
        `;
    }

    function escapeHtml(str) {
        return String(str || '').replace(/[&<>'"]/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
        })[c]);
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

    // Initial render
    renderReport('Nitenpyram');
});
