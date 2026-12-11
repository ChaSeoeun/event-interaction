// App chrome can overlap even a modern WebView's layout viewport. Cap the first
// screen at its initially visible height, without following toolbar/keyboard changes.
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

// Build the compact calendar from the same months as the desktop table.
const annualCalendar = document.querySelector('.annual-calendar');
const mobileCalendar = annualCalendar.querySelector('.mobile-calendar');
annualCalendar.querySelectorAll('.calendar-table tbody tr').forEach((row, index) => {
    const title = row.querySelector('th').textContent;
    const calendarCells = [...row.querySelectorAll('td')];
    const monthLabels = calendarCells.flatMap((cell) =>
        Array(cell.colSpan).fill(cell.querySelector('.calendar-bar')?.textContent.trim() || ''));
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

const eventNavigation = document.querySelector('.event-navigation');
const eventsSection = document.querySelector('#events');
const eventsTitle = document.querySelector('#eventsTitle');
const eventTabs = [...document.querySelectorAll('[data-event-tab]')];
const eventPanels = [...document.querySelectorAll('.event-panel')];
const tabEyebrow = document.querySelector('.events-eyebrow');
const tabDescription = document.querySelector('.events-header > p:last-child');
const tabCopy = {
    about: [tabEyebrow.textContent, eventsTitle.textContent, tabDescription.textContent],
    ongoing: ['지금 시작하는 도전', '새로운 도전이 기다리고 있어요.', '참여할 수 있는 이벤트와 자세한 일정을 확인해 보세요.'],
    winners: ['도전이 빛나는 순간', '우리의 도전이, 멋진 작품으로.', '리틀팍스 친구들의 빛나는 순간을 만나보세요.'],
    results: ['기다리던 소식', '도전의 결과를 확인하세요.', '이벤트별 수상자와 반가운 소식을 만나보세요.'],
};
function activateEventTab(selected, focus = false) {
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
new IntersectionObserver(([entry]) => {
    eventNavigation.classList.toggle('is-stuck', entry.boundingClientRect.top < 0);
}, { threshold: 0 }).observe(document.querySelector('.event-navigation-marker'));

const section = document.querySelector('.hero-scroll');
const stage = document.querySelector('.hero-stage');
const visual = document.querySelector('.hero-visual');
const canvas = document.querySelector('.book-sequence');
const shine = document.querySelector('.mic-shine');
const fallbackImage = document.querySelector('.hero-image');
const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
const compactViewport = matchMedia('(max-width: 900px), (max-width: 1100px) and (max-height: 540px)');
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
    return images && context && !systemMotion.matches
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

// Reuse the original microphone pixels in every frame: the logo and metal
// stay completely still while only the photographic book images change.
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

function draw(progress) {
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
    if (!activeSequence()) {
        if (activationDeferred && scrollY <= sectionTop + 2 && !systemMotion.matches) {
            activationDeferred = false;
            configureSequence();
        }
        return;
    }
    targetProgress = progressAtScroll();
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
    scrollDistance = compactViewport.matches
        ? Math.max(1, Math.min(stage.clientHeight * .65, visual.clientHeight * 1.2))
        : Math.max(1, section.offsetHeight - stage.offsetHeight);
    // Cap mobile drawing work at the displayed image size and 2x pixel density.
    const displayWidth = Math.min(visual.clientWidth, visual.clientHeight * frameWidth / frameHeight);
    const renderWidth = compactViewport.matches
        ? Math.max(1, Math.min(frameWidth, Math.round(displayWidth * Math.min(devicePixelRatio || 1, 2))))
        : frameWidth;
    const renderHeight = Math.max(1, Math.round(renderWidth * frameHeight / frameWidth));
    if (canvas.width !== renderWidth || canvas.height !== renderHeight) {
        canvas.width = renderWidth;
        canvas.height = renderHeight;
        if (activeSequence()) draw(currentProgress);
    }
    const aspectRatio = compactViewport.matches ? 'xMidYMax meet' : 'xMidYMid slice';
    if (shine.getAttribute('preserveAspectRatio') !== aspectRatio) {
        shine.setAttribute('preserveAspectRatio', aspectRatio);
    }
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
    if (systemMotion.matches || !context) {
        document.documentElement.classList.remove('has-image-sequence');
        return;
    }
    try {
        imagesPromise ||= Promise.all(frameSources.map(loadImage));
        const loaded = await imagesPromise;
        if (version !== setupVersion || systemMotion.matches) return;
        images = loaded;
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

document.querySelectorAll('.event-jump').forEach((link) => {
    link.addEventListener('click', (event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Jump directly; never play through the intervening images.
        if (!activeSequence()) {
            activationDeferred = true;
            setupVersion++;
        }
        stopFrame();
        resetShine();
        if (images && context) {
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
compactViewport.addEventListener('change', scheduleMeasure);
systemMotion.addEventListener('change', configureSequence);
new ResizeObserver(scheduleMeasure).observe(visual);
new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && activeSequence()) requestRender();
}, { threshold: [0, .1] }).observe(visual);
measure();
configureSequence();
