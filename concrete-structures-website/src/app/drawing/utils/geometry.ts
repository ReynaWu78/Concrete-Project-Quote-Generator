// src/utils/geometry.ts
import { Point } from "../types";

/**
 * Calculate the area of a polygon using the Shoelace formula.
 * @param points - Array of Point objects representing polygon vertices
 * @returns The area of the polygon in square pixels
 */
export const calculatePolygonArea = (points: Point[]): number => {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    sum += points[i].x * points[j].y - points[j].x * points[i].y;
  }
  return Math.abs(sum / 2);
};

/**
 * Calculate the total length of a freehand curve.
 * @param points - Flattened array of x,y coordinates for the curve
 * @returns The total length of the curve in pixels
 */
export const calculateCurveLength = (points: number[]): number => {
  let length = 0;
  for (let i = 0; i < points.length - 2; i += 2) {
    const dx = points[i + 2] - points[i];
    const dy = points[i + 3] - points[i + 1];
    length += Math.hypot(dx, dy);
  }
  return length;
};

/**
 * Constrain a point to be either horizontal or vertical relative to a start point.
 * @param start - The starting point of the line
 * @param current - The current mouse position
 * @returns A new point that is either horizontally or vertically aligned with the start point
 */
export const constrainPoint = (start: Point, current: Point): Point => {
  const dx = Math.abs(current.x - start.x);
  const dy = Math.abs(current.y - start.y);

  if (dx > dy) {
    return { x: current.x, y: start.y }; // Horizontal line
  } else {
    return { x: start.x, y: current.y }; // Vertical line
  }
};

/**
 * Calculate the perimeter (circumference) of an ellipse using Ramanujan's approximation.
 * @param radiusX - The horizontal radius of the ellipse
 * @param radiusY - The vertical radius of the ellipse
 * @returns The approximate perimeter of the ellipse in pixels
 */
export const calculateEllipsePerimeter = (
  radiusX: number,
  radiusY: number
): number => {
  const h =
    Math.pow(radiusX - radiusY, 2) / Math.pow(radiusX + radiusY, 2);
  return Math.PI * (radiusX + radiusY) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
};

/**
 * Helper to calculate the length between two points.
 */
export const calculateLineLength = (p1: Point, p2: Point): number => {
    return Math.hypot(p2.x - p1.x, p2.y - p1.y);
};