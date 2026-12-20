const BASE_DELAY = 85;
const PAUSES = { ' ': 40, ',': 220, '.': 320 };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

/* Waits the given number of milliseconds */
export const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Types text into an element letter by letter; a new call on the same element cancels the old one */
export const typeText = (element, text, speed = 1) => {
    const token = String(Math.random());
    element.dataset.typing = token;

    /* The untyped rest stays in the layout but is hidden, so nothing jumps */
    const typed = document.createElement('span');
    typed.classList.add('typewriter-typed');
    const rest = document.createElement('span');
    rest.classList.add('typewriter-rest');
    rest.textContent = text;
    element.replaceChildren(typed, rest);

    if (reducedMotion.matches) {
        typed.textContent = text;
        rest.textContent = '';
        return Promise.resolve();
    }

    element.classList.add('is-typing');

    const step = (count) => {
        if (element.dataset.typing !== token) {
            return Promise.resolve();
        }
        typed.textContent = text.slice(0, count);
        rest.textContent = text.slice(count);
        if (count >= text.length) {
            element.classList.remove('is-typing');
            return Promise.resolve();
        }
        const pause = PAUSES[text[count - 1]] || 0;
        const delay = (BASE_DELAY + Math.random() * 60 + pause) / speed;
        return wait(delay).then(() => step(count + 1));
    };

    return step(0);
};