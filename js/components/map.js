import { typeText } from '../shared/typewriter.js';
import { formatCoordinate } from '../shared/coordinates.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const MAP_HEIGHT = 1000;
const MAP_PADDING = 70;
const LABEL_ROOM = 240;
const GRID_STEP = 5;

/* How fast the place text is typed; higher is faster */
const NOTE_SPEED = 5;

/* Places with more photographs than this get three columns instead of two */
const MAX_PHOTOS_FOR_TWO_COLUMNS = 6;

const mapSection = document.getElementById('map');
const mapSvg = document.getElementById('mapSvg');
const gallery = document.getElementById('gallery');
const placeName = document.getElementById('placeName');
const placeNote = document.getElementById('placeNote');
const mapHint = document.getElementById('mapHint');

let selectedId = null;
const placeGroups = {};

/* Creates an SVG element with the given attributes */
const svgElement = (name, attributes = {}) => {
    const element = document.createElementNS(SVG_NS, name);
    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });
    return element;
};

/* Collects every closed outline (ring) from the GeoJSON */
const collectRings = (geojson) => {
    const rings = [];
    const features = geojson.features || [geojson];
    features.forEach((feature) => {
        const geometry = feature.geometry || feature;
        const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
        polygons.forEach((polygon) => {
            polygon.forEach((ring) => rings.push(ring));
        });
    });
    return rings;
};

const getBounds = (rings) => {
    const bounds = { minLon: 180, maxLon: -180, minLat: 90, maxLat: -90 };
    rings.forEach((ring) => {
        ring.forEach(([lon, lat]) => {
            bounds.minLon = Math.min(bounds.minLon, lon);
            bounds.maxLon = Math.max(bounds.maxLon, lon);
            bounds.minLat = Math.min(bounds.minLat, lat);
            bounds.maxLat = Math.max(bounds.maxLat, lat);
        });
    });
    return bounds;
};

/* Turns longitude and latitude into x and y; the same function places outline, grid and places */
const createProjection = (bounds) => {
    const middleLat = (bounds.minLat + bounds.maxLat) / 2;
    const lonScale = Math.cos((middleLat * Math.PI) / 180);
    const scale = MAP_HEIGHT / (bounds.maxLat - bounds.minLat);
    const project = (lon, lat) => ({
        x: MAP_PADDING + (lon - bounds.minLon) * lonScale * scale,
        y: MAP_PADDING + (bounds.maxLat - lat) * scale
    });
    const contentWidth = (bounds.maxLon - bounds.minLon) * lonScale * scale;
    return { project, contentWidth };
};

