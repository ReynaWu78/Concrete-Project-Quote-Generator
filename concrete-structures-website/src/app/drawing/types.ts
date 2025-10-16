/**
 * @file This file contains the type definitions for the drawing feature.
 */

/**
 * Represents a point on the canvas.
 */
export type Point = { x: number; y: number };

/**
 * Represents a drawn shape with its id, area and perimeter.
 */
export type DrawnShape = {
    id: string;
    area: number;
    perimeter: number;
};

/**
 * Represents a polygon with its points, line lengths, and area.
 */
export type PolygonData = {
  id: string;
  points: Point[];
  lineLengths: number[];
  area: number;
  // When false the polygon should not render editable vertex handles
  editable?: boolean;
};

/**
 * Represents a straight line with its start and end points, and length.
 */
export type LineData = {
  id: string;
  start: Point;
  end: Point;
  length: number;
};

/**
 * Represents a freehand curve with its points and length.
 */
export type CurveData = {
  id: string;
  points: number[]; // Flattened array of x,y coordinates for Konva
  length: number;
};

/**
 * Represents a rectangle with its position, dimensions, perimeter, and area.
 */
export type RectangleData = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  perimeter: number;
  area: number;
};

/**
 * Represents a circle or ellipse with its position, radii, perimeter, and area.
 */
export type CircleData = {
  id: string;
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  perimeter: number; // Approximation for ellipse
  area: number;
};

/**
 * Represents the available drawing tools.
 */
export type DrawingTool =
  | "polygon"
  | "line"
  | "curve"
  | "constrainedLine"
  | "rectangle"
  | "circle"
  | "none"
  | null;