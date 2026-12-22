(() => {
    'use strict';

    const slot = document.querySelector('[data-site-header]');
    if (!slot) return;

    slot.innerHTML = `
    <header class="site-header">
        <div class="site-header-inner">
            <a class="site-brand" href="https://www.littlefox.co.kr/ko/main" aria-label="리틀팍스 홈">
                <img src="https://www.littlefox.co.kr/static/layout/global/img/common/header_logo.png" alt="Little Fox" width="75" height="38">
                <span class="sr-only">영어동화 세상, 리틀팍스</span>
            </a>
            <button class="site-menu-toggle" type="button" aria-expanded="false" aria-controls="siteHeaderContent"><span>메뉴</span><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14"/></svg></button>
            <div class="site-header-content" id="siteHeaderContent">
                <nav class="site-navigation" aria-label="주요 메뉴">
                    <a href="https://www.littlefox.co.kr/ko/readers">동화</a>
                    <a href="https://www.littlefox.co.kr/ko/songs">동요</a>
                    <a href="https://www.littlefox.co.kr/ko/games">게임</a>
                    <a href="https://www.littlefox.co.kr/ko/class_service">CLASS</a>
                </nav>
                <nav class="site-utility" aria-label="학습 및 바로가기">
                    <a href="https://www.littlefox.co.kr/ko/studyplan/">학습관리</a>
                    <a href="https://www.littlefox.co.kr/ko/bookshelf">책장</a>
                    <a href="https://www.littlefox.co.kr/ko/vocabulary">단어장</a>
                    <a class="is-current" href="index.html" aria-current="location">이벤트</a>
                    <a href="https://smartstore.naver.com/littlefoxstore" target="_blank" rel="noopener">STORE <span class="sr-only">새 탭으로 열림</span><span aria-hidden="true">↗</span></a>
                </nav>
                <div class="site-account">
                    <a href="https://www.littlefox.co.kr/ko/help/fee">가입 및 회비 안내</a>
                    <a class="site-login" href="https://www.littlefox.co.kr/ko/login">로그인 <span aria-hidden="true">↗</span></a>
                </div>
                <form class="site-search" role="search" aria-label="리틀팍스 통합 검색" method="post" action="https://www.littlefox.co.kr/ko/search/all" accept-charset="UTF-8">
                    <label class="sr-only" for="siteSearch">동화·동요 검색</label>
                    <input id="siteSearch" type="search" placeholder="어떤 이야기를 찾고 있나요?" maxlength="100" required>
                    <input type="hidden" name="search_word">
                    <button type="submit" aria-label="검색"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 4.5 4.5"/></svg></button>
                </form>
            </div>
        </div>
    </header>
    `;

    const header = slot.querySelector('.site-header');
    const toggle = header.querySelector('.site-menu-toggle');
    const menu = header.querySelector('.site-header-content');
    const compactLayout = matchMedia('(max-width: 1199px)');
    const setMenuOpen = (open) => {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
    };

    header.classList.add('has-menu-toggle');
    toggle.addEventListener('click', () => setMenuOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    header.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setMenuOpen(false);
            toggle.focus();
        }
    });
    document.addEventListener('click', (event) => {
        if (!header.contains(event.target)) setMenuOpen(false);
    });
    compactLayout.addEventListener('change', () => setMenuOpen(false));

    const search = header.querySelector('.site-search');
    search.addEventListener('submit', () => {
        const bytes = new TextEncoder().encode(search.querySelector('input[type="search"]').value.trim());
        search.querySelector('[name="search_word"]').value = btoa(String.fromCharCode(...bytes));
    });

    let scrollFrame = 0;
    const updateScroll = () => {
        const threshold = header.classList.contains('is-compact') ? 8 : 24;
        header.classList.toggle('is-compact', window.scrollY > threshold);
        scrollFrame = 0;
    };
    window.addEventListener('scroll', () => {
        if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
    }, { passive: true });
    window.addEventListener('pageshow', updateScroll);
    updateScroll();
})();
