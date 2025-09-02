// Helper functions for calculating the area of the various concrete shapes

type Dimensions = number[];

export const ShapeAreaDict: Record<string, (dimensions: Dimensions) => number> = {
    RECTANGLE: (dimensions: Dimensions) => rectangleArea(dimensions),
    SQUARE: (dimensions: Dimensions) => rectangleArea(dimensions),
    PARALLELOGRAM: (dimensions: Dimensions) => rectangleArea(dimensions),
    CIRCLE: (dimensions: Dimensions) => circleArea(dimensions),
    HEXAGON: (dimensions: Dimensions) => hexagonArea(dimensions),
    TRAPEZOID: (dimensions: Dimensions) => trapezoidArea(dimensions),
    OCTAGON: (dimensions: Dimensions) => octagonArea(dimensions)
}

// Valid for squares, rectangles and parallelograms
export function rectangleArea(dimensions: Dimensions): number {
    return dimensions[0] * dimensions[1];
}

export function circleArea(dimensions: Dimensions): number {
    return Math.PI * dimensions[0] * dimensions[0];
}

export function trapezoidArea(dimensions: Dimensions): number {
    return (dimensions[0] + dimensions[1]) * dimensions[2] / 2;
}

export function hexagonArea(dimensions: Dimensions): number {
    return (3 * Math.sqrt(3) / 2) * dimensions[0] * dimensions[0];
}

export function octagonArea(dimensions: Dimensions): number {
    return 2 * (1 + Math.sqrt(2)) * dimensions[0] * dimensions[0];
}
