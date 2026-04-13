export function randomIntBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function mathNumberNode(number) {
    if (number < 0) {
        return `<mrow><mo>−</mo><mn>${Math.abs(number)}</mn></mrow>`;
    }
    return `<mn>${number}</mn>`;
}
