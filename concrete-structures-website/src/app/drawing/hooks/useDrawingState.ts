/**
 * @file This file contains the useDrawingState custom hook, which manages all the state and logic for the drawing canvas.
 */
import { useState, useMemo, useEffect, useCallback } from "react";
import { KonvaEventObject } from "konva/lib/Node";
import {
  Point,
  DrawingTool,
  PolygonData,
  LineData,
  CurveData,
  RectangleData,
  CircleData,
  DrawnShape,
} from "../types";
import {
  calculatePolygonArea,
  constrainPoint,
  calculateEllipsePerimeter,
  calculateLineLength,
} from "../utils/geometry";
import { Originator } from "../memento/originator";
import { Memento, Shape } from "../memento/memento";

const GRID_SIZE = 25;
const CANVAS_WIDTH = 758;
const CANVAS_HEIGHT = 380;

// Expose all state and handlers needed by the main component and sub-components
export type DrawingState = ReturnType<typeof useDrawingState>;

// ========================================
// STATE MANAGEMENT
// ========================================

/**
 * A custom hook that manages the entire state and logic for the drawing canvas.
 * It handles user interactions, shape creation, and UI state.
 *
 * @param onShapeCreated - A callback function that is called when a shape is created.
 * @returns An object containing the drawing state and handlers.
 */
