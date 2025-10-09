// src/types.ts

export type Point = { x: number; y: number };

export type PolygonData = {
  points: Point[];
  lineLengths: number[];
  area: number;
};

export type LineData = {
  start: Point;
  end: Point;
  length: number;
};

export type CurveData = {
  points: number[]; // Flattened array of x,y coordinates for Konva
  length: number;
};

export type RectangleData = {
  x: number;
  y: number;
  width: number;
  height: number;
  perimeter: number;
  area: number;
};

export type CircleData = {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  perimeter: number; // Approximation for ellipse
  area: number;
};

export type DrawingTool =
  | "polygon"
  | "line"
  | "curve"
  | "constrainedLine"
  | "rectangle"
  | "circle"
  | "none";