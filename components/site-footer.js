(() => {
    'use strict';

    const slot = document.querySelector('[data-site-footer]');
    if (!slot) return;

    slot.innerHTML = /* HTML */ `
        <footer class="site-footer">
            <div class="site-footer-inner">
                <div class="site-footer-top">
                    <div class="site-footer-brand">
                        <a href="https://www.littlefox.co.kr/ko/main" aria-label="리틀팍스 홈">
                            <img
                                src="https://www.littlefox.co.kr/static/layout/global/img/common/header_logo.png"
                                alt="Little Fox"
                                width="75"
                                height="38"
                                loading="lazy"
                            />
                        </a>
                        <p>이야기와 함께 자라는 자신감.</p>
                    </div>
                    <div class="site-family">
                        <p class="site-family-label">FAMILY SITE</p>
                        <nav aria-label="패밀리 사이트">
                            <a
                                href="https://school.littlefox.co.kr/"
                                target="_blank"
                                rel="noopener"
                            >
                                리틀팍스 어학원
                                <span class="sr-only">새 탭으로 열림</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                            <a
                                href="https://foxschool.littlefox.co.kr/home/"
                                target="_blank"
                                rel="noopener"
                            >
                                팍스스쿨
                                <span class="sr-only">새 탭으로 열림</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                            <a href="https://chinese.littlefox.com/" target="_blank" rel="noopener">
                                리틀팍스 중국어
                                <span class="sr-only">새 탭으로 열림</span>
                                <span aria-hidden="true">↗</span>
                            </a>
                        </nav>
                    </div>
                </div>
                <nav class="site-directory" aria-label="전체 서비스 안내">
                    <div>
                        <h2>리틀팍스영어</h2>
                        <ul>
                            <li><a href="https://company.littlefox.com">회사 소개</a></li>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/company">서비스 소개</a>
                            </li>
                            <li><a href="https://company.littlefox.com/ko/aff">제휴문의</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2>고객센터</h2>
                        <ul>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/forum/article_topic">
                                    자주 묻는 질문
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://www.littlefox.co.kr/ko/faq_forum/bbs_list/0/1/N/null/null//"
                                >
                                    문의 게시판
                                </a>
                            </li>
                            <li><a href="https://www.littlefox.co.kr/ko/free">무료체험</a></li>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/plaza/wallpaper">
                                    월페이퍼
                                </a>
                            </li>
                            <li>
                                <a href="https://www.google.com/intl/ko/chrome/">크롬 다운로드</a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h2>학습마당</h2>
                        <ul>
                            <li>
                                <a
                                    href="https://www.littlefox.co.kr/ko/testimonials_forum/english_worry_by_ceo"
                                >
                                    영어고민 by CEO
                                </a>
                            </li>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/grammar">
                                    알기 쉬운 영문법
                                </a>
                            </li>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/english/learn_note">
                                    영어 학습 노트
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div>
                        <h2>회원참여</h2>
                        <ul>
                            <li>
                                <a href="https://www.littlefox.co.kr/ko/english_forum">
                                    영어 글쓰기
                                </a>
                            </li>
                            <li><a href="speech.html">스피치 콘테스트</a></li>
                            <li><a href="dubbing.html">더빙 페스티벌</a></li>
                        </ul>
                    </div>
                    <div>
                        <h2>모바일 앱</h2>
                        <ul>
                            <li>
                                <a
                                    href="https://itunes.apple.com/kr/developer/little-fox-inc./id577332281"
                                >
                                    애플 앱스토어
                                    <span aria-hidden="true">↗</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://play.google.com/store/apps/developer?id=LITTLE+FOX+INC."
                                >
                                    구글 플레이
                                    <span aria-hidden="true">↗</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </nav>
                <section class="site-awards" aria-labelledby="siteAwardsTitle">
                    <div class="site-awards-heading">
                        <h2 id="siteAwardsTitle">리틀팍스 수상 이력</h2>
                        <div class="site-awards-controls">
                            <button type="button" data-awards-prev aria-label="이전 수상 이력">
                                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="m12 5-5 5 5 5" />
                                </svg>
                            </button>
                            <button type="button" data-awards-next aria-label="다음 수상 이력">
                                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                                    <path d="m8 5 5 5-5 5" />
                                </svg>
                            </button>
                        </div>
                    </div>
                    <div
                        class="site-awards-track"
                        tabindex="0"
                        role="group"
                        aria-label="수상 이력 목록"
                    >
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2024_creative"
                            aria-label="2024 Creative Child"
                        >
                            <i class="footer_sprite footer_award_creative" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2021_edvocate"
                            aria-label="2021 The Edvocate"
                        >
                            <i class="footer_sprite footer_award_edvocate" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2019_edTech"
                            aria-label="2019 EdTech"
                        >
                            <i class="footer_sprite footer_award_edTech" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2018_bessie"
                            aria-label="2018 BESSIE"
                        >
                            <i class="footer_sprite footer_award_bessie" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2018_parents"
                            aria-label="2018 Parents’ Choice"
                        >
                            <i class="footer_sprite footer_award_parents" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2018_gess"
                            aria-label="2018 GESS"
                        >
                            <i class="footer_sprite footer_award_gess" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2015_bbki"
                            aria-label="2016 우리 아이를 위한 베스트 브랜드 온라인 영어학습 부문 1위"
                        >
                            <i class="footer_sprite footer_sprite-0002" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/bett_award_finalist"
                            aria-label="BETT Award Finalist"
                        >
                            <i class="footer_sprite footer_sprite-0020" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2014_tca_classroom"
                            aria-label="2014 Teachers’ Choice Classroom"
                        >
                            <i class="footer_sprite footer_sprite-0003" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2014_tca_family"
                            aria-label="2014 Teachers’ Choice Family"
                        >
                            <i class="footer_sprite footer_sprite-0004" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/nppa_2013"
                            aria-label="2013 National Parenting Publications"
                        >
                            <i class="footer_sprite footer_sprite-0005" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/39th_bologna"
                            aria-label="Bologna Children’s Book Fair"
                        >
                            <i class="footer_sprite footer_sprite-0006" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2015_eddie"
                            aria-label="2015 EDDIE"
                        >
                            <i class="footer_sprite footer_award_eddie" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2015_edu_award"
                            aria-label="2015 Education Award"
                        >
                            <i class="footer_sprite footer_sprite-0001" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/ima_2013"
                            aria-label="2013 Interactive Media"
                        >
                            <i class="footer_sprite footer_sprite-0008" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/2015_dcga"
                            aria-label="2015 Digital Content"
                        >
                            <i class="footer_sprite footer_award_dcga" aria-hidden="true"></i>
                        </a>
                        <a
                            class="site-award"
                            href="https://www.littlefox.co.kr/ko/company/company_award/4th_software"
                            aria-label="Software Award"
                        >
                            <i class="footer_sprite footer_sprite-0007" aria-hidden="true"></i>
                        </a>
                    </div>
                </section>

                <div class="site-footer-bottom">
                    <div class="site-company">
                        <div class="site-company-info">
                            <p>
                                <span>㈜리틀팍스</span>
                                <span>대표이사 양명선, 김원재</span>
                                <span>사업자등록번호 214-86-50592</span>
                            </p>
                            <p>
                                <span>서울특별시 강남구 역삼로 447(대치동, 리틀팍스 빌딩)</span>
                                <span>통신판매신고 강남-1600호</span>
                            </p>
                            <p>
                                <span>전자출판물 인증 I410-141-26-08-095967707</span>
                                <span>팩스 02-538-3848</span>
                            </p>
                        </div>
                        <p class="site-copyright">
                            © 2000–2026 Little Fox Co., Ltd. All rights reserved.
                        </p>
                    </div>
                    <div class="site-contact">
                        <a href="tel:025388770">02-538-8770</a>
                        <a href="mailto:help@littlefox.co.kr">help@littlefox.co.kr</a>
                    </div>
                </div>
                <div class="site-footer-meta">
                    <nav class="site-footer-links" aria-label="회사 및 이용 안내">
                        <a href="https://company.littlefox.com">회사 소개</a>
                        <a href="https://www.littlefox.co.kr/ko/forum/article_topic">고객센터</a>
                        <a href="https://www.littlefox.co.kr/ko/help/usernote">서비스 이용약관</a>
                        <a class="site-privacy" href="https://www.littlefox.co.kr/ko/help/privacy">
                            개인정보 처리방침
                        </a>
                    </nav>
                    <nav class="site-social" aria-label="리틀팍스 소셜 채널">
                        <a href="https://cafe.naver.com/littlefoxenglish">네이버 카페</a>
                        <a href="https://blog.naver.com/lfreaders">네이버 블로그</a>
                        <a href="https://www.instagram.com/littlefox_english/">인스타그램</a>
                        <a href="http://pf.kakao.com/_XPFGl">카카오톡</a>
                    </nav>
                </div>
            </div>
        </footer>
    `;

    initSiteFooter();

    function initSiteFooter() {
        const track = document.querySelector('.site-awards-track');
        if (!track) return;
        const section = track.closest('.site-awards');
        const previous = document.querySelector('[data-awards-prev]');
        const next = document.querySelector('[data-awards-next]');
        const motion = matchMedia('(prefers-reduced-motion: reduce)');
        const originals = [...track.children];
        const duplicate = () =>
            originals.map((item) => {
                const copy = item.cloneNode(true);
                copy.dataset.awardsClone = '';
                copy.setAttribute('aria-hidden', 'true');
                copy.tabIndex = -1;
                return copy;
            });
        track.prepend(...duplicate());
        track.append(...duplicate());
        let cycle = 0;
        let settleTimer;
        const normalize = () => {
            clearTimeout(settleTimer);
            if (!cycle) return;
            const offset = track.scrollLeft - cycle;
            if (offset >= 0 && offset < cycle) return;
            track.scrollTo({
                left: cycle + (((offset % cycle) + cycle) % cycle),
                behavior: 'instant',
            });
        };
        const pause = document.createElement('button');
        pause.type = 'button';
        pause.dataset.awardsPause = '';
        previous.before(pause);
        let paused = motion.matches;
        let visible = false;
        let hovered = false;
        let timer;
        const updatePause = () => {
            pause.setAttribute(
                'aria-label',
                paused ? '수상 이력 자동 재생' : '수상 이력 자동 재생 일시정지',
            );
            pause.innerHTML = paused
                ? '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 5 7 5-7 5Z" fill="currentColor" stroke="none"/></svg>'
                : '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10"/></svg>';
        };
        const schedule = () => {
            clearTimeout(timer);
            const focused =
                section.contains(document.activeElement) && document.activeElement !== pause;
            if (
                paused ||
                !visible ||
                hovered ||
                focused ||
                document.hidden ||
                cycle <= track.clientWidth
            )
                return;
            timer = setTimeout(() => {
                normalize();
                const step =
                    track.firstElementChild.offsetWidth +
                    parseFloat(getComputedStyle(track).columnGap);
                track.scrollBy({ left: step, behavior: motion.matches ? 'instant' : 'smooth' });
                schedule();
            }, 3500);
        };
        const updateLayout = () => {
            const phase = cycle
                ? ((((track.scrollLeft - cycle) % cycle) + cycle) % cycle) / cycle
                : 0;
            cycle = originals[0].offsetLeft - track.firstElementChild.offsetLeft;
            track.scrollTo({ left: cycle * (1 + phase), behavior: 'instant' });
            previous.disabled = next.disabled = cycle <= track.clientWidth;
            schedule();
        };
        new ResizeObserver(updateLayout).observe(track);
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            schedule();
        }).observe(section);
        track.addEventListener(
            'scroll',
            () => {
                clearTimeout(settleTimer);
                settleTimer = setTimeout(normalize, 160);
            },
            { passive: true },
        );
        track.addEventListener('scrollend', normalize);
        const scroll = (direction) => {
            normalize();
            track.scrollBy({
                left: direction * track.clientWidth * 0.8,
                behavior: motion.matches ? 'instant' : 'smooth',
            });
            schedule();
        };
        previous.addEventListener('click', () => scroll(-1));
        next.addEventListener('click', () => scroll(1));
        pause.addEventListener('click', () => {
            paused = !paused;
            updatePause();
            schedule();
        });
        section.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'mouse') {
                hovered = true;
                schedule();
            }
        });
        section.addEventListener('pointerleave', () => {
            hovered = false;
            schedule();
        });
        section.addEventListener('focusin', schedule);
        section.addEventListener('focusout', () => queueMicrotask(schedule));
        track.addEventListener('wheel', schedule, { passive: true });
        document.addEventListener('visibilitychange', schedule);
        motion.addEventListener('change', () => {
            paused = motion.matches;
            updatePause();
            schedule();
        });
        updatePause();
        updateLayout();
    }
})();
