// Valid for squares, rectangles and parallelograms
export function rectangleArea(width, height) {
    return width * height;
}

export function circleArea(radius) {
    return Math.PI * radius * radius;
}

export function trapezoidArea(base1, base2, height) {
    return (base1 + base2) * height / 2;
}

export function hexagonArea(side) {
    return (3 * Math.sqrt(3) / 2) * side * side;
}

export function octagonArea(side) {
    return 2 * (1 + Math.sqrt(2)) * side * side;
}