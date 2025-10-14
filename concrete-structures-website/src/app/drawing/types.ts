/**
 * @file This file contains the type definitions for the drawing feature.
 */

/**
 * Represents a point on the canvas.
 */
export type Point = { x: number; y: number };

/**
 * Represents a polygon with its points, line lengths, and area.
 */
export type PolygonData = {
  points: Point[];
  lineLengths: number[];
  area: number;
};

/**
 * Represents a straight line with its start and end points, and length.
 */
export type LineData = {
  start: Point;
  end: Point;
  length: number;
};

/**
 * Represents a freehand curve with its points and length.
 */
export type CurveData = {
  points: number[]; // Flattened array of x,y coordinates for Konva
  length: number;
};

/**
 * Represents a rectangle with its position, dimensions, perimeter, and area.
 */
export type RectangleData = {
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
  | "none";