/* Formats latitude and longitude, e.g. 13.7563° N, 100.5018° E */
export const formatCoordinate = (lat, lon) => {
    const latitude = Math.abs(lat).toFixed(4) + '° ' + (lat >= 0 ? 'N' : 'S');
    const longitude = Math.abs(lon).toFixed(4) + '° ' + (lon >= 0 ? 'E' : 'W');
    return latitude + ', ' + longitude;
};