const ringToPath = (ring, project) => {
    const points = ring.map(([lon, lat], index) => {
        const { x, y } = project(lon, lat);
        return (index === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    });
    return points.join('') + 'Z';
};

/* Faint latitude and longitude lines with small degree labels */
const drawGrid = (bounds, projection) => {
    const { project, contentWidth } = projection;
    const left = MAP_PADDING - 20;
    const right = MAP_PADDING + contentWidth + 20;
    const top = MAP_PADDING - 20;
    const bottom = MAP_PADDING + MAP_HEIGHT + 20;

    for (let lat = Math.ceil(bounds.minLat / GRID_STEP) * GRID_STEP; lat <= bounds.maxLat; lat += GRID_STEP) {
        const y = project(bounds.minLon, lat).y;
        mapSvg.append(svgElement('line', { class: 'map-grid', x1: left, y1: y, x2: right, y2: y }));
        const tick = svgElement('text', { class: 'map-tick', x: left - 8, y: y + 4, 'text-anchor': 'end' });
        tick.textContent = lat + '° N';
        mapSvg.append(tick);
    }

    for (let lon = Math.ceil(bounds.minLon / GRID_STEP) * GRID_STEP; lon <= bounds.maxLon; lon += GRID_STEP) {
        const x = project(lon, bounds.maxLat).x;
        mapSvg.append(svgElement('line', { class: 'map-grid', x1: x, y1: top, x2: x, y2: bottom }));
        const tick = svgElement('text', { class: 'map-tick', x: x, y: bottom + 28, 'text-anchor': 'middle' });
        tick.textContent = lon + '° E';
        mapSvg.append(tick);
    }
};

const drawOutline = (rings, projection) => {
    const outline = svgElement('path', {
        class: 'map-outline',
        d: rings.map((ring) => ringToPath(ring, projection.project)).join(''),
        filter: 'url(#ink)'
    });
    mapSvg.append(outline);
};

/* A place is a dot, a thin line and its coordinates as text */
const createPlace = (place, project) => {
    const { x, y } = project(place.lon, place.lat);
    const offset = place.label || { dx: 24, dy: -8 };
    const labelX = x + offset.dx;
    const labelY = y + offset.dy;
    const coordinates = formatCoordinate(place.lat, place.lon);

    /* The accessible name holds both the place name and the visible coordinates */
    const group = svgElement('g', {
        class: 'place',
        role: 'button',
        tabindex: '0',
        'aria-label': place.name + ', ' + coordinates,
        'aria-pressed': 'false'
    });
    const leader = svgElement('line', { class: 'place-leader', x1: x, y1: y, x2: labelX - 6, y2: labelY - 6 });
    const hit = svgElement('circle', { class: 'place-hit', cx: x, cy: y, r: 16 });
    const dot = svgElement('circle', { class: 'place-dot', cx: x, cy: y, r: 4 });
    const label = svgElement('text', { class: 'place-label', x: labelX, y: labelY });
    label.textContent = coordinates;

    group.append(leader, hit, dot, label);
    return group;
};

const createBand = (position) => {
    const band = document.createElement('div');
    band.classList.add('strip-band', 'strip-band-' + position);
    return band;
};

/* One photograph as a piece of film, numbered like in the archive */
const createGalleryCell = (photo, number, place) => {
    const cell = document.createElement('div');
    cell.classList.add('strip-cell', 'gallery-cell');

    const frame = document.createElement('div');
    frame.classList.add('strip-frame');

    const image = document.createElement('img');
    image.alt = photo.title || place.name;
    image.addEventListener('load', () => {
        requestAnimationFrame(() => cell.classList.add('is-shown'));
    });
    image.addEventListener('error', () => cell.remove());
    image.src = photo.file;

    const label = document.createElement('span');
    label.classList.add('strip-number');
    label.textContent = String(number + 1).padStart(3, '0');

    frame.append(image, label);
    cell.append(createBand('top'), frame, createBand('bottom'));
    return cell;
};

/* Marks one place as selected (or none, with null) for both sight and screen readers */
const markSelected = (id) => {
    Object.entries(placeGroups).forEach(([placeId, group]) => {
        const isSelected = placeId === id;
        group.classList.toggle('is-selected', isSelected);
        group.setAttribute('aria-pressed', isSelected);
    });
};

const clearSelection = () => {
    selectedId = null;
    markSelected(null);
    gallery.replaceChildren();
    typeText(placeName, '');
    typeText(placeNote, '');
};

/* Shows the name, the text and the photographs of a place */
const showPlace = (place, photos) => {
    selectedId = place.id;
    markSelected(place.id);
    typeText(placeName, place.name, 1.2);
    typeText(placeNote, place.note || '', NOTE_SPEED);

    /* Keep each photograph's number from the full list, so it matches the archive */
    const placePhotos = photos
        .map((photo, number) => ({ photo, number }))
        .filter((item) => item.photo.place === place.id);

    gallery.replaceChildren();
    gallery.style.setProperty('--columns', placePhotos.length > MAX_PHOTOS_FOR_TWO_COLUMNS ? 3 : 2);
    placePhotos.forEach((item, index) => {
        const cell = createGalleryCell(item.photo, item.number, place);
        cell.style.transitionDelay = index * 120 + 'ms';
        gallery.append(cell);
    });
};

const selectPlace = (place, photos) => {
    if (selectedId === place.id) {
        clearSelection();
    } else {
        showPlace(place, photos);
    }
};

export const buildMap = (geojson, places, photos) => {
    const rings = collectRings(geojson);
    const bounds = getBounds(rings);
    const projection = createProjection(bounds);
    const width = MAP_PADDING * 2 + projection.contentWidth + LABEL_ROOM;
    const height = MAP_PADDING * 2 + MAP_HEIGHT;
    mapSvg.setAttribute('viewBox', '0 0 ' + width.toFixed(0) + ' ' + height);

    drawGrid(bounds, projection);
    drawOutline(rings, projection);

    places.forEach((place) => {
        const group = createPlace(place, projection.project);
        group.addEventListener('click', () => selectPlace(place, photos));
        group.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                selectPlace(place, photos);
            }
        });
        placeGroups[place.id] = group;
        mapSvg.append(group);
    });

    /* Types the hint when the map first comes into view */
    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
            typeText(mapHint, 'Tap a coordinate.', 1);
            observer.disconnect();
        }
    }, { threshold: 0.4 });
    observer.observe(mapSection);
};