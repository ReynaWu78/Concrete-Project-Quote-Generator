"use client";

import React, { useState } from "react";
import { Stage, Layer, Line, Text, Rect, Ellipse, Circle } from "react-konva";

type Point = { x: number; y: number };
type PolygonData = {
  points: Point[];
  lineLengths: number[];
  area: number;
};

type LineData = {
  start: Point;
  end: Point;
  length: number;
};

type CurveData = {
  points: number[]; // Flattened array of x,y coordinates for Konva
  length: number;
};

type RectangleData = {
  x: number;
  y: number;
  width: number;
  height: number;
  perimeter: number;
  area: number;
};

type CircleData = {
  x: number;
  y: number;
  radiusX: number;
  radiusY: number;
  perimeter: number; // Approximation for ellipse
  area: number;
};

type DrawingTool = "polygon" | "line" | "curve" | "constrainedLine" | "rectangle" | "circle" | "none";

/**
 * DrawingCanvas Component
 *
 * A comprehensive drawing tool that allows users to create and measure various geometric shapes.
 *
 * Features:
 * - Multiple drawing tools: Polygons, Lines, Curves, Constrained Lines, Rectangles, and Ovals/Ellipses
 * - Real-time measurements: Displays lengths, areas, and perimeters as shapes are drawn
 * - Grid background: 25px grid spacing with coordinate labels
 * - Zoom controls: Zoom in/out between 50% and 300%
 * - Vertex editing: Draggable vertices on polygons with ability to add new vertices
 * - Live previews: Shows dashed preview lines with measurements while drawing
 * - Clear canvas: Reset all drawings with one click
 *
 * Drawing Instructions:
 * - Polygon: Click to add vertices, double-click to complete
 * - Line/Constrained Line/Rectangle/Oval: Click to set start, click again to complete
 * - Curve: Click and drag to draw freehand curves
 */
