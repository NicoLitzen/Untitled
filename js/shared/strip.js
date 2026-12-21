/* Builds pieces of film: a cell with perforation above and below, a frame and a number */

const createBand = (position) => {
    const band = document.createElement('div');
    band.classList.add('strip-band', 'strip-band-' + position);
    return band;
};

/* Creates one film cell. Without a file the cell is empty, which is used to reserve space.
   Options: file, alt, number, tag (element for the frame), lazy, onLoad, removeOnError */
export const createStripCell = (options) => {
    const cell = document.createElement('div');
    cell.classList.add('strip-cell');

    const frame = document.createElement(options.tag || 'div');
    frame.classList.add('strip-frame');

    if (options.file) {
        const image = document.createElement('img');
        image.alt = options.alt || '';
        image.decoding = 'async';
        if (options.lazy) {
            image.loading = 'lazy';
        }
        if (options.onLoad) {
            image.addEventListener('load', () => options.onLoad(cell));
        }
        if (options.removeOnError) {
            image.addEventListener('error', () => cell.remove());
        }
        image.src = options.file;
        frame.append(image);
    }

    if (options.number !== undefined) {
        const label = document.createElement('span');
        label.classList.add('strip-number');
        label.textContent = String(options.number).padStart(3, '0');
        frame.append(label);
    }

    cell.append(createBand('top'), frame, createBand('bottom'));
    return cell;
};