import { typeText, wait } from '../shared/typewriter.js';
import { formatCoordinate } from '../shared/coordinates.js';

const titleStage = document.getElementById('titleStage');
const titleLine = document.getElementById('titleLine');
const coordinateLine = document.getElementById('coordinateLine');
const scrollHint = document.getElementById('scrollHint');

/* Types the title, the coordinates and a scroll hint, one after the other */
export const startTitle = (site) => {
    const coordinates = formatCoordinate(site.coordinates.lat, site.coordinates.lon);

    typeText(titleLine, site.title, 0.6)
        .then(() => wait(400))
        .then(() => typeText(coordinateLine, coordinates, 1))
        .then(() => wait(1800))
        .then(() => typeText(scrollHint, 'scroll', 1));
};

/* Fades the title while the page scrolls away from it */
window.addEventListener('scroll', () => {
    titleStage.style.opacity = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.7));
}, { passive: true });