export default function PolygonDraw() {
  // ========================================
  // STATE MANAGEMENT
  // ========================================

  // Polygon tool state - for drawing multi-sided closed shapes
  const [polygonPoints, setPolygonPoints] = useState<Point[]>([]); // Current polygon vertices being drawn
  const [lines, setLines] = useState<Point[][]>([]); // Temporary edges while drawing
  const [lineLengths, setLineLengths] = useState<number[]>([]); // Edge lengths storage
  const [liveLineLengths, setLiveLineLengths] = useState<number[]>([]); // Displayed edge lengths
  const [polygons, setPolygons] = useState<PolygonData[]>([]); // Completed polygons

  // Straight line tool state - for drawing single straight lines
  const [straightLines, setStraightLines] = useState<LineData[]>([]); // Completed lines
  const [lineStart, setLineStart] = useState<Point | null>(null); // Line start point

  // Freehand curve tool state - for drawing smooth curves by dragging
  const [curves, setCurves] = useState<CurveData[]>([]); // Completed curves
  const [currentCurve, setCurrentCurve] = useState<number[]>([]); // Points of curve being drawn
  const [isDrawingCurve, setIsDrawingCurve] = useState(false); // Whether user is actively drawing a curve

  // Constrained line tool state - for drawing horizontal/vertical lines only
  const [constrainedLines, setConstrainedLines] = useState<LineData[]>([]); // Completed constrained lines
  const [constrainedLineStart, setConstrainedLineStart] = useState<Point | null>(null); // Line start point

  // Rectangle tool state - for drawing rectangles
  const [rectangles, setRectangles] = useState<RectangleData[]>([]); // Completed rectangles
  const [rectangleStart, setRectangleStart] = useState<Point | null>(null); // First corner point

  // Oval/Ellipse tool state - for drawing ellipses with independent X/Y radii
  const [circles, setCircles] = useState<CircleData[]>([]); // Completed ovals (named circles for legacy reasons)
  const [circleCenter, setCircleCenter] = useState<Point | null>(null); // Center point

  // Shared UI state - used across multiple tools
  const [activeTool, setActiveTool] = useState<DrawingTool>("polygon"); // Currently selected drawing tool
  const [cursor, setCursor] = useState<Point | null>(null); // Current cursor position for previews
  const [currentLength, setCurrentLength] = useState<number | null>(null); // Length/measurement being previewed
  const [scale, setScale] = useState(1); // Zoom scale factor (1 = 100%)
  const [showVertices, setShowVertices] = useState(true); // Whether to show vertex editing handles

  // Grid spacing in pixels - determines the distance between grid lines
  const GRID_SIZE = 25;

  // ========================================
  // GEOMETRY CALCULATION HELPERS
  // ========================================

  /**
   * Calculate the area of a polygon using the Shoelace formula (also known as the surveyor's formula).
   * This formula calculates area by summing the cross products of consecutive vertex coordinates.
   *
   * @param points - Array of Point objects representing polygon vertices
   * @returns The area of the polygon in square pixels
   */
  
  const calculatePolygonArea = (points: Point[]): number => {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      // Apply shoelace formula: sum of (x[i] * y[i+1] - x[i+1] * y[i])
      sum += points[i].x * points[j].y - points[j].x * points[i].y;
    }
    return Math.abs(sum / 2);
  };

  /**
   * Calculate the total length of a freehand curve by summing distances between consecutive points.
   * The curve is represented as a flattened array of coordinates [x1, y1, x2, y2, ...].
   *
   * @param points - Flattened array of x,y coordinates for the curve
   * @returns The total length of the curve in pixels
   */
  const calculateCurveLength = (points: number[]): number => {
    let length = 0;
    // Iterate through pairs of consecutive points
    for (let i = 0; i < points.length - 2; i += 2) {
      const dx = points[i + 2] - points[i];
      const dy = points[i + 3] - points[i + 1];
      // Use Pythagorean theorem to calculate distance
      length += Math.hypot(dx, dy);
    }
    return length;
  };

  /**
   * Constrain a point to be either horizontal or vertical relative to a start point.
   * Used for drawing orthogonal (90-degree) lines. The function snaps to the axis
   * with the greater distance from the start point.
   *
   * @param start - The starting point of the line
   * @param current - The current mouse position
   * @returns A new point that is either horizontally or vertically aligned with the start point
   */
  const constrainPoint = (start: Point, current: Point): Point => {
    const dx = Math.abs(current.x - start.x);
    const dy = Math.abs(current.y - start.y);

    // Snap to horizontal or vertical based on which distance is greater
    if (dx > dy) {
      return { x: current.x, y: start.y }; // Horizontal line - lock Y coordinate
    } else {
      return { x: start.x, y: current.y }; // Vertical line - lock X coordinate
    }
  };

  /**
   * Calculate the perimeter (circumference) of an ellipse using Ramanujan's approximation.
   * This provides a highly accurate approximation without requiring elliptic integrals.
   * Formula: π(a + b)(1 + 3h / (10 + √(4 - 3h))), where h = ((a-b)/(a+b))²
   *
   * @param radiusX - The horizontal radius of the ellipse
   * @param radiusY - The vertical radius of the ellipse
   * @returns The approximate perimeter of the ellipse in pixels
   */
  const calculateEllipsePerimeter = (radiusX: number, radiusY: number): number => {
    const h = Math.pow((radiusX - radiusY), 2) / Math.pow((radiusX + radiusY), 2);
    return Math.PI * (radiusX + radiusY) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));
  };

  // ========================================
  // MOUSE EVENT HANDLERS
  // ========================================

  /**
   * Handle canvas click events for all drawing tools.
   * Behavior varies based on the currently selected tool:
   * - Polygon: Adds vertices on each click, double-click to complete
   * - Line: First click sets start, second click completes the line
   * - Constrained Line: Same as line but snaps to horizontal/vertical
   * - Rectangle: First click sets corner, second click sets opposite corner
   * - Oval/Ellipse: First click sets center, second click sets radii
   * - Curve: Not used (uses mouse down/drag/up instead)
   *
   * @param e - Konva mouse event object
   */
  const handleClick = (e: any) => {
    // Ignore clicks on shapes/UI elements (like buttons) - only process clicks on the Stage itself
    if (e.target !== e.target.getStage()) return;

    const stage = e.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    // === POLYGON TOOL ===
    if (activeTool === "polygon") {
      if (polygonPoints.length > 0) {
        const lastPoint = polygonPoints[polygonPoints.length - 1];
        const length = Math.hypot(pointer.x - lastPoint.x, pointer.y - lastPoint.y);
        setLineLengths((prev) => [...prev, length]);
        setLiveLineLengths((prev) => [...prev, length]);
        setLines((prev) => [...prev, [lastPoint, pointer]]);
      }

      // Add the clicked point as a new polygon vertex
      setPolygonPoints((prev) => [...prev, pointer]);

    // === STRAIGHT LINE TOOL ===
    } else if (activeTool === "line") {
      if (!lineStart) {
        // First click: set start point
        setLineStart(pointer);
      } else {
        // Second click: complete the line and calculate length
        const length = Math.hypot(pointer.x - lineStart.x, pointer.y - lineStart.y);
        setStraightLines((prev) => [
          ...prev,
          { start: lineStart, end: pointer, length },
        ]);
        // Reset tool state
        setLineStart(null);
        setCursor(null);
        setCurrentLength(null);
      }

    // === CONSTRAINED LINE TOOL (Horizontal/Vertical only) ===
    } else if (activeTool === "constrainedLine") {
      if (!constrainedLineStart) {
        // First click: set start point
        setConstrainedLineStart(pointer);
      } else {
        // Second click: snap end point to horizontal or vertical and complete the line
        const constrainedEnd = constrainPoint(constrainedLineStart, pointer);
        const length = Math.hypot(
          constrainedEnd.x - constrainedLineStart.x,
          constrainedEnd.y - constrainedLineStart.y
        );
        setConstrainedLines((prev) => [
          ...prev,
          { start: constrainedLineStart, end: constrainedEnd, length },
        ]);
        // Reset tool state
        setConstrainedLineStart(null);
        setCursor(null);
        setCurrentLength(null);
      }

    // === RECTANGLE TOOL ===
    } else if (activeTool === "rectangle") {
      if (!rectangleStart) {
        // First click: set start corner
        setRectangleStart(pointer);
      } else {
        // Second click: complete the rectangle and calculate dimensions
        const width = Math.abs(pointer.x - rectangleStart.x);
        const height = Math.abs(pointer.y - rectangleStart.y);
        // Normalize coordinates to get top-left corner
        const x = Math.min(pointer.x, rectangleStart.x);
        const y = Math.min(pointer.y, rectangleStart.y);
        const perimeter = 2 * (width + height);
        const area = width * height;
        setRectangles((prev) => [
          ...prev,
          { x, y, width, height, perimeter, area },
        ]);
        // Reset tool state
        setRectangleStart(null);
        setCursor(null);
        setCurrentLength(null);
      }

    // === OVAL/ELLIPSE TOOL ===
    } else if (activeTool === "circle") {
      if (!circleCenter) {
        // First click: set center point
        setCircleCenter(pointer);
      } else {
        // Second click: calculate radii and complete the ellipse
        const radiusX = Math.abs(pointer.x - circleCenter.x);
        const radiusY = Math.abs(pointer.y - circleCenter.y);
        const perimeter = calculateEllipsePerimeter(radiusX, radiusY);
        const area = Math.PI * radiusX * radiusY;
        setCircles((prev) => [
          ...prev,
          { x: circleCenter.x, y: circleCenter.y, radiusX, radiusY, perimeter, area },
        ]);
        // Reset tool state
        setCircleCenter(null);
        setCursor(null);
        setCurrentLength(null);
      }
    }
    // Note: Curve tool doesn't use click events - it uses mouse down/drag/up instead
  };

  /**
   * Handle mouse movement across the canvas.
   * Updates live preview lines/shapes and displays measurements as the cursor moves.
   * Each tool shows a different preview:
   * - Polygon: Dashed line from last vertex to cursor with length
   * - Line/Constrained Line: Preview of the complete line
   * - Rectangle: Preview of the rectangle with perimeter
   * - Oval: Preview of the ellipse with perimeter
   * - Curve: Actively adds points while mouse is down
   *
   * @param e - Konva mouse event object
   */
  const handleMouseMove = (e: any) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    if (activeTool === "polygon") {
      if (polygonPoints.length === 0) {
        setCursor(null);
        setCurrentLength(null);
        return;
      }
      setCursor(pointer);
      const lastPoint = polygonPoints[polygonPoints.length - 1];
      const length = Math.hypot(pointer.x - lastPoint.x, pointer.y - lastPoint.y);
      setCurrentLength(length);
    } else if (activeTool === "line") {
      if (!lineStart) {
        setCursor(null);
        setCurrentLength(null);
        return;
      }
      setCursor(pointer);
      const length = Math.hypot(pointer.x - lineStart.x, pointer.y - lineStart.y);
      setCurrentLength(length);
    } else if (activeTool === "constrainedLine") {
      if (!constrainedLineStart) {
        setCursor(null);
        setCurrentLength(null);
        return;
      }
      const constrainedEnd = constrainPoint(constrainedLineStart, pointer);
      setCursor(constrainedEnd);
      const length = Math.hypot(
        constrainedEnd.x - constrainedLineStart.x,
        constrainedEnd.y - constrainedLineStart.y
      );
      setCurrentLength(length);
    } else if (activeTool === "rectangle") {
      if (!rectangleStart) {
        setCursor(null);
        setCurrentLength(null);
        return;
      }
      setCursor(pointer);
      const width = Math.abs(pointer.x - rectangleStart.x);
      const height = Math.abs(pointer.y - rectangleStart.y);
      const perimeter = 2 * (width + height);
      setCurrentLength(perimeter);
    } else if (activeTool === "circle") {
      if (!circleCenter) {
        setCursor(null);
        setCurrentLength(null);
        return;
      }
      setCursor(pointer);
      const radiusX = Math.abs(pointer.x - circleCenter.x);
      const radiusY = Math.abs(pointer.y - circleCenter.y);
      const perimeter = calculateEllipsePerimeter(radiusX, radiusY);
      setCurrentLength(perimeter);
    } else if (activeTool === "curve" && isDrawingCurve) {
      // While drawing curve, add points to the current curve
      setCurrentCurve((prev) => [...prev, pointer.x, pointer.y]);
    } else {
      setCursor(null);
      setCurrentLength(null);
    }
  };

  /**
   * Handle mouse down events - used exclusively by the curve tool.
   * Initiates curve drawing by setting the start point.
   *
   * @param e - Konva mouse event object
   */
  const handleMouseDown = (e: any) => {
    if (activeTool !== "curve") return;

    const stage = e.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    // Start drawing a new curve
    setIsDrawingCurve(true);
    setCurrentCurve([pointer.x, pointer.y]);
  };

  /**
   * Handle mouse up events - used exclusively by the curve tool.
   * Completes the curve drawing and calculates its total length.
   */
  const handleMouseUp = () => {
    if (activeTool !== "curve" || !isDrawingCurve) return;

    // Only save curves that have at least 2 points
    if (currentCurve.length > 2) {
      const length = calculateCurveLength(currentCurve);
      setCurves((prev) => [...prev, { points: currentCurve, length }]);
    }

    // Reset curve drawing state
    setIsDrawingCurve(false);
    setCurrentCurve([]);
  };

  /**
   * Handle double-click events - used exclusively by the polygon tool.
   * Completes the polygon by connecting the last vertex back to the first,
   * then calculates the total area and perimeter.
   */
  const handleDoubleClick = () => {
    if (activeTool !== "polygon") return;

    if (polygonPoints.length > 2) {
      const firstPoint = polygonPoints[0];
      const lastPoint = polygonPoints[polygonPoints.length - 1];
      const finalLength = Math.hypot(firstPoint.x - lastPoint.x, firstPoint.y - lastPoint.y);

      const finalLines = [...lines, [lastPoint, firstPoint]];
      const finalLineLengths = [...liveLineLengths, finalLength];
      const area = calculatePolygonArea(polygonPoints);

      setPolygons((prev) => [
        ...prev,
        { points: polygonPoints, lineLengths: finalLineLengths, area },
      ]);
    }

    // Reset current drawing
    setPolygonPoints([]);
    setLines([]);
    setLineLengths([]);
    setLiveLineLengths([]);
    setCurrentLength(null);
    setCursor(null);
  };

  // ========================================
  // UI ACTION HANDLERS
  // ========================================

  /**
   * Clear all drawings and reset the canvas to its initial state.
   * Removes all completed shapes, in-progress drawings, and resets tool state.
   */
  const handleClear = () => {
    // Clear polygon tool state
    setPolygonPoints([]);
    setLines([]);
    setLineLengths([]);
    setLiveLineLengths([]);
    setPolygons([]);

    // Clear line tool state
    setStraightLines([]);
    setLineStart(null);

    // Clear curve tool state
    setCurves([]);
    setCurrentCurve([]);
    setIsDrawingCurve(false);

    // Clear constrained line tool state
    setConstrainedLines([]);
    setConstrainedLineStart(null);

    // Clear rectangle tool state
    setRectangles([]);
    setRectangleStart(null);

    // Clear oval/ellipse tool state
    setCircles([]);
    setCircleCenter(null);

    // Clear shared preview state
    setCursor(null);
    setCurrentLength(null);
  };

  /**
   * Zoom in on the canvas by increasing the scale factor.
   * Maximum zoom level is 3x (300%).
   */
  const handleZoomIn = () => {
    setScale((prev) => Math.min(prev + 0.1, 3)); // Max 3x zoom
  };

  /**
   * Zoom out on the canvas by decreasing the scale factor.
   * Minimum zoom level is 0.5x (50%).
   */
  const handleZoomOut = () => {
    setScale((prev) => Math.max(prev - 0.1, 0.5)); // Min 0.5x zoom
  };

  // ========================================
  // GRID GENERATION
  // ========================================

  // Canvas dimensions in pixels (fixed size regardless of zoom)
  const CANVAS_WIDTH = 758;
  const CANVAS_HEIGHT = 380;

  /**
   * Calculate grid dimensions that account for zoom level.
   * When zoomed out, the grid expands to fill the visible area.
   * When zoomed in, the grid maintains its spacing but fewer lines are visible.
   */
  const gridWidth = CANVAS_WIDTH / scale;
  const gridHeight = CANVAS_HEIGHT / scale;

  const gridLines: Point[][] = [];

  // Generate vertical grid lines from left to right
  for (let x = 0; x <= gridWidth; x += GRID_SIZE) {
    gridLines.push([{ x, y: 0 }, { x, y: gridHeight }]);
  }

  // Generate horizontal grid lines from top to bottom
  for (let y = 0; y <= gridHeight; y += GRID_SIZE) {
    gridLines.push([{ x: 0, y }, { x: gridWidth, y }]);
  }

  const toolbarStyle: React.CSSProperties = {
    marginBottom: 10,
    display: "flex",
    gap: 10,
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
    overflowX: "auto",
    maxWidth: CANVAS_WIDTH,
    whiteSpace: "nowrap",
  };

  const toolButtonStyle = (tool: DrawingTool): React.CSSProperties => ({
    padding: "8px 16px",
    border: activeTool === tool ? "2px solid #007bff" : "1px solid #ccc",
    backgroundColor: activeTool === tool ? "#007bff" : "#fff",
    color: activeTool === tool ? "#fff" : "#333",
    borderRadius: 4,
    cursor: "pointer",
    fontWeight: activeTool === tool ? "bold" : "normal",
  });

  const clearButtonStyle: React.CSSProperties = {
    padding: "8px 16px",
    border: "1px solid #dc3545",
    backgroundColor: "#dc3545",
    color: "#fff",
    borderRadius: 4,
    cursor: "pointer",
    marginLeft: "auto",
  };

  const zoomButtonStyle: React.CSSProperties = {
    position: "absolute",
    top: 10,
    backgroundColor: "#fff",
    border: "1px solid #ccc",
    borderRadius: 4,
    width: 30,
    height: 30,
    cursor: "pointer",
    fontSize: 18,
    fontWeight: "bold",
    color: "#333", // Dark gray text color for visibility
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10, // Ensure buttons are above canvas
  };

  return (
    <div>
      <div style={toolbarStyle}>
        <button
          onClick={() => setActiveTool("polygon")}
          style={toolButtonStyle("polygon")}
        >
          Polygon Tool
        </button>
        <button
          onClick={() => setActiveTool("line")}
          style={toolButtonStyle("line")}
        >
          Line Tool
        </button>
        <button
          onClick={() => setActiveTool("constrainedLine")}
          style={toolButtonStyle("constrainedLine")}
        >
          Constrained Line
        </button>
        <button
          onClick={() => setActiveTool("curve")}
          style={toolButtonStyle("curve")}
        >
          Curve Tool
        </button>
        <button
          onClick={() => setActiveTool("rectangle")}
          style={toolButtonStyle("rectangle")}
        >
          Rectangle
        </button>
        <button
          onClick={() => setActiveTool("circle")}
          style={toolButtonStyle("circle")}
        >
          Oval/Ellipse
        </button>
        <button onClick={handleClear} style={clearButtonStyle}>
          Clear Canvas
        </button>
      </div>
      <div style={{ position: "relative" }}>
        <button
          onClick={handleZoomIn}
          style={{ ...zoomButtonStyle, right: 50 }}
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={handleZoomOut}
          style={{ ...zoomButtonStyle, right: 10 }}
          title="Zoom Out"
        >
          −
        </button>
        <Stage
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          scaleX={scale}
          scaleY={scale}
          onClick={handleClick}
          onDblClick={handleDoubleClick}
          onMouseMove={handleMouseMove}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          style={{ border: "1px solid black", cursor: "crosshair" }}
        >
        <Layer>
          {/* Grid */}
          {gridLines.map((pts, i) => (
            <Line
              key={`grid-${i}`}
              points={pts.flatMap((p) => [p.x, p.y])}
              stroke="#ddd"
              strokeWidth={1}
            />
          ))}
          {/* Grid scale numbers (top & left edges) */}
          {[...Array(Math.floor(gridWidth / GRID_SIZE) + 1)].map((_, i) => (
            <Text
              key={`x-scale-${i}`}
              x={i * GRID_SIZE}
              y={0}
              text={`${i * GRID_SIZE}`}
              fontSize={10}
              fill="#666"
            />
          ))}
          {[...Array(Math.floor(gridHeight / GRID_SIZE) + 1)].map((_, i) => (
            <Text
              key={`y-scale-${i}`}
              x={0}
              y={i * GRID_SIZE}
              text={`${i * GRID_SIZE}`}
              fontSize={10}
              fill="#666"
            />
          ))}

          {/* Finished polygons */}
          {polygons.map((poly, i) => (
            <React.Fragment key={`poly-${i}`}>
              <Line
                points={poly.points.flatMap((p) => [p.x, p.y])}
                closed
                fill="rgba(255,0,0,0.3)"
                stroke="black"
                strokeWidth={2}
              />
              <Text
                x={Math.min(...poly.points.map((p) => p.x))}
                y={Math.min(...poly.points.map((p) => p.y)) - 20}
                text={`${Math.round(poly.area)}`}
                fontSize={14}
                fill="blue"
              />
              {poly.lineLengths.map((len, idx) => {
                const pts = poly.points;
                const start = pts[idx];
                const end = pts[(idx + 1) % pts.length];
                return (
                  <Text
                    key={`len-${i}-${idx}`}
                    x={(start.x + end.x) / 2}
                    y={(start.y + end.y) / 2 - 15}
                    text={len.toFixed(1)}
                    fontSize={12}
                    fill="green"
                  />
                );
              })}
              {/* Draggable vertex squares for polygons */}
              {showVertices && poly.points.map((pt, idx) => (
                <Rect
                  key={`poly-vertex-${i}-${idx}`}
                  x={pt.x - 4}
                  y={pt.y - 4}
                  width={8}
                  height={8}
                  fill="red"
                  stroke="white"
                  strokeWidth={1}
                  draggable
                  onDragMove={(e) => {
                    const newPoints = [...poly.points];
                    newPoints[idx] = { x: e.target.x() + 4, y: e.target.y() + 4 };
                    const newArea = calculatePolygonArea(newPoints);
                    const newLineLengths = newPoints.map((p, i) => {
                      const next = newPoints[(i + 1) % newPoints.length];
                      return Math.hypot(next.x - p.x, next.y - p.y);
                    });
                    const newPolygons = [...polygons];
                    newPolygons[i] = { points: newPoints, lineLengths: newLineLengths, area: newArea };
                    setPolygons(newPolygons);
                  }}
                />
              ))}
              {/* Add vertex buttons on edges */}
              {showVertices && poly.points.map((pt, idx) => {
                const nextPt = poly.points[(idx + 1) % poly.points.length];
                const midX = (pt.x + nextPt.x) / 2;
                const midY = (pt.y + nextPt.y) / 2;
                return (
                  <Circle
                    key={`poly-add-vertex-${i}-${idx}`}
                    x={midX}
                    y={midY}
                    radius={6}
                    fill="white"
                    stroke="green"
                    strokeWidth={2}
                    onClick={(e) => {
                      e.cancelBubble = true;
                      const newPoints = [...poly.points];
                      newPoints.splice(idx + 1, 0, { x: midX, y: midY });
                      const newArea = calculatePolygonArea(newPoints);
                      const newLineLengths = newPoints.map((p, i) => {
                        const next = newPoints[(i + 1) % newPoints.length];
                        return Math.hypot(next.x - p.x, next.y - p.y);
                      });
                      const newPolygons = [...polygons];
                      newPolygons[i] = { points: newPoints, lineLengths: newLineLengths, area: newArea };
                      setPolygons(newPolygons);
                    }}
                  >
                  </Circle>
                );
              })}
              {/* Plus symbol on add vertex buttons */}
              {showVertices && poly.points.map((pt, idx) => {
                const nextPt = poly.points[(idx + 1) % poly.points.length];
                const midX = (pt.x + nextPt.x) / 2;
                const midY = (pt.y + nextPt.y) / 2;
                return (
                  <Text
                    key={`poly-plus-${i}-${idx}`}
                    x={midX - 4}
                    y={midY - 6}
                    text="+"
                    fontSize={12}
                    fill="green"
                    fontStyle="bold"
                    listening={false}
                  />
                );
              })}
            </React.Fragment>
          ))}

          {/* Temporary lines while drawing */}
          {lines.map((pts, i) => (
            <React.Fragment key={`line-${i}`}>
              <Line
                points={pts.flatMap((p) => [p.x, p.y])}
                stroke="black"
                strokeWidth={2}
              />
              <Text
                x={(pts[0].x + pts[1].x) / 2}
                y={(pts[0].y + pts[1].y) / 2 - 15}
                text={liveLineLengths[i].toFixed(1)}
                fontSize={12}
                fill="green"
              />
            </React.Fragment>
          ))}

          {/* Live preview line for polygon tool */}
          {activeTool === "polygon" && cursor && polygonPoints.length > 0 && currentLength !== null && (
            <React.Fragment>
              <Line
                points={[
                  polygonPoints[polygonPoints.length - 1].x,
                  polygonPoints[polygonPoints.length - 1].y,
                  cursor.x,
                  cursor.y,
                ]}
                stroke="black"
                strokeWidth={2}
                dash={[4, 4]}
              />
              <Text
                x={(polygonPoints[polygonPoints.length - 1].x + cursor.x) / 2}
                y={(polygonPoints[polygonPoints.length - 1].y + cursor.y) / 2 - 15}
                text={currentLength.toFixed(1)}
                fontSize={12}
                fill="green"
              />
            </React.Fragment>
          )}

          {/* Completed straight lines */}
          {straightLines.map((line, i) => (
            <React.Fragment key={`straight-line-${i}`}>
              <Line
                points={[line.start.x, line.start.y, line.end.x, line.end.y]}
                stroke="blue"
                strokeWidth={2}
              />
              <Text
                x={(line.start.x + line.end.x) / 2}
                y={(line.start.y + line.end.y) / 2 - 15}
                text={line.length.toFixed(1)}
                fontSize={12}
                fill="blue"
              />
            </React.Fragment>
          ))}

          {/* Completed constrained lines */}
          {constrainedLines.map((line, i) => (
            <React.Fragment key={`constrained-line-${i}`}>
              <Line
                points={[line.start.x, line.start.y, line.end.x, line.end.y]}
                stroke="orange"
                strokeWidth={2}
              />
              <Text
                x={(line.start.x + line.end.x) / 2}
                y={(line.start.y + line.end.y) / 2 - 15}
                text={line.length.toFixed(1)}
                fontSize={12}
                fill="orange"
              />
            </React.Fragment>
          ))}

          {/* Live preview line for line tool */}
          {activeTool === "line" && lineStart && cursor && currentLength !== null && (
            <React.Fragment>
              <Line
                points={[lineStart.x, lineStart.y, cursor.x, cursor.y]}
                stroke="blue"
                strokeWidth={2}
                dash={[4, 4]}
              />
              <Text
                x={(lineStart.x + cursor.x) / 2}
                y={(lineStart.y + cursor.y) / 2 - 15}
                text={currentLength.toFixed(1)}
                fontSize={12}
                fill="blue"
              />
            </React.Fragment>
          )}

          {/* Live preview for constrained line tool */}
          {activeTool === "constrainedLine" && constrainedLineStart && cursor && currentLength !== null && (
            <React.Fragment>
              <Line
                points={[constrainedLineStart.x, constrainedLineStart.y, cursor.x, cursor.y]}
                stroke="orange"
                strokeWidth={2}
                dash={[4, 4]}
              />
              <Text
                x={(constrainedLineStart.x + cursor.x) / 2}
                y={(constrainedLineStart.y + cursor.y) / 2 - 15}
                text={currentLength.toFixed(1)}
                fontSize={12}
                fill="orange"
              />
            </React.Fragment>
          )}

          {/* Completed curved lines */}
          {curves.map((curve, i) => (
            <React.Fragment key={`curve-${i}`}>
              <Line
                points={curve.points}
                stroke="purple"
                strokeWidth={2}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
              />
              {curve.points.length >= 2 && (
                <Text
                  x={curve.points[0]}
                  y={curve.points[1] - 15}
                  text={curve.length.toFixed(1)}
                  fontSize={12}
                  fill="purple"
                />
              )}
            </React.Fragment>
          ))}

          {/* Current curve being drawn */}
          {activeTool === "curve" && isDrawingCurve && currentCurve.length > 2 && (
            <Line
              points={currentCurve}
              stroke="purple"
              strokeWidth={2}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              opacity={0.7}
            />
          )}

          {/* Completed rectangles */}
          {rectangles.map((rect, i) => (
            <React.Fragment key={`rectangle-${i}`}>
              <Rect
                x={rect.x}
                y={rect.y}
                width={rect.width}
                height={rect.height}
                stroke="teal"
                strokeWidth={2}
                fill="rgba(0,128,128,0.2)"
              />
              <Text
                x={rect.x + rect.width / 2 - 30}
                y={rect.y - 20}
                text={`P: ${rect.perimeter.toFixed(1)}`}
                fontSize={12}
                fill="teal"
              />
              <Text
                x={rect.x + rect.width / 2 - 30}
                y={rect.y - 5}
                text={`A: ${rect.area.toFixed(1)}`}
                fontSize={12}
                fill="teal"
              />
            </React.Fragment>
          ))}

          {/* Live preview rectangle */}
          {activeTool === "rectangle" && rectangleStart && cursor && (
            <React.Fragment>
              <Rect
                x={Math.min(rectangleStart.x, cursor.x)}
                y={Math.min(rectangleStart.y, cursor.y)}
                width={Math.abs(cursor.x - rectangleStart.x)}
                height={Math.abs(cursor.y - rectangleStart.y)}
                stroke="teal"
                strokeWidth={2}
                dash={[4, 4]}
                fill="rgba(0,128,128,0.1)"
              />
              {currentLength !== null && (
                <Text
                  x={Math.min(rectangleStart.x, cursor.x)}
                  y={Math.min(rectangleStart.y, cursor.y) - 15}
                  text={`Perimeter: ${currentLength.toFixed(1)}`}
                  fontSize={12}
                  fill="teal"
                />
              )}
            </React.Fragment>
          )}

          {/* Completed ovals/ellipses */}
          {circles.map((circle, i) => (
            <React.Fragment key={`circle-${i}`}>
              <Ellipse
                x={circle.x}
                y={circle.y}
                radiusX={circle.radiusX}
                radiusY={circle.radiusY}
                stroke="magenta"
                strokeWidth={2}
                fill="rgba(255,0,255,0.2)"
              />
              <Text
                x={circle.x - 40}
                y={circle.y - Math.max(circle.radiusX, circle.radiusY) - 35}
                text={`P: ${circle.perimeter.toFixed(1)}`}
                fontSize={12}
                fill="magenta"
              />
              <Text
                x={circle.x - 40}
                y={circle.y - Math.max(circle.radiusX, circle.radiusY) - 20}
                text={`A: ${circle.area.toFixed(1)}`}
                fontSize={12}
                fill="magenta"
              />
            </React.Fragment>
          ))}

          {/* Live preview oval/ellipse */}
          {activeTool === "circle" && circleCenter && cursor && currentLength !== null && (
            <React.Fragment>
              <Ellipse
                x={circleCenter.x}
                y={circleCenter.y}
                radiusX={Math.abs(cursor.x - circleCenter.x)}
                radiusY={Math.abs(cursor.y - circleCenter.y)}
                stroke="magenta"
                strokeWidth={2}
                dash={[4, 4]}
                fill="rgba(255,0,255,0.1)"
              />
              <Text
                x={circleCenter.x - 40}
                y={circleCenter.y - Math.max(Math.abs(cursor.x - circleCenter.x), Math.abs(cursor.y - circleCenter.y)) - 15}
                text={`P: ${currentLength.toFixed(1)}`}
                fontSize={12}
                fill="magenta"
              />
            </React.Fragment>
          )}
        </Layer>
      </Stage>
      </div>
    </div>
  );
}
