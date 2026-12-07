/* ==========================================================================
   NIKIL MANGROLIYA — LIGHTWEIGHT 60FPS INTERACTIONS
   ========================================================================== */

(function () {
    'use strict';

    // 1. Fast Preloader Curtain
    const preloader = document.getElementById('preloader');
    let preloaderFinished = false;

    function finishPreloader() {
        if (preloaderFinished) return;
        preloaderFinished = true;
        if (preloader) preloader.classList.add('is-done');
        document.body.classList.remove('is-loading');
        document.body.classList.add('is-ready');
    }

    window.addEventListener('load', () => setTimeout(finishPreloader, 2150));
    setTimeout(finishPreloader, 2900);

    // 2. Mobile Drawer + Compact Centered Navbar & Smooth Hero Shrink on Scroll
    const header = document.querySelector('.site-header');
    const heroStage = document.querySelector('.hero-stage');
    let wasScrolled = false;
    let scrollTicking = false;

    function applyScrollEffects(y) {
        scrollTicking = false;
        const scrollTop = typeof y === 'number' ? y : window.scrollY;
        const isScrolled = scrollTop > 12;
        if (header && isScrolled !== wasScrolled) {
            wasScrolled = isScrolled;
            header.classList.toggle('is-scrolled', isScrolled);
        }
        if (heroStage) {
            const progress = Math.min(1, Math.max(0, scrollTop / 420));
            heroStage.style.setProperty('--hero-scroll', progress.toFixed(4));
        }
    }

    let lenis = null;
    if (typeof window.Lenis === 'function') {
        lenis = new window.Lenis({
            lerp: 0.085,
            smoothWheel: true,
            wheelMultiplier: 0.95
        });

        lenis.on('scroll', (e) => applyScrollEffects(e.scroll));

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    } else {
        function onScroll() {
            if (!scrollTicking) {
                scrollTicking = true;
                requestAnimationFrame(() => applyScrollEffects(window.scrollY));
            }
        }
        window.addEventListener('scroll', onScroll, { passive: true });
    }
    applyScrollEffects(window.scrollY);

    // Smooth Anchor Navigation
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        if (anchor.classList.contains('hairline-row')) return;
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId === '#') return;
            if (targetId === '#top') {
                e.preventDefault();
                if (lenis) {
                    lenis.scrollTo(0, { duration: 1.1 });
                } else {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                }
                return;
            }
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;
            e.preventDefault();
            if (lenis) {
                lenis.scrollTo(targetEl, { offset: -72, duration: 1.1 });
            } else {
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    const mobileBtn = document.getElementById('mobileMenuBtn');
    const mobileDrawer = document.getElementById('mobileDrawer');
    if (mobileBtn && mobileDrawer) {
        mobileBtn.addEventListener('click', () => mobileDrawer.classList.toggle('is-open'));
        mobileDrawer.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => mobileDrawer.classList.remove('is-open'));
        });
    }

    // 3. Lightweight Scroll Reveals & Metric Counters
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
        revealEls.forEach((el) => io.observe(el));

        const metricEls = document.querySelectorAll('.metric-val[data-count]');
        metricEls.forEach((el) => {
            const suffix = el.dataset.suffix || '';
            el.textContent = `0${suffix}`;
        });

        const counterIo = new IntersectionObserver((entries, obs) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                const target = parseInt(el.dataset.count, 10) || 0;
                const suffix = el.dataset.suffix || '';
                const duration = 1400;
                const start = performance.now();

                function tick(now) {
                    const progress = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - progress, 3);
                    const current = progress >= 1 ? target : Math.floor(target * eased);
                    el.textContent = `${current}${suffix}`;
                    if (progress < 1) requestAnimationFrame(tick);
                }
                requestAnimationFrame(tick);
                obs.unobserve(el);
            });
        }, { threshold: 0.35 });
        metricEls.forEach((el) => counterIo.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add('is-visible'));
    }

    // 3b. Dynamic Theme on Scroll (IntersectionObserver — Zero Scroll Lag)
    const themedSections = document.querySelectorAll('section[data-theme], footer[data-theme]');
    if ('IntersectionObserver' in window && themedSections.length) {
        const themeIo = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const nextTheme = entry.target.dataset.theme || 'light';
                    document.body.setAttribute('data-theme', nextTheme);
                }
            });
        }, { rootMargin: '-38% 0px -38% 0px', threshold: 0 });
        themedSections.forEach((sec) => themeIo.observe(sec));
    }

    // 4. CV Request & Value Row Modal
    const modal = document.getElementById('infoModal');
    const modalClose = document.getElementById('modalClose');
    const modalBadge = document.getElementById('modalBadge');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    function openModal({ badge, title, body }) {
        if (!modal) return;
        modalBadge.textContent = badge;
        modalTitle.textContent = title;
        modalBody.innerHTML = body;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
    }

    [document.getElementById('requestCvBtn'), document.getElementById('headerCvBtn')].forEach((btn) => {
        if (!btn) return;
        btn.addEventListener('click', () => {
            openModal({
                badge: 'REQUEST CV',
                title: "Request Chintan Mangroliya's CV",
                body: 'Send an instant CV request to <strong>chintanmangroliya19@gmail.com</strong> or connect directly via LinkedIn.'
            });
        });
    });

    document.querySelectorAll('.hairline-row').forEach((row) => {
        row.addEventListener('click', (e) => {
            e.preventDefault();
            openModal({
                badge: 'MILESTONE DETAIL',
                title: row.dataset.caseTitle || 'Experience',
                body: row.dataset.caseDesc || ''
            });
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
    });
})();
