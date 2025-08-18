// Valid for rectangles and parallelograms
export function rectanglePerimeter(width, height) {
    return 2 * (width + height);
}

export function circlePerimeter(radius) {
    return 2 * Math.PI * radius;
}

export function trapezoidPerimeter(base1, base2, side1, side2) {
    return base1 + base2 + side1 + side2;
}

export function polygonPerimeter(sides, numberOfSides) {
    return sides * numberOfSides;
}

