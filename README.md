# Untitled

A quiet diary from a backpacking trip through Thailand. Ink on paper: a title written letter by letter,
a film strip that plays as you scroll, an ink-drawn map with real coordinates, and an archive of photographs.

Plain HTML, CSS, JavaScript and JSON. No build step, no dependencies.

## Pages

| Page | File | Content |
| --- | --- | --- |
| Start | `index.html` | Typed title, film strip driven by scroll, map |
| Archive | `archive.html` | All photographs as a contact sheet |

## How it works

- **Title:** `js/components/title.js` types the title and coordinates with `js/shared/typewriter.js`.
- **Film strip:** `js/components/film.js` builds the strip from `data/frames.json`. The scroll position decides which frame is shown.
- **Map:** `js/components/map.js` projects `data/thailand.geojson` and every place in `data/places.json`
  with one function, so outline, grid and places always line up. Coordinates are written as text, not buttons.
- **Archive:** `js/pages/archive.js` builds a contact sheet from `data/photos.json`.

## Run locally

1. Open the folder in Visual Studio Code.
2. Install the extension **Live Server**.
3. Right-click `index.html` and choose **Open with Live Server**.

The pages load JSON with `fetch`, so opening the files by double-click does not work.

## Folder structure

```
.
├─ index.html, archive.html
├─ css/              base.css, components/strip.css, pages/
├─ js/               shared/, components/, pages/
├─ data/             site.json, frames.json, places.json, photos.json, thailand.geojson
├─ assets/           frames/, source-sheets/, photos/, fonts/
└─ tools/            slice_frames.py
```

## Adding content

**A place:** add an object to `data/places.json` with `id`, `name`, `lat`, `lon`, `label` (`dx`, `dy`) and `note`.

**A photograph:** put a web-sized JPG in `assets/photos/` (lowercase file names, no EXIF data) and add it to
`data/photos.json`. Set `place` to a place `id` to show it on the map.

## Rebuilding the film strip frames

```
pip install pillow numpy scipy
python tools/slice_frames.py
```

The script cuts each sheet in `assets/source-sheets/`, aligns every drawing to the same ground line,
makes the white background transparent and rewrites `data/frames.json`.

## Deploy

GitHub Pages: Settings → Pages → Deploy from a branch → `main` / root. All paths are relative.

## Credits

- Code conventions follow my earlier coursework (`leo.css`, `leoprojekt.js`): grouped CSS sections,
  arrow functions and JSON-driven rendering.
- Map outline: Natural Earth (public domain). Font: Courier Prime (OFL). See `THIRD-PARTY.md`.
- Film strip drawings: generated with Gemini, then cut, aligned and recolored with `tools/slice_frames.py`.
- Photographs and texts: © Nicolitsen.

## License

Source code: MIT, see `LICENSE`.
Photographs, texts and illustrations are not covered by the MIT license. All rights reserved.