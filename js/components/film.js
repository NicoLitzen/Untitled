const filmSection = document.getElementById('film');
const filmWindow = document.getElementById('filmWindow');
const filmStrip = document.getElementById('filmStrip');

/* How many times the walk cycle repeats before and after the story, and how long one frame lasts */
const WALK_CYCLES_BEFORE = 2;
const WALK_CYCLES_AFTER = 2;
const SCROLL_PER_FRAME = 0.16;

let cells = [];
let cellWidth = 0;
let currentIndex = -1;
let lastWidth = window.innerWidth;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

/* Repeats a list of frames the given number of times */
const repeat = (list, times) => {
    const result = [];
    for (let i = 0; i < times; i++) {
        list.forEach((item) => result.push(item));
    }
    return result;
};

/* Walk, stop and turn, pick up the backpack, leave, walk */
const buildTimeline = (frames) => {
    const getPhase = (phase) => frames.filter((frame) => frame.phase === phase);
    const walk = getPhase('walk');
    return repeat(walk, WALK_CYCLES_BEFORE).concat(
        getPhase('stop'),
        getPhase('pickup'),
        getPhase('leave'),
        repeat(walk, WALK_CYCLES_AFTER)
    );
};

const createBand = (position) => {
    const band = document.createElement('div');
    band.classList.add('strip-band', 'strip-band-' + position);
    return band;
};

/* Creates one film cell with perforation, picture and frame number */
const createCell = (frame, number) => {
    const cell = document.createElement('div');
    cell.classList.add('strip-cell');

    const view = document.createElement('div');
    view.classList.add('strip-frame');

    const image = document.createElement('img');
    image.src = frame.file;
    image.alt = '';
    image.decoding = 'async';

    const label = document.createElement('span');
    label.classList.add('strip-number');
    label.textContent = String(number).padStart(3, '0');

    view.append(image, label);
    cell.append(createBand('top'), view, createBand('bottom'));
    return cell;
};

/* Glides the strip so the chosen frame is in the middle */
const showFrame = (index) => {
    if (index === currentIndex) {
        return;
    }
    currentIndex = index;
    cells.forEach((cell, cellIndex) => {
        cell.classList.toggle('is-current', cellIndex === index);
    });
    const offset = window.innerWidth / 2 - (index + 0.5) * cellWidth;
    filmStrip.style.transform = 'translateX(' + offset + 'px)';
};

/* Scroll position decides which frame is shown */
const update = () => {
    const rect = filmSection.getBoundingClientRect();
    const viewport = window.innerHeight;
    const scrollable = rect.height - viewport;
    const entry = clamp(1 - rect.top / viewport, 0, 1);
    const progress = scrollable > 0 ? clamp(-rect.top / scrollable, 0, 1) : 0;

    filmWindow.style.opacity = entry;
    filmWindow.style.transform = 'translateY(' + (1 - entry) * 12 + 'svh)';
    showFrame(Math.round(progress * (cells.length - 1)));
};

const measure = () => {
    cellWidth = cells[0].offsetWidth;
    filmSection.style.height = window.innerHeight * (1 + (cells.length - 1) * SCROLL_PER_FRAME) + 'px';
    currentIndex = -1;
    update();
};

/* Phones fire resize when the address bar moves, so only react when the width changes */
const handleResize = () => {
    if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        measure();
    }
};

export const buildFilm = (frames) => {
    buildTimeline(frames).forEach((frame, index) => {
        const cell = createCell(frame, index + 1);
        cells.push(cell);
        filmStrip.append(cell);
    });
    if (cells.length === 0) {
        return;
    }
    measure();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', handleResize);
};