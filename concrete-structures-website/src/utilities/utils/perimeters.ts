// Helper functions for calculating the perimeter of the various concrete shapes

type Dimensions = number[];

export const ShapePerimeterDict: Record<string, (dimensions: number[]) => number> = {
    RECTANGLE: (dimensions: Dimensions) => rectanglePerimeter(dimensions),
    SQUARE: (dimensions: Dimensions) => rectanglePerimeter(dimensions),
    PARALLELOGRAM: (dimensions: Dimensions) => rectanglePerimeter(dimensions),
    CIRCLE: (dimensions: Dimensions) => circlePerimeter(dimensions),
    TRAPEZOID: (dimensions: Dimensions) => trapezoidPerimeter(dimensions),
    POLYGON: (dimensions: Dimensions) => polygonPerimeter(dimensions)
}

// Valid for rectangles and parallelograms
export function rectanglePerimeter(dimensions: Dimensions): number {
    return 2 * (dimensions[0] + dimensions[1]);
}

export function circlePerimeter(dimensions: Dimensions): number {
    return 2 * Math.PI * dimensions[0];
}

export function trapezoidPerimeter(dimensions: Dimensions): number {
    return dimensions[0] + dimensions[1] + dimensions[2] + dimensions[3];
}

export function polygonPerimeter(dimensions: Dimensions): number {
    return dimensions[1] * dimensions[0];
}
