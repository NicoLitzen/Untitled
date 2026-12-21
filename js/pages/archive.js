import { loadJson } from '../shared/data.js';
import { createStripCell } from '../shared/strip.js';

const sheet = document.getElementById('sheet');
const viewer = document.getElementById('viewer');
const viewerImage = document.getElementById('viewerImage');
const viewerCaption = document.getElementById('viewerCaption');

let photos = [];
let columns = 0;
let openIndex = 0;

const getColumns = () => {
    if (window.innerWidth < 600) {
        return 2;
    }
    if (window.innerWidth < 1000) {
        return 3;
    }
    if (window.innerWidth < 1400) {
        return 4;
    }
    return 5;
};

const formatNumber = (index) => String(index + 1).padStart(3, '0');

/* One photograph as a frame on the contact sheet; the frame is a button that opens the viewer */
const createFrame = (photo, index) => {
    const cell = createStripCell({
        file: photo.file,
        alt: photo.title || '',
        number: index + 1,
        tag: 'button',
        lazy: true,
        removeOnError: true
    });
    const frame = cell.querySelector('.strip-frame');
    frame.setAttribute('aria-label', 'Open photograph ' + formatNumber(index));
    frame.addEventListener('click', () => openViewer(index));
    return cell;
};

/* Builds the sheet row by row */
const renderSheet = () => {
    columns = getColumns();
    sheet.style.setProperty('--columns', columns);
    sheet.replaceChildren();

    for (let start = 0; start < photos.length; start += columns) {
        const row = document.createElement('div');
        row.classList.add('strip', 'contact-row');
        photos.slice(start, start + columns).forEach((photo, offset) => {
            row.append(createFrame(photo, start + offset));
        });
        sheet.append(row);
    }
};

const openViewer = (index) => {
    openIndex = (index + photos.length) % photos.length;
    const photo = photos[openIndex];
    viewerImage.src = photo.file;
    viewerImage.alt = photo.title || '';
    viewerCaption.textContent = formatNumber(openIndex) + (photo.title ? '  ' + photo.title : '');
    viewer.hidden = false;
};

const closeViewer = () => {
    viewer.hidden = true;
};

viewer.addEventListener('click', closeViewer);

document.addEventListener('keydown', (event) => {
    if (viewer.hidden) {
        return;
    }
    if (event.key === 'Escape') {
        closeViewer();
    }
    if (event.key === 'ArrowRight') {
        openViewer(openIndex + 1);
    }
    if (event.key === 'ArrowLeft') {
        openViewer(openIndex - 1);
    }
});

window.addEventListener('resize', () => {
    if (getColumns() !== columns) {
        renderSheet();
    }
});

loadJson('data/photos.json')
    .then((data) => {
        photos = data;
        renderSheet();
    })
    .catch((error) => {
        console.log(error);
    });