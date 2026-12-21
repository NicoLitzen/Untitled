# Untitled

An editorial travel diary from a backpacking journey through Thailand, designed with the restraint of ink on paper. Features a letter-by-letter typed title, a scroll-driven film strip, a coordinate-projected map, and a contact-sheet photograph archive.

Built with vanilla HTML, CSS, JavaScript, and JSON—no build step, no runtime dependencies.

## Features

- **Typewriter Title:** Renders the heading and coordinates sequentially via `js/components/title.js` and `js/shared/typewriter.js`.
- **Scroll-Driven Film Strip:** Dynamically generates a sequence of illustrated frames from `data/frames.json` synced to scroll position (`js/components/film.js`).
- **Projected Vector Map:** Maps `data/thailand.geojson` and location markers from `data/places.json` using a single projection function so outlines, gridlines, and coordinates stay precisely aligned (`js/components/map.js`).
- **Photograph Archive:** Displays `data/photos.json` as a clean contact sheet (`archive.html`, `js/pages/archive.js`).

## Pages

| Page | Entry Point | Description |
| --- | --- | --- |
| Home | `index.html` | Typed title, scroll-driven film strip, and projected map |
| Archive | `archive.html` | Complete photographic archive arranged as a contact sheet |

## Getting Started

Because the site loads JSON data via `fetch`, it must be served over HTTP rather than opened directly from the file system.

1. Open the repository folder in **Visual Studio Code**.
2. Install the **Live Server** extension.
3. Right-click `index.html` and select **Open with Live Server**.

## Project Structure

```text
.
├── index.html, archive.html
├── css/              # base.css, components/strip.css, pages/
├── js/               # shared/, components/, pages/
├── data/             # site.json, frames.json, places.json, photos.json, thailand.geojson
├── assets/           # frames/, source-sheets/, photos/, fonts/
└── tools/            # slice_frames.py