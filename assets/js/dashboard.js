/* =====================================================
   APPZONE – dashboard.js
   Admin dashboard charts and interactions
   ===================================================== */

(function () {
    'use strict';

    /* ── 1. CHART.JS MINI CHARTS ──────────────────────── */
    function initCharts() {
        if (typeof Chart === 'undefined') return;

        Chart.defaults.color = getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#6b7280';
        Chart.defaults.borderColor = getComputedStyle(document.documentElement).getPropertyValue('--border').trim() || '#E2E4F0';

        const primary = '#6C5CE7';
        const secondary = '#00CEFF';
        const tertiary = '#FD79A8';

        /* Revenue Chart */
        const revenueCtx = document.getElementById('revenueChart');
        if (revenueCtx) {
            new Chart(revenueCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                    datasets: [{
                        label: 'Revenue ($)',
                        data: [12000, 18500, 14000, 22000, 19500, 27000, 24000, 31000, 28500, 35000, 32000, 42000],
                        borderColor: primary,
                        backgroundColor: 'rgba(108,92,231,.12)',
                        tension: 0.45,
                        fill: true,
                        pointBackgroundColor: primary,
                        pointRadius: 4,
                        pointHoverRadius: 7,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: false, ticks: { callback: v => '$' + (v / 1000).toFixed(0) + 'k' } }
                    }
                }
            });
        }

        /* Downloads Chart */
        const dlCtx = document.getElementById('downloadsChart');
        if (dlCtx) {
            new Chart(dlCtx, {
                type: 'bar',
                data: {
                    labels: ['Games', 'Education', 'Productivity', 'Entertainment', 'Social', 'Health'],
                    datasets: [{
                        label: 'Downloads (K)',
                        data: [182, 94, 76, 138, 115, 62],
                        backgroundColor: [primary, secondary, tertiary, '#fd7e14', '#20c997', '#0dcaf0'],
                        borderRadius: 8,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, ticks: { callback: v => v + 'K' } }
                    }
                }
            });
        }

        /* Users Donut */
        const usersCtx = document.getElementById('usersChart');
        if (usersCtx) {
            new Chart(usersCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Android', 'iOS', 'Web', 'Others'],
                    datasets: [{
                        data: [54, 28, 13, 5],
                        backgroundColor: [primary, secondary, tertiary, '#a29bfe'],
                        borderWidth: 0,
                        hoverOffset: 6,
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: { padding: 16, boxWidth: 12 }
                        }
                    }
                }
            });
        }

        /* Category Pie */
        const catCtx = document.getElementById('categoryChart');
        if (catCtx) {
            new Chart(catCtx, {
                type: 'polarArea',
                data: {
                    labels: ['Education', 'Productivity', 'Entertainment', 'Lifestyle', 'Finance'],
                    datasets: [{
                        data: [30, 25, 20, 15, 10],
                        backgroundColor: [
                            'rgba(108,92,231,.7)',
                            'rgba(0,206,255,.7)',
                            'rgba(253,121,168,.7)',
                            'rgba(253,126,20,.7)',
                            'rgba(32,201,151,.7)',
                        ],
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { position: 'bottom', labels: { padding: 12, boxWidth: 12 } } }
                }
            });
        }
    }

    /* ── 2. DASHBOARD ACTIVE NAV ──────────────────────── */
    function initActiveNav() {
        const links = document.querySelectorAll('.sidebar-nav a');
        const sections = document.querySelectorAll('.dash-section');

        function setActive(id) {
            links.forEach(l => {
                l.classList.toggle('active', l.getAttribute('href') === '#' + id);
            });
        }

        links.forEach(link => {
            link.addEventListener('click', e => {
                const href = link.getAttribute('href');
                if (!href || !href.startsWith('#')) return;
                e.preventDefault();
                const target = document.getElementById(href.slice(1));
                if (target) target.scrollIntoView({ behavior: 'smooth' });
            });
        });

        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) setActive(e.target.id);
            });
        }, { threshold: 0.3 });

        sections.forEach(s => io.observe(s));
    }

    /* ── 3. DATA TABLES (search + sort) ──────────────── */
    function initTables() {
        document.querySelectorAll('.dash-searchable').forEach(wrapper => {
            const input = wrapper.querySelector('.table-search');
            const rows = wrapper.querySelectorAll('tbody tr');
            if (!input) return;

            input.addEventListener('input', () => {
                const q = input.value.toLowerCase();
                rows.forEach(row => {
                    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
                });
            });
        });
    }

    /* ── 4. DASHBOARD NOTIFICATIONS ──────────────────── */
    function initNotifications() {
        const bell = document.getElementById('dash-bell');
        const dropdown = document.getElementById('notif-dropdown');
        if (!bell || !dropdown) return;

        bell.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('show');
        });

        document.addEventListener('click', () => {
            dropdown.classList.remove('show');
        });
    }

    /* ── 5. THEME IN DASHBOARD ────────────────────────── */
    function refreshChartsOnTheme() {
        const observer = new MutationObserver(() => {
            // Destroy and re-init would be ideal; for simplicity we just update colors
            Chart.helpers.each(Chart.instances, chart => {
                chart.options.scales?.x && (chart.options.scales.x.grid.color = getComputedStyle(document.documentElement).getPropertyValue('--border').trim());
                chart.update();
            });
        });
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }

    /* ── 6. INIT ──────────────────────────────────────── */
    document.addEventListener('DOMContentLoaded', () => {
        initCharts();
        initActiveNav();
        initTables();
        initNotifications();
        refreshChartsOnTheme();
    });

})();
