document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('dossierContainer');
    const searchInput = document.getElementById('searchInput');
    const clearBtn = document.getElementById('clearSearch');
    const quickTags = document.getElementById('quickTags');
    const resultCount = document.getElementById('resultCount');
    const noResults = document.getElementById('noResults');

    let currentFilter = 'all';
    let searchQuery = '';

    function renderDossiers() {
        const dossiers = window.DOSSIER_DATA || [];
        
        const filtered = dossiers.filter(item => {
            const matchTag = (currentFilter === 'all' || item.active.toLowerCase() === currentFilter.toLowerCase());
            
            const q = searchQuery.toLowerCase().trim();
            if (!q) return matchTag;

            const searchableText = [
                item.active,
                item.cas || '',
                item.summary || '',
                ...(item.vietnam || []).map(v => `${v.product} ${v.formulation} ${v.target} ${v.applicant} ${v.status}`),
                ...(item.india || []).map(i => `${i.registration} ${i.product} ${i.company} ${i.formulation} ${i.type}`),
                ...(item.china || []).map(c => `${c.registration} ${c.product} ${c.company} ${c.formulation} ${c.type}`)
            ].join(' ').toLowerCase();

            return matchTag && searchableText.includes(q);
        });

        resultCount.textContent = `Hiển thị ${filtered.length} / ${dossiers.length} hoạt chất chuyên sâu`;

        if (filtered.length === 0) {
            container.innerHTML = '';
            noResults.classList.remove('hidden');
            return;
        }

        noResults.classList.add('hidden');
        container.innerHTML = filtered.map((item, idx) => {
            const cardId = `dossier-${idx}`;
            return `
                <div class="dossier-card">
                    <div class="dossier-header">
                        <div class="dossier-title-area">
                            <h3>${item.active}</h3>
                            <div class="dossier-meta-badges">
                                ${item.cas ? `<span class="badge badge-cas">CAS: ${item.cas}</span>` : ''}
                                ${item.irac ? `<span class="badge badge-irac">IRAC / FRAC: ${item.irac}</span>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="dossier-summary">
                        <strong>Tổng quan chiến lược:</strong> ${item.summary}
                    </div>
                    <div class="dossier-tabs-nav" data-target="${cardId}">
                        <button class="tab-btn active" data-tab="vn">🇻🇳 Tình trạng Việt Nam (${(item.vietnam || []).length})</button>
                        <button class="tab-btn" data-tab="india">🇮🇳 CIB&RC Ấn Độ (${(item.india || []).length})</button>
                        <button class="tab-btn" data-tab="china">🇨🇳 ICAMA Trung Quốc (${(item.china || []).length})</button>
                    </div>
                    <div class="dossier-tab-content">
                        <!-- TAB VIETNAM -->
                        <div class="tab-pane vn active">
                            <table class="dossier-table">
                               <thead>
                                   <tr>
                                       <th>Tên thương phẩm / Dạng</th>
                                       <th>Đối tượng & Cây trồng</th>
                                       <th>Đơn vị đề nghị / Sở hữu</th>
                                       <th>Trạng thái pháp lý</th>
                                   </tr>
                               </thead>
                               <tbody>
                                   ${(item.vietnam || []).map(v => `
                                       <tr>
                                           <td><strong>${v.product}</strong><br><small style="color:#64748b">${v.formulation}</small></td>
                                           <td>${v.target}</td>
                                           <td>${v.applicant}</td>
                                           <td><span class="status-tag ${v.status.includes('Đã có') ? 'status-active' : 'status-pending'}">${v.status}</span></td>
                                       </tr>
                                   `).join('')}
                               </tbody>
                            </table>
                        </div>
                        <!-- TAB INDIA -->
                        <div class="tab-pane india">
                            <table class="dossier-table">
                               <thead>
                                   <tr>
                                       <th>Số đăng ký / RC</th>
                                       <th>Tên thương phẩm / Hàm lượng</th>
                                       <th>Công ty sở hữu</th>
                                       <th>Loại đăng ký (9(3)/9(4))</th>
                                   </tr>
                               </thead>
                               <tbody>
                                   ${(item.india || []).map(i => `
                                       <tr>
                                           <td><code>${i.registration}</code></td>
                                           <td><strong>${i.product}</strong><br><small style="color:#64748b">${i.formulation}</small></td>
                                           <td>${i.company}</td>
                                           <td><span class="status-tag status-active">${i.type}</span></td>
                                       </tr>
                                   `).join('')}
                               </tbody>
                            </table>
                        </div>
                        <!-- TAB CHINA -->
                        <div class="tab-pane china">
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
                                   ${(item.china || []).map(c => `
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
            `;
        }).join('');

        // Bind tab clicks
        document.querySelectorAll('.dossier-tabs-nav').forEach(nav => {
            const buttons = nav.querySelectorAll('.tab-btn');
            const cardContent = nav.nextElementSibling;
            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const tabName = btn.getAttribute('data-tab');
                    cardContent.querySelectorAll('.tab-pane').forEach(pane => {
                        pane.classList.toggle('active', pane.classList.contains(tabName));
                    });
                });
            });
        });
    }

    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderDossiers();
    });

    clearBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        renderDossiers();
    });

    quickTags.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-tag')) {
            quickTags.querySelectorAll('.filter-tag').forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            currentFilter = e.target.getAttribute('data-active');
            renderDossiers();
        }
    });

    renderDossiers();
});
