document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const resultsContainer = document.getElementById('resultsContainer');
    const resultsSummary = document.getElementById('resultsSummary');
    const tableBody = document.getElementById('tableBody');
    const quickTags = document.querySelectorAll('.quick-tags button');

    function performSearch(query) {
        const q = query.trim().toLowerCase();
        const records = window.REGULATORY_DATA.records;
        
        let matched = [];
        if (!q) {
            matched = records; // show all or top if empty
        } else {
            matched = records.filter(r => 
                r.active.toLowerCase().includes(q) ||
                r.product.toLowerCase().includes(q) ||
                r.market.toLowerCase().includes(q) ||
                r.company.toLowerCase().includes(q) ||
                r.formulation.toLowerCase().includes(q) ||
                r.target.toLowerCase().includes(q) ||
                r.note.toLowerCase().includes(q)
            );
        }

        resultsContainer.classList.remove('hidden');
        resultsSummary.innerHTML = `Kết quả tra cứu: tìm thấy <strong>${matched.length}</strong> bản ghi phù hợp cho từ khóa &ldquo;${query || 'Tất cả dữ liệu'}&rdquo;.`;

        let html = '';
        if (matched.length === 0) {
            html = `<tr><td colspan="8" style="text-align: center; padding: 30px; color: #666;">Không tìm thấy bản ghi phù hợp. Vui lòng thử lại với từ khóa khác (ví dụ: Mandipropamid, Spiromesifen, Broflanilide...).</td></tr>`;
        } else {
            matched.forEach(r => {
                html += `<tr>
                    <td><strong>${r.active}</strong></td>
                    <td>${r.market}</td>
                    <td>${r.product}</td>
                    <td><code>${r.registration}</code></td>
                    <td>${r.company}</td>
                    <td>${r.formulation}</td>
                    <td>${r.target || '—'}</td>
                    <td><small>${r.note || '—'}</small></td>
                </tr>`;
            });
        }
        tableBody.innerHTML = html;
        resultsContainer.scrollIntoView({ behavior: 'smooth' });
    }

    searchBtn.addEventListener('click', () => {
        performSearch(searchInput.value);
    });

    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch(searchInput.value);
        }
    });

    quickTags.forEach(btn => {
        btn.addEventListener('click', () => {
            const val = btn.getAttribute('data-query');
            searchInput.value = val;
            performSearch(val);
        });
    });

    // Initial load: show all records summary or prompt
});
