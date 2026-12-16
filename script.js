(() => {
    'use strict';

    // 주소창이 접히거나 펼쳐져도 첫 화면 높이는 유지
    {
        const viewport = window.visualViewport;
        const supportsSmallViewport = CSS.supports('height', '100svh');
        let viewportWidth = 0;
        let viewportTimer;
        const saveViewportHeight = () => {
            if (viewport && Math.abs(viewport.scale - 1) > .02) return;
            viewportWidth = innerWidth;
            const height = Math.round(viewport?.height || innerHeight);
            const root = document.documentElement;
            if (supportsSmallViewport) {
                const probe = document.createElement('div');
                probe.style.cssText = 'position:fixed;height:100svh;visibility:hidden;pointer-events:none';
                document.body.append(probe);
                const smallHeight = probe.getBoundingClientRect().height;
                probe.remove();
                if (height < smallHeight - 1) root.style.setProperty('--visible-hero-height', height + 'px');
                else root.style.removeProperty('--visible-hero-height');
            } else {
                root.style.setProperty('--mobile-hero-height', height + 'px');
            }
        };
        const scheduleViewportHeight = () => {
            clearTimeout(viewportTimer);
            viewportTimer = setTimeout(saveViewportHeight, 150);
        };
        const resizeViewport = () => {
            if (innerWidth !== viewportWidth) scheduleViewportHeight();
        };
        saveViewportHeight();
        window.addEventListener('resize', resizeViewport, { passive: true });
        window.addEventListener('orientationchange', scheduleViewportHeight, { passive: true });
        viewport?.addEventListener('resize', resizeViewport, { passive: true });
        window.addEventListener('pageshow', (event) => {
            if (event.persisted && (scrollY < 2 || innerWidth !== viewportWidth)) scheduleViewportHeight();
        });
    }

    // 소개 카드 뒤집기
    document.querySelectorAll('.event-card').forEach((card) => {
        const front = card.querySelector('.event-card-front');
        const back = card.querySelector('.event-card-back');
        const close = card.querySelector('.event-card-close');
        function flip(showDetails) {
            const visibleFace = showDetails ? back : front;
            const hiddenFace = showDetails ? front : back;
            visibleFace.inert = false;
            visibleFace.removeAttribute('aria-hidden');
            front.setAttribute('aria-expanded', String(showDetails));
            card.classList.toggle('is-flipped', showDetails);
            (showDetails ? close : front).focus({ preventScroll: true });
            hiddenFace.inert = true;
            hiddenFace.setAttribute('aria-hidden', 'true');
        }
        front.addEventListener('click', () => flip(true));
        close.addEventListener('click', () => flip(false));
        card.addEventListener('keydown', (event) => {
            if (event.key !== 'Escape' || !card.classList.contains('is-flipped')) return;
            event.preventDefault();
            flip(false);
        });
    });

    // HTML 연간 일정표를 기준으로 모바일 달력·이벤트 목록 생성
    const annualCalendar = document.querySelector('.annual-calendar');
    const mobileCalendar = annualCalendar.querySelector('.mobile-calendar');
    const eventSchedules = [];
    annualCalendar.querySelectorAll('.calendar-table tbody tr').forEach((row, index) => {
        const title = row.querySelector('th').textContent.trim();
        const calendarCells = [...row.querySelectorAll('td')];
        const monthLabels = calendarCells.flatMap((cell) =>
            Array(cell.colSpan).fill(cell.querySelector('.calendar-bar')?.textContent.trim() || ''));
        eventSchedules.push({ key: row.dataset.scheduleEvent, title, monthLabels });
        const months = monthLabels.map(Boolean);
        const periods = [];
        for (let month = 0; month < months.length; month++) {
            if (!months[month]) continue;
            const start = month + 1;
            while (months[month + 1]) month++;
            periods.push(start === month + 1 ? `${start}월` : `${start}–${month + 1}월`);
        }

        const event = document.createElement('article');
        event.className = 'mobile-event-calendar';
        const header = document.createElement('div');
        header.className = 'mobile-calendar-event-heading';
        const heading = document.createElement('h4');
        heading.id = `mobile-calendar-event-${index}`;
        heading.textContent = title;
        event.setAttribute('aria-labelledby', heading.id);
        const period = document.createElement('p');
        period.textContent = months.every(Boolean) ? '매 분기' : periods.join(' · ');
        header.append(heading, period);

        const monthList = document.createElement('ol');
        monthList.className = 'mobile-calendar-months';
        monthList.setAttribute('aria-label', `${title} 월별 진행 일정`);
        const monthItems = months.map((active, month) => {
            const item = document.createElement('li');
            item.classList.toggle('is-active', active);
            item.append(`${month + 1}월`);
            const status = document.createElement('span');
            status.className = 'sr-only';
            const season = ['겨울', '여름'].includes(monthLabels[month]) ? monthLabels[month] : '';
            status.textContent = active ? ` ${season ? season + ' ' : ''}진행` : ' 일정 없음';
            item.append(status);
            return item;
        });
        const isQuarterly = calendarCells.length === 4 && calendarCells.every((cell) =>
            cell.colSpan === 3 && cell.querySelector('.calendar-bar')?.textContent.includes('분기'));
        if (isQuarterly) {
            monthList.className = 'mobile-calendar-quarters';
            monthList.setAttribute('aria-label', `${title} 분기별 진행 일정`);
            calendarCells.forEach((cell, quarter) => {
                const group = document.createElement('li');
                const label = document.createElement('div');
                label.className = 'calendar-quarter-label';
                const text = document.createElement('span');
                text.textContent = cell.querySelector('.calendar-bar').textContent;
                label.append(text);
                const groupMonths = document.createElement('ol');
                groupMonths.className = 'calendar-quarter-months';
                groupMonths.setAttribute('aria-label', `${text.textContent} 진행 월`);
                groupMonths.append(...monthItems.slice(quarter * 3, quarter * 3 + 3));
                group.append(label, groupMonths);
                monthList.append(group);
            });
        } else {
            if (monthLabels.some((label) => ['겨울', '여름'].includes(label))) {
                monthList.classList.add('has-seasons');
                for (let month = 0; month < months.length; month++) {
                    const season = monthLabels[month];
                    if (!['겨울', '여름'].includes(season)) continue;
                    const start = month;
                    const rowEnd = (Math.floor(start / 6) + 1) * 6;
                    while (month + 1 < rowEnd && monthLabels[month + 1] === season) month++;
                    const label = document.createElement('span');
                    label.className = 'calendar-quarter-label calendar-season-label';
                    label.setAttribute('aria-hidden', 'true');
                    label.style.width = `calc(${(month - start + 1) * 100}% + ${(month - start) * 6}px)`;
                    const text = document.createElement('span');
                    text.textContent = season;
                    label.append(text);
                    monthItems[start].append(label);
                    for (let member = start; member <= month; member++) {
                        monthItems[member].classList.toggle('season-continued', member > start);
                        monthItems[member].classList.toggle('season-connects', member < month);
                    }
                }
            }
            monthList.append(...monthItems);
        }
        event.append(header, monthList);
        mobileCalendar.append(event);
    });
    annualCalendar.classList.add('has-mobile-calendar');

    // 이벤트별 이동 경로
    const eventLinks = {
        class: 'https://www.littlefox.co.kr/ko/class_service',
        reading: 'https://www.littlefox.co.kr/ko/events/reading_race/apply',
        speech: 'https://www.littlefox.co.kr/ko/event/speech_contest_result_review/',
        dubbing: 'https://www.littlefox.co.kr/ko/events/dubbing_festival',
    };
    // 연속된 진행 월을 하나의 기간으로 묶기
    const scheduledPeriods = eventSchedules.flatMap(({ key, title, monthLabels }) => {
        const periods = [];
        for (let month = 0; month < monthLabels.length; month++) {
            const label = monthLabels[month];
            if (!label) continue;
            const startMonth = month + 1;
            while (monthLabels[month + 1] === label) month++;
            periods.push({ startMonth, endMonth: month + 1, label });
        }
        // 겨울 리딩 레이스: 12월~다음 해 1월 연결
        if (periods.length > 1 && periods[0].startMonth === 1
            && periods.at(-1).endMonth === 12 && periods[0].label === periods.at(-1).label) {
            periods.at(-1).endMonth = periods.shift().endMonth;
        }
        return periods.map((period) => ({
            ...period,
            key,
            title: period.label.includes('분기') ? `${title} ${period.label}`
                : ['겨울', '여름'].includes(period.label) ? `${period.label} ${title}` : title,
        }));
    });
    const ongoingGrid = document.querySelector('.participation-grid');
    const ongoingEmpty = document.querySelector('.participation-empty');
    const ongoingMonth = document.querySelector('.participation-month');
    const archiveList = document.querySelector('.archive-list');
    const archiveMore = document.querySelector('.archive-more');
    const cardTemplate = document.querySelector('#participationCardTemplate');
    const archiveTemplate = document.querySelector('#archiveItemTemplate');
    // 날짜 판정은 한국 시간 기준
    const scheduleDate = new Intl.DateTimeFormat('en', {
        timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric',
    });
    let displayedMonth = '';

    function appendPeriod(container, occurrence) {
        const { startYear, endYear, startMonth, endMonth } = occurrence;
        const appendMonth = (year, month, showYear) => {
            const time = document.createElement('time');
            time.dateTime = `${year}-${String(month).padStart(2, '0')}`;
            time.textContent = showYear ? `${year}.${String(month).padStart(2, '0')}` : `${month}월`;
            container.append(time);
        };
        appendMonth(startYear, startMonth, true);
        if (startYear === endYear && startMonth === endMonth) return;
        const separator = document.createElement('span');
        separator.textContent = '–';
        container.append(separator);
        appendMonth(endYear, endMonth, startYear !== endYear);
    }

    // 지난 이벤트는 기본 2개 노출, 더보기 시 높이 전환
    let archiveAnimation;
    function setArchiveExpanded(expanded, animate = false) {
        const startHeight = archiveList.getBoundingClientRect().height;
        if (archiveAnimation) {
            // 연속 클릭 시 현재 높이에서 재시작
            archiveAnimation.onfinish = null;
            archiveAnimation.cancel();
            archiveAnimation = null;
        }
        const items = [...archiveList.children];
        const settle = () => {
            items.forEach((item, index) => { item.hidden = index >= 2 && !expanded; });
        };
        items.forEach((item, index) => {
            const concealed = index >= 2 && !expanded;
            item.inert = concealed;
            if (concealed) item.setAttribute('aria-hidden', 'true');
            else item.removeAttribute('aria-hidden');
        });
        settle();
        archiveMore.setAttribute('aria-expanded', String(expanded));
        archiveMore.hidden = items.length <= 2;
        archiveMore.textContent = expanded ? '간략히 보기' : `지난 이벤트 더 보기 · ${items.length - 2}개`;
        const endHeight = archiveList.getBoundingClientRect().height;
        if (!animate || !archiveList.animate || startHeight === endHeight
            || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        items.forEach((item) => { item.hidden = false; });
        archiveAnimation = archiveList.animate([
            { height: `${startHeight}px` },
            { height: `${endHeight}px` },
        ], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'both' });
        archiveAnimation.onfinish = () => {
            settle();
            archiveAnimation.cancel();
            archiveAnimation = null;
        };
    }
    archiveMore.addEventListener('click', () => {
        setArchiveExpanded(archiveMore.getAttribute('aria-expanded') !== 'true', true);
    });
    window.addEventListener('resize', () => {
        if (archiveAnimation) setArchiveExpanded(archiveMore.getAttribute('aria-expanded') === 'true');
    });

    // 올해 일정만 노출하고, 현재 월에 맞춰 진행 중·종료 분류
    function refreshScheduledEvents() {
        const parts = Object.fromEntries(scheduleDate.formatToParts(new Date()).map(({ type, value }) => [type, value]));
        const year = Number(parts.year);
        const month = Number(parts.month);
        const monthKey = `${year}-${String(month).padStart(2, '0')}`;
        if (displayedMonth === monthKey) return;
        displayedMonth = monthKey;
        const currentMonth = year * 12 + month - 1;
        const yearStart = year * 12;
        const yearEnd = yearStart + 11;
        const occurrences = scheduledPeriods.flatMap((period) =>
            [year - 1, year].map((startYear) => {
                const endYear = startYear + Number(period.endMonth < period.startMonth);
                return {
                    ...period, startYear, endYear,
                    start: startYear * 12 + period.startMonth - 1,
                    end: endYear * 12 + period.endMonth - 1,
                };
            }))
            .filter(({ start, end }) => start <= yearEnd && end >= yearStart)
            .map((occurrence) => ({
                ...occurrence,
                // 겨울 일정도 표시 범위는 올해로 제한
                startYear: year,
                endYear: year,
                startMonth: Math.max(1, occurrence.start - yearStart + 1),
                endMonth: Math.min(12, occurrence.end - yearStart + 1),
            }));
        const ongoing = occurrences.filter(({ start, end }) => start <= currentMonth && currentMonth <= end);
        const past = occurrences.filter(({ end }) => end < currentMonth)
            .sort((a, b) => b.end - a.end || b.start - a.start);

        ongoingMonth.dateTime = monthKey;
        ongoingMonth.textContent = `${year}년 ${month}월`;
        document.querySelector('.archive-heading > span').textContent = `${year}년 일정`;
        ongoingGrid.replaceChildren(...ongoing.map((occurrence) => {
            const card = cardTemplate.content.firstElementChild.cloneNode(true);
            card.dataset.participationEvent = occurrence.key;
            card.href = eventLinks[occurrence.key];
            card.querySelector('h3').textContent = occurrence.title;
            appendPeriod(card.querySelector('dd'), occurrence);
            return card;
        }));
        ongoingEmpty.hidden = ongoing.length > 0;
        archiveList.replaceChildren(...past.map((occurrence) => {
            const item = archiveTemplate.content.firstElementChild.cloneNode(true);
            item.querySelector('a').href = eventLinks[occurrence.key];
            item.querySelector('.archive-title').textContent = occurrence.title;
            appendPeriod(item.querySelector('.archive-period'), occurrence);
            return item;
        }));
        document.querySelector('.event-archive').hidden = past.length === 0;
        setArchiveExpanded(false);
    }
    refreshScheduledEvents();
    window.addEventListener('pageshow', refreshScheduledEvents);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) refreshScheduledEvents();
    });
    // 열린 화면에서도 월 변경 확인 (1분 간격)
    setInterval(() => {
        if (!document.hidden) refreshScheduledEvents();
    }, 60_000);

    // 탭 전환
    const eventNavigation = document.querySelector('.event-navigation');
    const navigationMarker = document.querySelector('.event-navigation-marker');
    const navigationScope = eventNavigation.closest('main');
    let navigationStart = 0;
    const eventsSection = document.querySelector('#events');
    const eventsTitle = document.querySelector('#eventsTitle');
    const eventTabs = [...document.querySelectorAll('[data-event-tab]')];
    const eventPanels = [...document.querySelectorAll('.event-panel')];
    const tabEyebrow = document.querySelector('.events-eyebrow');
    const tabDescription = document.querySelector('.events-header > p:last-child');
    const tabCopy = {
        about: [tabEyebrow.textContent, eventsTitle.textContent, tabDescription.textContent],
        ongoing: ['리틀팍스와 함께하는 도전', '진행 중인 이벤트', '관심 있는 이벤트를 살펴보고 나만의 도전을 이어가세요.'],
        winners: ['도전이 빛나는 순간', '우리의 도전이, 멋진 작품으로.', '리틀팍스 친구들의 목소리로 완성한 수상작을 만나보세요.'],
        results: ['기다리던 소식', '도전의 결과를 확인하세요.', '이벤트별 수상자와 반가운 소식을 만나보세요.'],
    };
    function activateEventTab(selected, focus = false) {
        if (selected.dataset.eventTab === 'ongoing') refreshScheduledEvents();
        eventsSection.dataset.activeTab = selected.dataset.eventTab;
        eventTabs.forEach((tab) => {
            const active = tab === selected;
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
        });
        eventPanels.forEach((panel) => {
            panel.hidden = panel.id !== selected.getAttribute('aria-controls');
        });
        const [eyebrow, title, description] = tabCopy[selected.dataset.eventTab];
        tabEyebrow.textContent = eyebrow;
        eventsTitle.textContent = title;
        tabDescription.textContent = description;
        if (focus) selected.focus({ preventScroll: true });
        eventsSection.scrollIntoView({ behavior: 'instant', block: 'start' });
        updateNavigation();
    }
    eventTabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateEventTab(tab));
        tab.addEventListener('keydown', (event) => {
            let next;
            if (event.key === 'ArrowRight') next = (index + 1) % eventTabs.length;
            else if (event.key === 'ArrowLeft') next = (index - 1 + eventTabs.length) % eventTabs.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = eventTabs.length - 1;
            else return;
            event.preventDefault();
            activateEventTab(eventTabs[next], true);
        });
    });
    new ResizeObserver(() => {
        document.documentElement.style.setProperty('--event-nav-height', eventNavigation.offsetHeight + 'px');
    }).observe(eventNavigation);
    // 첫 화면 연출 중 하단 유지, 이후 배너와 함께 올라가 상단 고정
    function updateNavigation() {
        const top = navigationMarker.getBoundingClientRect().top;
        const floating = top > navigationStart;
        navigationScope.classList.toggle('has-floating-navigation', floating);
        eventNavigation.classList.toggle('is-floating', floating);
        eventNavigation.classList.toggle('is-stuck', top <= 0);
    }

    // 수상작 오브젝트는 마우스 위치에 따라 약하게 이동
    const winnerPointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    document.querySelectorAll('.winner-link').forEach((card) => {
        let frame = 0;
        let x = 0;
        let y = 0;
        const reset = () => {
            cancelAnimationFrame(frame);
            frame = 0;
            card.style.removeProperty('--pointer-x');
            card.style.removeProperty('--pointer-y');
        };
        card.addEventListener('pointermove', (event) => {
            if (!winnerPointer.matches || event.pointerType === 'touch') return;
            const rect = card.getBoundingClientRect();
            x = ((event.clientX - rect.left) / rect.width - .5) * 20;
            y = ((event.clientY - rect.top) / rect.height - .5) * 16;
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                card.style.setProperty('--pointer-x', `${x}px`);
                card.style.setProperty('--pointer-y', `${y}px`);
            });
        });
        card.addEventListener('pointerleave', reset);
        card.addEventListener('pointercancel', reset);
        winnerPointer.addEventListener('change', reset);
    });

    // 결과 발표 게시판
    function initResultsBoard() {
        const panel = document.querySelector('#panel-results');
        const section = panel.closest('.events-section');
        const index = panel.querySelector('.results-index');
        const detail = panel.querySelector('.result-detail');
        const list = panel.querySelector('.results-list');
        const filters = panel.querySelector('.results-filters');
        const search = panel.querySelector('.results-search');
        const input = search.querySelector('input');
        const count = panel.querySelector('.results-count');
        const empty = panel.querySelector('.results-empty');
        const pagination = panel.querySelector('.results-pagination');
        const rowTemplate = panel.querySelector('#resultRowTemplate');
        const status = panel.querySelector('.results-state');
        const resultCategories = [...filters.querySelectorAll('button')].map((button) => ({
            id: button.value, label: button.textContent,
        }));
        // 게시글 제목·날짜·본문은 HTML 템플릿에서 관리
        const posts = [...panel.querySelectorAll('template[data-result-post]')].map((template) => ({
            id: template.dataset.resultPost,
            category: template.dataset.category,
            publishedAt: template.dataset.date,
            pinned: template.hasAttribute('data-pinned'),
            title: template.content.querySelector('h3').textContent,
            content: template.content.querySelector('.result-content'),
        })).sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.publishedAt.localeCompare(a.publishedAt));
        const pageSize = 5;
        const state = { posts, category: 'all', query: '', page: 1, openId: null, scroll: 0 };
        let routeVersion = 0;

        const categoryName = (id) => resultCategories.find((category) => category.id === id)?.label || '이벤트 소식';
        const postUrl = (id) => `#results/post/${encodeURIComponent(id)}`;
        const dateLabel = (date) => date.replaceAll('-', '.');
        const filteredPosts = () => state.posts.filter((post) =>
            (state.category === 'all' || post.category === state.category)
            && post.title.normalize('NFC').toLocaleLowerCase('ko').includes(state.query.normalize('NFC').toLocaleLowerCase('ko')));

        function pageButton(label, page, { disabled = false, current = false } = {}) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.disabled = disabled;
            button.setAttribute('aria-label', typeof label === 'number' ? `${page}페이지` : `${label} 페이지`);
            if (current) button.setAttribute('aria-current', 'page');
            button.addEventListener('click', () => {
                state.page = page;
                renderList();
                count.focus({ preventScroll: true });
                if (count.getBoundingClientRect().top < document.querySelector('.event-navigation').getBoundingClientRect().bottom) {
                    count.scrollIntoView({ behavior: 'instant', block: 'start' });
                }
            });
            return button;
        }

        function renderList() {
            const posts = filteredPosts();
            const pages = Math.max(1, Math.ceil(posts.length / pageSize));
            state.page = Math.min(state.page, pages);
            const offset = (state.page - 1) * pageSize;
            filters.querySelectorAll('button').forEach((button) => {
                button.setAttribute('aria-pressed', String(button.value === state.category));
            });
            count.textContent = `${state.query ? '검색 결과' : categoryName(state.category)} ${posts.length}건`;
            count.tabIndex = -1;
            list.replaceChildren(...posts.slice(offset, offset + pageSize).map((post, position) => {
                const item = rowTemplate.content.firstElementChild.cloneNode(true);
                const link = item.querySelector('a');
                link.href = postUrl(post.id);
                link.dataset.postId = post.id;
                const number = item.querySelector('.result-number');
                number.textContent = post.pinned ? '공지' : posts.length - offset - position;
                number.classList.toggle('is-pinned', post.pinned);
                if (post.pinned) number.removeAttribute('aria-hidden');
                item.querySelector('.result-category').textContent = post.category === 'all' ? '이벤트 안내' : categoryName(post.category);
                item.querySelector('.result-title').textContent = post.title;
                const date = item.querySelector('time');
                date.dateTime = post.publishedAt;
                date.textContent = dateLabel(post.publishedAt);
                return item;
            }));
            empty.hidden = posts.length > 0;
            empty.querySelector('p').textContent = state.posts.length === 0 ? '아직 등록된 소식이 없어요.'
                : state.query ? '검색 결과가 없어요.' : '이 이벤트의 소식은 준비 중이에요.';
            empty.querySelector('span').textContent = state.posts.length === 0 ? '새로운 발표 소식이 올라오면 이곳에서 확인할 수 있어요.'
                : '다른 검색어로 찾거나 전체 소식을 확인해 보세요.';
            empty.querySelector('button').hidden = state.posts.length === 0;
            panel.querySelector('.results-column-head').hidden = posts.length === 0;
            pagination.hidden = pages <= 1;
            const first = Math.max(1, Math.min(state.page - 2, pages - 4));
            const numbers = Array.from({ length: Math.min(5, pages) }, (_, index) => first + index);
            pagination.replaceChildren(
                pageButton('이전', state.page - 1, { disabled: state.page === 1 }),
                ...numbers.map((page) => pageButton(page, page, { current: page === state.page })),
                pageButton('다음', state.page + 1, { disabled: state.page === pages }),
            );
        }

        function renderAdjacent(post) {
            const posts = filteredPosts();
            const position = posts.findIndex((item) => item.id === post.id);
            const adjacent = detail.querySelector('.result-adjacent');
            adjacent.replaceChildren();
            adjacent.hidden = true;
            if (position < 0) return;
            [[posts[position + 1], '이전 글'], [posts[position - 1], '다음 글']].forEach(([neighbor, label]) => {
                if (!neighbor) return;
                const link = document.createElement('a');
                link.href = postUrl(neighbor.id);
                const direction = document.createElement('span');
                direction.textContent = label;
                const title = document.createElement('span');
                title.textContent = neighbor.title;
                link.append(direction, title);
                adjacent.append(link);
            });
            adjacent.hidden = adjacent.children.length === 0;
        }

        // 본문 이동은 해시 주소 사용. 뒤로가기 시 목록 조건·스크롤 복원.
        function renderRoute() {
            const route = location.hash.slice(1).split('/');
            if (route[0] !== 'results') return;
            const version = ++routeVersion;
            status.hidden = true;
            if (route.length === 1) {
                const previousId = state.openId;
                state.openId = null;
                section.dataset.resultsView = 'list';
                detail.hidden = true;
                index.hidden = false;
                renderList();
                if (previousId) {
                    requestAnimationFrame(() => {
                        if (version !== routeVersion) return;
                        [...list.querySelectorAll('a')].find((link) => link.dataset.postId === previousId)?.focus({ preventScroll: true });
                        window.scrollTo({ top: state.scroll, behavior: 'instant' });
                    });
                }
                return;
            }
            section.dataset.resultsView = 'detail';
            index.hidden = true;
            detail.hidden = true;
            let id = '';
            try {
                id = route[1] === 'post' && route.length === 3 ? decodeURIComponent(route[2]) : '';
            } catch { /* 잘못된 주소는 없는 게시글로 처리 */ }
            const post = state.posts.find((item) => item.id === id);
            if (!post) {
                status.querySelector('p').textContent = '게시글을 찾을 수 없어요.';
                status.hidden = false;
                return;
            }
            state.openId = post.id;
            detail.querySelector('.result-category').textContent = post.category === 'all' ? '이벤트 안내' : categoryName(post.category);
            const date = detail.querySelector('time');
            date.dateTime = post.publishedAt;
            date.textContent = dateLabel(post.publishedAt);
            const title = detail.querySelector('h3');
            title.textContent = post.title;
            detail.querySelector('.result-content').replaceChildren(...post.content.cloneNode(true).childNodes);
            renderAdjacent(post);
            detail.hidden = false;
            if (section.dataset.activeTab === 'results') title.focus({ preventScroll: true });
        }

        filters.querySelectorAll('button').forEach((button) => {
            button.addEventListener('click', () => {
                state.category = button.value;
                state.page = 1;
                renderList();
            });
        });
        search.addEventListener('submit', (event) => {
            event.preventDefault();
            state.query = input.value.trim();
            state.page = 1;
            renderList();
        });
        input.addEventListener('input', () => {
            if (!input.value && state.query) {
                state.query = '';
                state.page = 1;
                renderList();
            }
        });
        empty.querySelector('button').addEventListener('click', () => {
            Object.assign(state, { category: 'all', query: '', page: 1 });
            input.value = '';
            renderList();
        });
        list.addEventListener('click', (event) => {
            if (!event.target.closest('a') || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            state.scroll = scrollY;
            if (location.hash !== '#results') history.replaceState(history.state, '', '#results');
        });
        window.addEventListener('hashchange', () => {
            if (location.hash.startsWith('#results')) renderRoute();
            else routeVersion++;
        });
        renderList();
        if (location.hash.startsWith('#results')) renderRoute();
    }

    // 첫 화면 스크롤 연출
    const section = document.querySelector('.hero-scroll');
    const stage = document.querySelector('.hero-stage');
    const visual = document.querySelector('.hero-visual');
    const canvas = document.querySelector('.book-sequence');
    const fallbackImage = document.querySelector('.hero-image');
    const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const compactViewport = matchMedia('(max-width: 1200px)');
    const frameSources = Array.from({ length: 8 }, (_,i) =>
        'assets/book-sequence/frame-' + String(i).padStart(2, '0') + '.jpg');
    const context = canvas.getContext('2d', { alpha: false });
    const frameWidth = canvas.width;
    const frameHeight = canvas.height;
    let images;
    let imagesPromise;
    let setupVersion = 0;
    let activationDeferred = false;
    let currentProgress = 0;
    let targetProgress = 0;
    let animationFrame = 0;
    let previousTime = 0;
    let sectionTop = 0;
    let scrollDistance = 1;
    let hasCompleted = false;
    let shineTimer = 0;
    let measureFrame = 0;

    const clamp = (value) => Math.max(0, Math.min(1, value));
    function smooth(start, end, value) {
        const t = clamp((value - start) / (end - start));
        return t * t * (3 - 2 * t);
    }
    function activeSequence() {
        return (compactViewport.matches || (images && context)) && !systemMotion.matches
            && document.documentElement.classList.contains('has-image-sequence');
    }
    function visibility() {
        const rect = visual.getBoundingClientRect();
        return Math.max(0, Math.min(rect.bottom, innerHeight) - Math.max(rect.top, 0))
            / Math.max(1, Math.min(rect.height, innerHeight));
    }
    function stopFrame() {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        previousTime = 0;
    }
    function resetShine() {
        clearTimeout(shineTimer);
        hasCompleted = false;
        stage.classList.remove('is-shining');
    }
    function updateCompletion(progress) {
        if (progress >= .995 && !hasCompleted) {
            hasCompleted = true;
            if (visibility() > .15) {
                shineTimer = setTimeout(() => {
                    if (activeSequence() && hasCompleted && visibility() > .15) stage.classList.add('is-shining');
                }, 160);
            }
        } else if (progress < .90 && hasCompleted) resetShine();
    }

    // 마이크는 마지막 프레임으로 고정해 형태·로고 흔들림 방지
    function createMicrophonePath() {
        if (typeof Path2D === 'undefined') return null;
        const path = new Path2D();
        document.querySelectorAll('#microphoneSilhouette > *').forEach((shape) => {
            if (shape.tagName.toLowerCase() === 'path') path.addPath(new Path2D(shape.getAttribute('d')));
            if (shape.tagName.toLowerCase() === 'ellipse') {
                const ellipse = new Path2D();
                ellipse.ellipse(Number(shape.getAttribute('cx')), Number(shape.getAttribute('cy')),
                    Number(shape.getAttribute('rx')), Number(shape.getAttribute('ry')), 0, 0, Math.PI * 2);
                path.addPath(ellipse);
            }
            if (shape.tagName.toLowerCase() === 'rect') {
                path.rect(Number(shape.getAttribute('x')), Number(shape.getAttribute('y')),
                    Number(shape.getAttribute('width')), Number(shape.getAttribute('height')));
            }
        });
        return path;
    }
    const microphonePath = createMicrophonePath();

    // 인접 프레임을 섞어 이미지 전환 완화
    function draw(progress) {
        if (compactViewport.matches) {
            stage.style.setProperty('--mobile-hero-progress', clamp(progress));
            updateCompletion(progress);
            return;
        }
        const position = clamp(progress) * (images.length - 1);
        const first = Math.floor(position);
        const next = Math.min(first + 1, images.length - 1);
        const blend = smooth(.35, 1, position - first);
        context.setTransform(canvas.width / frameWidth, 0, 0, canvas.height / frameHeight, 0, 0);
        context.globalAlpha = 1;
        context.drawImage(images[first], 0, 0, frameWidth, frameHeight);
        if (next !== first && blend > 0) {
            context.globalAlpha = blend;
            context.drawImage(images[next], 0, 0, frameWidth, frameHeight);
            context.globalAlpha = 1;
        }
        if (microphonePath) {
            context.save();
            context.clip(microphonePath);
            context.drawImage(images[images.length - 1], 0, 0, frameWidth, frameHeight);
            context.restore();
        }
        updateCompletion(progress);
    }
    function progressAtScroll() {
        return clamp((scrollY - sectionTop) / scrollDistance);
    }
    function animate(timestamp) {
        if (!activeSequence()) { stopFrame(); return; }
        const elapsed = previousTime ? Math.min((timestamp - previousTime) / 1000, .2) : 1 / 60;
        previousTime = timestamp;
        currentProgress += (targetProgress - currentProgress) * (1 - Math.exp(-elapsed * 20));
        if (Math.abs(currentProgress - targetProgress) < .0002) currentProgress = targetProgress;
        if (visibility() > 0) draw(currentProgress);
        else updateCompletion(currentProgress);
        animationFrame = currentProgress === targetProgress ? 0 : requestAnimationFrame(animate);
        if (!animationFrame) previousTime = 0;
    }
    function requestRender() {
        updateNavigation();
        if (!activeSequence()) {
            if (activationDeferred && scrollY <= sectionTop + 2 && !systemMotion.matches) {
                activationDeferred = false;
                configureSequence();
            }
            return;
        }
        targetProgress = progressAtScroll();
        if (targetProgress === 1) {
            stopFrame();
            currentProgress = 1;
            if (visibility() > 0) draw(1);
            else updateCompletion(1);
            return;
        }
        if (visibility() === 0) {
            stopFrame();
            currentProgress = targetProgress;
            updateCompletion(currentProgress);
            return;
        }
        if (!animationFrame) animationFrame = requestAnimationFrame(animate);
    }
    function measure() {
        sectionTop = section.getBoundingClientRect().top + scrollY;
        navigationStart = stage.clientHeight;
        scrollDistance = compactViewport.matches
            ? Math.max(1, Math.min(140, stage.clientHeight * .18))
            : Math.max(1, Math.min(stage.clientHeight * .65, visual.clientHeight * 1.2));
        // 마지막 장을 보여준 뒤 배너가 올라가도록 짧은 여유 구간 확보
        const holdDistance = compactViewport.matches ? 0 : Math.min(120, stage.clientHeight * .12);
        section.style.setProperty('--book-scroll-space', `${scrollDistance + holdDistance}px`);
        updateNavigation();
        requestRender();
    }
    function scheduleMeasure() {
        if (measureFrame) return;
        measureFrame = requestAnimationFrame(() => {
            measureFrame = 0;
            measure();
        });
    }
    function loadImage(url) {
        const image = new Image();
        image.decoding = 'async';
        image.src = url;
        return image.decode().then(() => image);
    }
    async function configureSequence() {
        const version = ++setupVersion;
        stopFrame();
        resetShine();
        if (systemMotion.matches || (!compactViewport.matches && !context)) {
            document.documentElement.classList.remove('has-image-sequence');
            stage.style.removeProperty('--mobile-hero-progress');
            scheduleMeasure();
            return;
        }
        try {
            // 모바일은 투명 마이크 이미지 사용, 책 프레임은 PC에서만 로드
            if (!compactViewport.matches) {
                imagesPromise ||= Promise.all(frameSources.map(loadImage));
                const loaded = await imagesPromise;
                if (version !== setupVersion || systemMotion.matches) return;
                images = loaded;
            }
            if (activationDeferred && scrollY > sectionTop + 2) return;
            if (!activeSequence() && scrollY > sectionTop + stage.clientHeight * .9) {
                activationDeferred = true;
                return;
            }
            document.documentElement.classList.add('has-image-sequence');
            measure();
            currentProgress = targetProgress = progressAtScroll();
            draw(currentProgress);
        } catch (error) {
            document.documentElement.classList.remove('has-image-sequence');
            fallbackImage.src = frameSources[frameSources.length - 1];
            console.warn('Image sequence unavailable; displaying the final photograph.', error);
        }
    }

    // 바로가기는 책 시퀀스를 건너뛰고 이동
    document.querySelectorAll('.event-jump').forEach((link) => {
        link.addEventListener('click', (event) => {
            if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            if (!activeSequence()) {
                activationDeferred = true;
                setupVersion++;
            }
            stopFrame();
            resetShine();
            if (compactViewport.matches || (images && context)) {
                currentProgress = targetProgress = 1;
                draw(1);
            }
            activateEventTab(eventTabs[0]);
            const targetHeading = link.hash === '#annual-calendar'
                ? document.querySelector('#calendarTitle') : eventsTitle;
            targetHeading.focus({ preventScroll: true });
            const destination = compactViewport.matches && link.hash === '#annual-calendar'
                ? document.querySelector('#annual-calendar') : eventsSection;
            destination.scrollIntoView({ behavior: 'instant', block: 'start' });
            requestAnimationFrame(() => destination.scrollIntoView({ behavior: 'instant', block: 'start' }));
        });
    });
    window.addEventListener('scroll', requestRender, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });
    window.addEventListener('pageshow', scheduleMeasure);
    compactViewport.addEventListener('change', configureSequence);
    systemMotion.addEventListener('change', configureSequence);
    const heroResize = new ResizeObserver(scheduleMeasure);
    heroResize.observe(visual);
    heroResize.observe(section);
    new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && activeSequence()) requestRender();
    }, { threshold: [0, .1] }).observe(visual);
    // #ongoing 등 주소의 해시에 해당하는 탭 열기
    function showLinkedTab() {
        const tabName = location.hash.slice(1).split('/')[0];
        const tab = eventTabs.find((item) => item.dataset.eventTab === tabName);
        if (!tab) return;
        if (!activeSequence()) {
            activationDeferred = true;
            setupVersion++;
        }
        activateEventTab(tab);
    }
    window.addEventListener('hashchange', showLinkedTab);
    initResultsBoard();
    measure();
    showLinkedTab();
    configureSequence();
})();
