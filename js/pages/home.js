import { loadJson } from '../shared/data.js';
import { startTitle } from '../components/title.js';
import { buildFilm } from '../components/film.js';
import { buildMap } from '../components/map.js';

/* Each part loads on its own, so one missing file does not stop the others */
loadJson('data/site.json')
    .then(startTitle)
    .catch((error) => {
        console.log(error);
    });

loadJson('data/frames.json')
    .then((data) => {
        buildFilm(data.frames);
    })
    .catch((error) => {
        console.log(error);
    });

/* The photographs are optional; the map works without them */
const loadPhotos = () => {
    return loadJson('data/photos.json').catch((error) => {
        console.log(error);
        return [];
    });
};

Promise.all([
    loadJson('data/places.json'),
    loadPhotos(),
    loadJson('data/thailand.geojson')
])
    .then(([places, photos, geojson]) => {
        buildMap(geojson, places, photos);
    })
    .catch((error) => {
        console.log(error);
    });