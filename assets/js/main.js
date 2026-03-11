(function () {
    'use strict';

    const THEME_KEY = 'az-theme';

    function getTheme() {
        return localStorage.getItem(THEME_KEY) || 'dark';
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(THEME_KEY, theme);
        document.querySelectorAll('.theme-toggle').forEach(btn => {
            btn.innerHTML = theme === 'dark' ? '<i class="bi bi-sun-fill"></i>' : '<i class="bi bi-moon-fill"></i>';
            btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
        });
    }

    function initTheme() {
        applyTheme(getTheme());
        document.querySelectorAll('.theme-toggle').forEach(btn => {
            btn.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme') || 'light';
                applyTheme(current === 'dark' ? 'light' : 'dark');
            });
        });
    }

    function initBackToTop() {
        const btn = document.getElementById('back-to-top');
        if (!btn) return;
        window.addEventListener('scroll', () => {
            btn.classList.toggle('show', window.scrollY > 400);
        });
        btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    function initReveal() {
        const els = document.querySelectorAll('.reveal');
        if (!els.length) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    e.target.classList.add('visible');
                    io.unobserve(e.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '0px 0px -50px 0px' });
        els.forEach(el => io.observe(el));
    }

    function initProgressBar() {
        const bar = document.querySelector('.reading-progress');
        if (!bar) return;
        window.addEventListener('scroll', () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            const pct = total > 0 ? (window.scrollY / total) * 100 : 0;
            bar.style.width = pct + '%';
        });
    }

    function initNavbarShrink() {
        const nav = document.querySelector('.az-navbar');
        if (!nav) return;
        window.addEventListener('scroll', () => {
            nav.style.boxShadow = window.scrollY > 20 ? 'var(--shadow-md)' : '';
        });
    }

    function initCatFilter() {
        document.querySelectorAll('.cat-filter').forEach(container => {
            const btns = container.querySelectorAll('.cat-btn');
            btns.forEach(btn => {
                btn.addEventListener('click', () => {
                    btns.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const cat = btn.dataset.filter;
                    
                    // Filter app cards on Home/Services Page
                    const appCards = document.querySelectorAll('[data-cat]');
                    if (appCards.length > 0) {
                        appCards.forEach(card => {
                            if (card.classList.contains('blog-card-wrapper')) return; // handled by blog pagination
                            const cardCat = card.dataset.cat;
                            if (cat === 'all' || cardCat === cat) {
                                card.style.display = 'block';
                                setTimeout(() => card.classList.add('visible'), 10);
                            } else {
                                card.style.display = 'none';
                                card.classList.remove('visible');
                            }
                        });
                    }
                    
                    if (typeof initBlogPagination === 'function') {
                        initBlogPagination(cat);
                    }
                });
            });
        });
    }

    function initServiceTabs() {
        const btns = document.querySelectorAll('.service-tab-btn');
        if (!btns.length) return;
        btns.forEach(btn => {
            btn.addEventListener('click', () => {
                btns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const target = btn.dataset.target;
                document.querySelectorAll('.service-tab-content').forEach(panel => {
                    panel.classList.toggle('active', panel.id === target);
                });
            });
        });
    }

    function initAuthTabs() {
        const tabs = document.querySelectorAll('.auth-tab');
        const panels = document.querySelectorAll('.auth-panel');
        if (!tabs.length) return;
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const target = tab.dataset.target;
                panels.forEach(p => {
                    p.style.display = p.id === target ? 'block' : 'none';
                });
            });
        });
    }

    function initPasswordToggle() {
        document.querySelectorAll('.toggle-password').forEach(icon => {
            icon.addEventListener('click', () => {
                const input = icon.closest('.input-group-custom').querySelector('input');
                if (!input) return;
                const isText = input.type === 'text';
                input.type = isText ? 'password' : 'text';
                icon.className = isText ? 'bi bi-eye toggle-password' : 'bi bi-eye-slash toggle-password';
            });
        });
    }

    function initSearch() {
        const searchInput = document.getElementById('blog-search');
        if (!searchInput) return;
        searchInput.addEventListener('input', () => {
            const q = searchInput.value.toLowerCase().trim();
            document.querySelectorAll('.blog-card-wrapper').forEach(card => {
                const title = card.querySelector('.blog-title')?.textContent.toLowerCase() || '';
                card.style.display = !q || title.includes(q) ? '' : 'none';
            });
        });
    }

    function initCounters() {
        const counters = document.querySelectorAll('.stat-num[data-count]');
        if (!counters.length) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (!e.isIntersecting) return;
                const el = e.target;
                const target = parseInt(el.dataset.count, 10);
                const suffix = el.dataset.suffix || '';
                let start = 0;
                const duration = 1600;
                const stepTime = 16;
                const steps = Math.ceil(duration / stepTime);
                const inc = target / steps;
                const timer = setInterval(() => {
                    start = Math.min(start + inc, target);
                    el.textContent = Math.floor(start).toLocaleString() + suffix;
                    if (start >= target) clearInterval(timer);
                }, stepTime);
                io.unobserve(el);
            });
        }, { threshold: 0.3 });
        counters.forEach(el => io.observe(el));
    }

    function initCountdown() {
        const wrapper = document.getElementById('countdown');
        if (!wrapper) return;
        const targetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
        function pad(n) { return String(n).padStart(2, '0'); }
        function tick() {
            const diff = targetDate - new Date();
            if (diff <= 0) {
                wrapper.textContent = 'We\'re Live!';
                return;
            }
            const days = Math.floor(diff / 86400000);
            const hours = Math.floor((diff % 86400000) / 3600000);
            const mins = Math.floor((diff % 3600000) / 60000);
            const secs = Math.floor((diff % 60000) / 1000);
            wrapper.innerHTML = `
                <div class="countdown-unit"><span class="count">${pad(days)}</span><span class="label">Days</span></div>
                <div class="countdown-unit"><span class="count">${pad(hours)}</span><span class="label">Hours</span></div>
                <div class="countdown-unit"><span class="count">${pad(mins)}</span><span class="label">Minutes</span></div>
                <div class="countdown-unit"><span class="count">${pad(secs)}</span><span class="label">Seconds</span></div>
            `;
        }
        tick();
        setInterval(tick, 1000);
    }

    function initTypewriter() {
        const el = document.querySelector('.typewriter-text');
        if (!el) return;
        const words = JSON.parse(el.dataset.words || '[]');
        if (!words.length) return;
        let wi = 0, ci = 0, deleting = false;
        function type() {
            const word = words[wi];
            if (!deleting) {
                el.textContent = word.slice(0, ++ci);
                if (ci === word.length) {
                    deleting = true;
                    setTimeout(type, 1800);
                    return;
                }
            } else {
                el.textContent = word.slice(0, --ci);
                if (ci === 0) {
                    deleting = false;
                    wi = (wi + 1) % words.length;
                }
            }
            setTimeout(type, deleting ? 60 : 110);
        }
        type();
    }

    function initStarRatings() {
        document.querySelectorAll('.star-input').forEach(group => {
            const stars = group.querySelectorAll('i');
            stars.forEach((star, i) => {
                star.addEventListener('click', () => {
                    stars.forEach((s, j) => {
                        s.className = j <= i ? 'bi bi-star-fill' : 'bi bi-star';
                    });
                    group.dataset.rating = i + 1;
                });
                star.addEventListener('mouseenter', () => {
                    stars.forEach((s, j) => {
                        s.className = j <= i ? 'bi bi-star-fill text-warning' : 'bi bi-star';
                    });
                });
                star.addEventListener('mouseleave', () => {
                    const r = parseInt(group.dataset.rating || 0);
                    stars.forEach((s, j) => {
                        s.className = j < r ? 'bi bi-star-fill text-warning' : 'bi bi-star';
                    });
                });
            });
        });
    }

    function initForms() {
        document.querySelectorAll('.az-validate-form').forEach(form => {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                const inputs = form.querySelectorAll('[required]');
                let valid = true;
                inputs.forEach(input => {
                    if (!input.value.trim()) {
                        input.style.borderColor = '#ef4444';
                        valid = false;
                    } else {
                        input.style.borderColor = '';
                    }
                });
                if (valid) {
                    const btn = form.querySelector('[type="submit"]');
                    if (btn) {
                        btn.textContent = '✓ Sent!';
                        btn.style.background = '#10b981';
                        setTimeout(() => {
                            btn.textContent = btn.dataset.original || 'Submit';
                            btn.style.background = '';
                        }, 3000);
                    }
                }
            });
        });
    }

    function initDashSidebar() {
        const sidebar = document.querySelector('.sidebar');
        const overlay = document.querySelector('.sidebar-overlay');
        const menuBtn = document.getElementById('dash-menu-btn');
        if (!sidebar || !menuBtn) return;
        menuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
            overlay && overlay.classList.toggle('show');
        });
        overlay && overlay.addEventListener('click', () => {
            sidebar.classList.remove('open');
            overlay.classList.remove('show');
        });
    }

    function initBlogPagination(filter = 'all') {
        const POSTS_PER_PAGE = 3;
        const cards = Array.from(document.querySelectorAll('.blog-card-wrapper'));
        if (!cards.length) return;
        const filteredCards = cards.filter(card => {
            return filter === 'all' || card.dataset.cat === filter;
        });
        cards.forEach(card => card.style.display = 'none');
        const totalPages = Math.ceil(filteredCards.length / POSTS_PER_PAGE);
        const paginationUl = document.querySelector('.pagination');
        if (!paginationUl) return;
        function renderPaginationUI(currentPage) {
            paginationUl.innerHTML = '';
            paginationUl.className = 'pagination gap-2 align-items-center justify-content-center';
            const baseStyle = ` width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border-radius: 50px; font-weight: 700; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1); text-decoration: none; border: 1px solid rgba(var(--primary-rgb), 0.15); background: rgba(var(--primary-rgb), 0.03); backdrop-filter: blur(8px); color: var(--text-muted); `;
            function createPageItem(content, pageNum, isActive = false, isDisabled = false) {
                const li = document.createElement('li');
                li.className = `pagination-item ${isDisabled ? 'disabled' : ''}`;
                const a = document.createElement('a');
                a.href = '#';
                a.innerHTML = content;
                a.style.cssText = baseStyle;
                if (isActive) {
                    Object.assign(a.style, { background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: '#fff', border: 'none', boxShadow: '0 4px 15px rgba(var(--primary-rgb), 0.3)', transform: 'scale(1.1)' });
                } else if (!isDisabled) {
                    a.onmouseenter = () => { a.style.background = 'rgba(var(--primary-rgb), 0.1)'; a.style.transform = 'translateY(-3px)'; a.style.borderColor = 'var(--primary)'; a.style.color = 'var(--primary)'; };
                    a.onmouseleave = () => { a.style.background = 'rgba(var(--primary-rgb), 0.03)'; a.style.transform = 'translateY(0)'; a.style.borderColor = 'rgba(var(--primary-rgb), 0.15)'; a.style.color = 'var(--text-muted)'; };
                    li.onclick = (e) => { e.preventDefault(); showPage(pageNum); };
                } else { a.style.opacity = '0.4'; li.onclick = (e) => e.preventDefault(); }
                li.appendChild(a);
                return li;
            }
            paginationUl.appendChild(createPageItem('<i class="bi bi-chevron-left"></i>', currentPage - 1, false, currentPage === 1));
            for (let i = 1; i <= totalPages; i++) { paginationUl.appendChild(createPageItem(i, i, i === currentPage)); }
            paginationUl.appendChild(createPageItem('<i class="bi bi-chevron-right"></i>', currentPage + 1, false, currentPage === totalPages));
        }
        function showPage(page) {
            cards.forEach(card => card.style.display = 'none');
            const start = (page - 1) * POSTS_PER_PAGE;
            const end = start + POSTS_PER_PAGE;
            filteredCards.slice(start, end).forEach(card => card.style.display = 'block');
            renderPaginationUI(page);
        }
        showPage(1);
    }

    function initPreloader() {
        const preloader = document.querySelector('.az-preloader');
        if (!preloader) return;
        window.addEventListener('load', () => { setTimeout(() => { preloader.classList.add('fade-out'); }, 300); });
    }

    document.addEventListener('DOMContentLoaded', () => {
        initTheme();
        initBackToTop();
        initReveal();
        initProgressBar();
        initNavbarShrink();
        initCatFilter();
        initServiceTabs();
        initAuthTabs();
        initPasswordToggle();
        initSearch();
        initCounters();
        initCountdown();
        initTypewriter();
        initStarRatings();
        initForms();
        initDashSidebar();
        initPreloader();
        initBlogPagination();
    });
})();