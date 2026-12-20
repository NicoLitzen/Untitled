/* Loads a JSON file and returns its content */
export const loadJson = (path) => {
    return fetch(path).then((response) => {
        if (!response.ok) {
            throw new Error('Could not load ' + path);
        }
        return response.json();
    });
};