export const useDrawingState = (
  onShapeCreated?: (data: { totalArea: number; totalPerimeter: number; shapes: DrawnShape[] }) => void,
  onClose?: () => void,
) => {
  // --- Memento State ---
  const originator = useMemo(() => new Originator([]), []);
  const [history, setHistory] = useState<Memento[]>([]);

  // --- Shape State ---
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [drawnShapes, setDrawnShapes] = useState<DrawnShape[]>([]);

  // Derived shapes for rendering
  const polygons = useMemo(() => shapes.filter((s): s is PolygonData => "points" in s && !("start" in s) && Array.isArray(s.points)), [shapes]);
  const straightLines = useMemo(() => shapes.filter((s): s is LineData => "start" in s && s.id.startsWith("line-")), [shapes]);
  const constrainedLines = useMemo(() => shapes.filter((s): s is LineData => "start" in s && s.id.startsWith("cline-")), [shapes]);
  const curves = useMemo(() => shapes.filter((s): s is CurveData => "points" in s && typeof s.points[0] === 'number'), [shapes]);
  const rectangles = useMemo(() => shapes.filter((s): s is RectangleData => "width" in s), [shapes]);
  const circles = useMemo(() => shapes.filter((s): s is CircleData => "radiusX" in s), [shapes]);

  // --- Current Drawing State (In-Progress) ---
  const [activeTool, setActiveTool] = useState<DrawingTool>("polygon");
  const [polygonPoints, setPolygonPoints] = useState<Point[]>([]);
  const [lines, setLines] = useState<Point[][]>([]); // Polygon segment lines
  const [liveLineLengths, setLiveLineLengths] = useState<number[]>([]);
  const [lineStart, setLineStart] = useState<Point | null>(null); // For straight/constrained line
  const [constrainedLineStart, setConstrainedLineStart] = useState<Point | null>(null);
  const [rectangleStart, setRectangleStart] = useState<Point | null>(null);
  const [circleCenter, setCircleCenter] = useState<Point | null>(null);
  const [currentCurve, setCurrentCurve] = useState<number[]>([]);
  const [isDrawingCurve, setIsDrawingCurve] = useState(false);

  // --- UI/Preview State ---
  const [cursor, setCursor] = useState<Point | null>(null);
  const [currentLength, setCurrentLength] = useState<number | null>(null); // Live measurement
  const [scale, setScale] = useState(1);
  const [showVertices, setShowVertices] = useState(true);
  const [unit, setUnit] = useState('mm');
  const [isDrawingDisabled, setIsDrawingDisabled] = useState(false);

  const conversionFactor = useMemo(() => {
    switch (unit) {
      case 'cm': return 10;
      case 'm': return 1000;
      default: return 1;
    }
  }, [unit]);

  // --- Memento Functions ---
  const saveState = useCallback((newState: Shape[]) => {
    originator.setState(newState);
    const newMemento = originator.save();
    setHistory(prev => [...prev, newMemento]);
  }, [originator]);

  const undo = useCallback(() => {
    // If a polygon is currently being drawn, perform a per-line undo
    if (polygonPoints.length > 0) {
      // Remove the last point and its corresponding live preview
      setPolygonPoints((prev) => {
        const next = prev.slice(0, -1);
        return next;
      });

      setLines((prev) => {
        if (prev.length === 0) return prev;
        const next = prev.slice(0, -1);
        return next;
      });

      setLiveLineLengths((prev) => {
        if (prev.length === 0) return prev;
        const next = prev.slice(0, -1);
        return next;
      });

      // Update cursor/length to reflect last segment (or clear if none left)
      if (polygonPoints.length <= 1) {
        setCursor(null);
        setCurrentLength(null);
      } else {
        const last = polygonPoints[polygonPoints.length - 2];
        setCursor(last);
        setCurrentLength(null);
      }

      return;
    }

    // Otherwise fall back to memento-based undo for completed shapes
    if (history.length < 2) {
      // Cannot undo if there's no previous state
      return;
    }

    // Create a new history array without the last state
    const newHistory = history.slice(0, -1);
    
    // Get the new last state from the updated history
    const lastMemento = newHistory[newHistory.length - 1];
    
    // Restore the originator to that state
    originator.restore(lastMemento);
    const restoredShapes = originator.getState();

    // Update the component's state
    setShapes(restoredShapes);
    // Rebuild drawnShapes to keep UI in sync (this controls isDrawingDisabled)
    const rebuiltDrawnShapes: DrawnShape[] = [];
    for (const s of restoredShapes) {
      if ((s as PolygonData).points) {
        const p = s as PolygonData;
        const perimeter = p.lineLengths ? p.lineLengths.reduce((a, b) => a + b, 0) : 0;
        rebuiltDrawnShapes.push({ id: p.id, area: p.area * conversionFactor * conversionFactor, perimeter });
      } else if ((s as RectangleData).width) {
        const r = s as RectangleData;
        rebuiltDrawnShapes.push({ id: r.id, area: r.area * conversionFactor * conversionFactor, perimeter: r.perimeter * conversionFactor });
      } else if ((s as CircleData).radiusX) {
        const c = s as CircleData;
        rebuiltDrawnShapes.push({ id: c.id, area: c.area * conversionFactor * conversionFactor, perimeter: c.perimeter * conversionFactor });
      }
    }

    setDrawnShapes(rebuiltDrawnShapes);
    setHistory(newHistory);
    // Mirror clear behavior: if there are drawn shapes, disable drawing
    const isDisabled = rebuiltDrawnShapes.length > 0;
    setIsDrawingDisabled(isDisabled);
    if (isDisabled) setActiveTool('none');
  }, [history, originator, polygonPoints, conversionFactor]);

  useEffect(() => {
    // Save initial empty state
    originator.setState([]);
    setHistory([originator.save()]);
  }, [originator]); // originator is stable via useMemo

  useEffect(() => {
    const isDisabled = drawnShapes.length > 0;
    setIsDrawingDisabled(isDisabled);
    if (isDisabled) {
      setActiveTool('none');
    }
  }, [drawnShapes]);

  useEffect(() => {
    setDrawnShapes(prevDrawnShapes => {
      return prevDrawnShapes.map(shape => {
        const polygon = polygons.find(p => p.id === shape.id);
        if (polygon) {
          return {
            ...shape,
            area: polygon.area * conversionFactor * conversionFactor,
            perimeter: polygon.lineLengths.reduce((a, b) => a + b, 0) * conversionFactor,
          };
        }

        const rectangle = rectangles.find(r => r.id === shape.id);
        if (rectangle) {
          return {
            ...shape,
            area: rectangle.area * conversionFactor * conversionFactor,
            perimeter: rectangle.perimeter * conversionFactor,
          };
        }

        const circle = circles.find(c => c.id === shape.id);
        if (circle) {
          return {
            ...shape,
            area: circle.area * conversionFactor * conversionFactor,
            perimeter: circle.perimeter * conversionFactor,
          };
        }

        return shape;
      });
    });
  }, [unit, conversionFactor, polygons, rectangles, circles]);

  useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      // Cancel any in-progress drawing
      setPolygonPoints([]);
      setLines([]);
      setLiveLineLengths([]);
      setLineStart(null);
      setConstrainedLineStart(null);
      setRectangleStart(null);
      setCircleCenter(null);
      setCurrentCurve([]);
      setIsDrawingCurve(false);
      setCursor(null);
      setCurrentLength(null);

      // Optionally clear tool selection
      setActiveTool(null as unknown as DrawingTool); // if DrawingTool doesn't include null, cast it like this
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, []);


  // ========================================
  // MOUSE EVENT HANDLERS
  // ========================================

  const getPointerPosition = (e: KonvaEventObject<MouseEvent>) => {
  const stage = e.target.getStage();
  if (!stage) return null;

  const pointer = stage.getPointerPosition();
  if (!pointer) return null;

  const scale = stage.scaleX(); // same as scaleY() if uniform scaling
  const stageX = stage.x();
  const stageY = stage.y();

  // Convert from scaled coordinates → original coordinates
  return {
    x: (pointer.x - stageX) / scale,
    y: (pointer.y - stageY) / scale,
  };
};


  const handleClick = (e: KonvaEventObject<MouseEvent>) => {
    if (e.target !== e.target.getStage()) return;
    const pointer = getPointerPosition(e);
    if (!pointer) return;

    if (activeTool === "polygon") {
      if (polygonPoints.length > 0) {
        const lastPoint = polygonPoints[polygonPoints.length - 1];
        const length = calculateLineLength(lastPoint, pointer);
        setLiveLineLengths((prev) => [...prev, length]);
        setLines((prev) => [...prev, [lastPoint, pointer]]);
      }
      setPolygonPoints((prev) => [...prev, pointer]);
    } else if (activeTool === "line") {
      if (!lineStart) {
        setLineStart(pointer);
      } else {
        const length = calculateLineLength(lineStart, pointer);
        const id = `line-${Math.random().toString(36).substr(2, 9)}`;
        const newShapes = [...shapes, { id, start: lineStart, end: pointer, length }];
        setShapes(newShapes);
        setLineStart(null);
        setCursor(null);
        setCurrentLength(null);
        saveState(newShapes);
      }
    } else if (activeTool === "constrainedLine") {
      if (!constrainedLineStart) {
        setConstrainedLineStart(pointer);
      } else {
        const constrainedEnd = constrainPoint(constrainedLineStart, pointer);
        const length = calculateLineLength(constrainedLineStart, constrainedEnd);
        const id = `cline-${Math.random().toString(36).substr(2, 9)}`;
        const newShapes = [...shapes, { id, start: constrainedLineStart, end: constrainedEnd, length }];
        setShapes(newShapes);
        setConstrainedLineStart(null);
        setCursor(null);
        setCurrentLength(null);
        saveState(newShapes);
      }
    } else if (activeTool === "rectangle") {
      if (!rectangleStart) {
        setRectangleStart(pointer);
      } else {
        const id = Math.random().toString(36).substr(2, 9);
        const width = Math.abs(pointer.x - rectangleStart.x);
        const height = Math.abs(pointer.y - rectangleStart.y);
        const x = Math.min(pointer.x, rectangleStart.x);
        const y = Math.min(pointer.y, rectangleStart.y);
        const perimeterInPixels = 2 * (width + height);
        const areaInPixels = width * height;
        const newRectangle: RectangleData = { id, x, y, width, height, perimeter: perimeterInPixels, area: areaInPixels };
        const newShapes = [...shapes, newRectangle];
        setShapes(newShapes);
        setDrawnShapes((prev) => [...prev, { id, area: areaInPixels * conversionFactor * conversionFactor, perimeter: perimeterInPixels * conversionFactor }]);
        setRectangleStart(null);
        setCursor(null);
        setCurrentLength(null);
        saveState(newShapes);
      }
    } else if (activeTool === "circle") {
      if (!circleCenter) {
        setCircleCenter(pointer);
      } else {
        const id = Math.random().toString(36).substr(2, 9);
        const radiusX = Math.abs(pointer.x - circleCenter.x);
        const radiusY = Math.abs(pointer.y - circleCenter.y);
        const perimeterInPixels = calculateEllipsePerimeter(radiusX, radiusY);
        const areaInPixels = Math.PI * radiusX * radiusY;
        const newCircle: CircleData = { id, x: circleCenter.x, y: circleCenter.y, radiusX, radiusY, perimeter: perimeterInPixels, area: areaInPixels };
        const newShapes = [...shapes, newCircle];
        setShapes(newShapes);
        setDrawnShapes((prev) => [...prev, { id, area: areaInPixels * conversionFactor * conversionFactor, perimeter: perimeterInPixels * conversionFactor }]);
        setCircleCenter(null);
        setCursor(null);
        setCurrentLength(null);
        saveState(newShapes);
      }
    }
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent>) => {
    const pointer = getPointerPosition(e);
    if (!pointer) return;

    if (activeTool === "polygon" && polygonPoints.length > 0) {
      setCursor(pointer);
      const lastPoint = polygonPoints[polygonPoints.length - 1];
      setCurrentLength(calculateLineLength(lastPoint, pointer));
    } else if (activeTool === "line" && lineStart) {
      setCursor(pointer);
      setCurrentLength(calculateLineLength(lineStart, pointer));
    } else if (activeTool === "constrainedLine" && constrainedLineStart) {
      const constrainedEnd = constrainPoint(constrainedLineStart, pointer);
      setCursor(constrainedEnd);
      setCurrentLength(calculateLineLength(constrainedLineStart, constrainedEnd));
    } else if (activeTool === "rectangle" && rectangleStart) {
      setCursor(pointer);
      const width = Math.abs(pointer.x - rectangleStart.x);
      const height = Math.abs(pointer.y - rectangleStart.y);
      setCurrentLength(2 * (width + height));
    } else if (activeTool === "circle" && circleCenter) {
      setCursor(pointer);
      const radiusX = Math.abs(pointer.x - circleCenter.x);
      const radiusY = Math.abs(pointer.y - circleCenter.y);
      setCurrentLength(calculateEllipsePerimeter(radiusX, radiusY));
    } else if (activeTool === "curve" && isDrawingCurve) {
      setCurrentCurve((prev) => [...prev, pointer.x, pointer.y]);
    } else {
      setCursor(null);
      setCurrentLength(null);
    }
  };

  const handleMouseDown = (e: KonvaEventObject<MouseEvent>) => {
    if (activeTool !== "curve") return;
    const pointer = getPointerPosition(e);
    if (!pointer) return;

    setIsDrawingCurve(true);
    setCurrentCurve([pointer.x, pointer.y]);
  };

  const handleMouseUp = () => {

      if (activeTool !== "curve" || !isDrawingCurve) return;

      if (currentCurve.length > 2) {
        // Always close the curve into a polygon: convert flattened points -> Point[] and simplify them
      const rawPts: Point[] = [];
      for (let i = 0; i < currentCurve.length; i += 2) {
        rawPts.push({ x: currentCurve[i], y: currentCurve[i + 1] });
      }

  // Simplify by downsampling to preserve a reasonable number of vertices
  const MAX_VERTICES = 20; // increased to keep more vertex detail
      const step = Math.max(1, Math.floor(rawPts.length / MAX_VERTICES));
      const pts: Point[] = rawPts.filter((_, idx) => idx % step === 0);

      // Ensure we have at least 3 points
      while (pts.length < 3 && rawPts.length > 0) {
        pts.push(rawPts[rawPts.length - 1]);
      }

      // Compute area and perimeter
      const newArea = calculatePolygonArea(pts);
      const newLineLengths = pts.map((p, i) => {
        const next = pts[(i + 1) % pts.length];
        return calculateLineLength(p, next);
      });
  const newPerimeter = newLineLengths.reduce((a, b) => a + b, 0);

      const id = Math.random().toString(36).substr(2, 9);
      const newPolygon: PolygonData = { id, points: pts, lineLengths: newLineLengths, area: newArea, editable: false };
      const newShapes = [...shapes, newPolygon];
      setShapes(newShapes);
      setDrawnShapes((prev) => [...prev, { id, area: newArea * conversionFactor * conversionFactor, perimeter: newPerimeter * conversionFactor }]);
      saveState(newShapes);
    }

    setIsDrawingCurve(false);
    setCurrentCurve([]);
  };

  const handleDoubleClick = () => {
    if (activeTool !== "polygon" || polygonPoints.length < 3) return;

    // Require the double-click to be near the last vertex to avoid accidental closes.
    // If cursor is available and distance to last vertex is > threshold, ignore.
    const THRESHOLD_PX = 20; // pixels
    if (cursor) {
      const lastPoint = polygonPoints[polygonPoints.length - 1];
      const dx = cursor.x - lastPoint.x;
      const dy = cursor.y - lastPoint.y;
      const dist2 = dx * dx + dy * dy;
      if (dist2 > THRESHOLD_PX * THRESHOLD_PX) {
        return; // too far — likely accidental double-click elsewhere
      }
    }

    const id = Math.random().toString(36).substr(2, 9);
    const firstPoint = polygonPoints[0];
    const lastPoint = polygonPoints[polygonPoints.length - 1];
    const finalLength = calculateLineLength(firstPoint, lastPoint);

    const finalLineLengths = [...liveLineLengths, finalLength];
    const areaInPixels = calculatePolygonArea(polygonPoints);
    const perimeterInPixels = finalLineLengths.reduce((a, b) => a + b, 0);

    const newPolygon: PolygonData = { id, points: polygonPoints, lineLengths: finalLineLengths, area: areaInPixels };
    const newShapes = [...shapes, newPolygon];
    setShapes(newShapes);

    setDrawnShapes((prev) => [...prev, { id, area: areaInPixels * conversionFactor * conversionFactor, perimeter: perimeterInPixels * conversionFactor }]);

  // Reset the current drawing
    setPolygonPoints([]);
    setLines([]);
    setLiveLineLengths([]);
    setCurrentLength(null);
    setCursor(null);
    saveState(newShapes);
  };

  // ========================================
  // UI ACTION HANDLERS
  // ========================================

  const handleClear = () => {
    setDrawnShapes([]);
    setPolygonPoints([]);
    setLines([]);
    setLiveLineLengths([]);
    setShapes([]);
    setLineStart(null);
    setCurrentCurve([]);
    setIsDrawingCurve(false);
    setConstrainedLineStart(null);
    setRectangleStart(null);
    setCircleCenter(null);
    setCursor(null);
    setCurrentLength(null);
    
    // Reset history to a single, initial empty state
    originator.setState([]);
    setHistory([originator.save()]);
    setActiveTool('polygon');
  };

  const handleDone = () => {
    if (drawnShapes.length > 0) {
      const totalArea = drawnShapes.reduce((acc, shape) => acc + shape.area, 0);
      const totalPerimeter = drawnShapes.reduce((acc, shape) => acc + shape.perimeter, 0);
      onShapeCreated?.({ totalArea, totalPerimeter, shapes: drawnShapes });
    }
    onClose?.();
  };

  const handleZoomIn = () => setScale((prev) => Math.min(prev + 0.1, 3));
  const handleZoomOut = () => setScale((prev) => Math.max(prev - 0.1, 0.5));
  
  // Logic for LIVE updating polygon vertices on drag
  const handleVertexDragMove = (
    polyIndex: number,
    vertexIndex: number,
    newPos: Point
  ) => {
    const poly = polygons[polyIndex];
    const newPoints = [...poly.points];
    newPoints[vertexIndex] = newPos;
    
    const newArea = calculatePolygonArea(newPoints);
  const newLineLengths = newPoints.map((p, i) => {
      const next = newPoints[(i + 1) % newPoints.length];
      return calculateLineLength(p, next);
    });
  const newPolygonData = { ...poly, points: newPoints, lineLengths: newLineLengths, area: newArea };
  const newShapes = shapes.map(s => s.id === poly.id ? newPolygonData : s);
  setShapes(newShapes);

  const newPerimeter = newLineLengths.reduce((a, b) => a + b, 0);
  setDrawnShapes((prev) => prev.map((shape) => shape.id === poly.id ? { ...shape, area: newArea * conversionFactor * conversionFactor, perimeter: newPerimeter * conversionFactor } : shape));
  };

  // Logic for FINALIZING vertex drag and saving state
  const handleVertexDragEnd = (
    polyIndex: number,
    vertexIndex: number,
    newPos: Point
  ) => {
    const poly = polygons[polyIndex];
    const newPoints = [...poly.points];
    newPoints[vertexIndex] = newPos;

    const newArea = calculatePolygonArea(newPoints);
  const newLineLengths = newPoints.map((p, i) => {
      const next = newPoints[(i + 1) % newPoints.length];
      return calculateLineLength(p, next);
    });
    
    const newPolygonData = { ...poly, points: newPoints, lineLengths: newLineLengths, area: newArea };
    const newShapes = shapes.map(s => s.id === poly.id ? newPolygonData : s);
    
    // Final state update is already handled by onDragMove, so we just save.
    saveState(newShapes);
  };

  // Logic for adding a vertex to a polygon edge
  const handleAddVertex = (polyIndex: number, vertexIndex: number) => {
    const poly = polygons[polyIndex];
    const pt = poly.points[vertexIndex];
    const nextPt = poly.points[(vertexIndex + 1) % poly.points.length];
    const midX = (pt.x + nextPt.x) / 2;
    const midY = (pt.y + nextPt.y) / 2;

    const newPoints = [...poly.points];
    newPoints.splice(vertexIndex + 1, 0, { x: midX, y: midY });
    
    const newArea = calculatePolygonArea(newPoints);
    const newLineLengths = newPoints.map((p, i) => {
      const next = newPoints[(i + 1) % newPoints.length];
      return calculateLineLength(p, next);
    });
    const newPerimeter = newLineLengths.reduce((a, b) => a + b, 0);

    const newPolygonData = { ...poly, points: newPoints, lineLengths: newLineLengths, area: newArea };
    const newShapes = shapes.map(s => s.id === poly.id ? newPolygonData : s);
    setShapes(newShapes);

    setDrawnShapes((prev) => prev.map((shape) => shape.id === poly.id ? { ...shape, area: newArea * conversionFactor * conversionFactor, perimeter: newPerimeter * conversionFactor } : shape));
    saveState(newShapes);
  };

  // ========================================
  // GRID GENERATION (Memoized)
  // ========================================

  const gridData = useMemo(() => {
    const gridWidth = CANVAS_WIDTH / scale;
    const gridHeight = CANVAS_HEIGHT / scale;
    const gridLines: Point[][] = [];
    
    // Vertical lines
    for (let x = 0; x <= gridWidth + GRID_SIZE; x += GRID_SIZE) {
      gridLines.push([{ x, y: 0 }, { x, y: gridHeight }]);
    }
    // Horizontal lines
    for (let y = 0; y <= gridHeight + GRID_SIZE; y += GRID_SIZE) {
      gridLines.push([{ x: 0, y }, { x: gridWidth, y }]);
    }

    const xScaleTexts = [...Array(Math.floor(gridWidth / GRID_SIZE) + 1)].map(
      (_, i) => ({ x: i * GRID_SIZE, y: 0, text: `${i * GRID_SIZE}` })
    );
    const yScaleTexts = [...Array(Math.floor(gridHeight / GRID_SIZE) + 1)].map(
      (_, i) => ({ x: 0, y: i * GRID_SIZE, text: `${i * GRID_SIZE}` })
    );

    return { gridLines, xScaleTexts, yScaleTexts, gridWidth, gridHeight };
  }, [scale]);

  return {
    // Canvas/UI Constants
    CANVAS_WIDTH,
    CANVAS_HEIGHT,
    scale,
    activeTool,
    showVertices,
    GRID_SIZE,
    gridData,

    // State
    polygons,
    straightLines,
    constrainedLines,
    curves,
    rectangles,
    circles,
    polygonPoints,
    lines,
    liveLineLengths,
    lineStart,
    constrainedLineStart,
    rectangleStart,
    circleCenter,
    currentCurve,
    isDrawingCurve,
    cursor,
    currentLength,
    unit,
    isDrawingDisabled,

    // Setters
    setActiveTool,
    setScale,
    setShowVertices,
    setUnit,

    // Handlers
    handleClick,
    handleMouseMove,
    handleMouseDown,
    handleMouseUp,
    handleDoubleClick,
    handleClear,
    handleZoomIn,
    handleZoomOut,
    handleVertexDragMove,
    handleVertexDragEnd,
    handleAddVertex,
    handleDone,
    undo,
  };
};