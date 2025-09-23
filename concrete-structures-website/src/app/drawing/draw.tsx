"use client";

import React, { useState } from "react";
import { Stage, Layer, Line, Text } from "react-konva";

type Point = { x: number; y: number };
type PolygonData = {
  points: Point[];
  lineLengths: number[];
  area: number;
};

export default function PolygonDraw() {
  const [polygonPoints, setPolygonPoints] = useState<Point[]>([]);
  const [lines, setLines] = useState<Point[][]>([]);
  const [lineLengths, setLineLengths] = useState<number[]>([]);
  const [liveLineLengths, setLiveLineLengths] = useState<number[]>([]);
  const [cursor, setCursor] = useState<Point | null>(null);
  const [currentLength, setCurrentLength] = useState<number | null>(null);
  const [polygons, setPolygons] = useState<PolygonData[]>([]);

  const GRID_SIZE = 25;

  // Helper: calculate polygon area
  const calculatePolygonArea = (points: Point[]): number => {
    let sum = 0;
    for (let i = 0; i < points.length; i++) {
      const j = (i + 1) % points.length;
      sum += points[i].x * points[j].y - points[j].x * points[i].y;
    }
    return Math.abs(sum / 2);
  };

  const handleClick = (e: any) => {
    const stage = e.target.getStage();
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    if (polygonPoints.length > 0) {
      const lastPoint = polygonPoints[polygonPoints.length - 1];
      const length = Math.hypot(pointer.x - lastPoint.x, pointer.y - lastPoint.y);
      setLineLengths((prev) => [...prev, length]);
      setLiveLineLengths((prev) => [...prev, length]);
      setLines((prev) => [...prev, [lastPoint, pointer]]);
    }

    setPolygonPoints((prev) => [...prev, pointer]);
  };

  const handleMouseMove = (e: any) => {
    const stage = e.target.getStage();
    if (!stage || polygonPoints.length === 0) {
      setCursor(null);
      setCurrentLength(null);
      return;
    }
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    setCursor(pointer);

    const lastPoint = polygonPoints[polygonPoints.length - 1];
    const length = Math.hypot(pointer.x - lastPoint.x, pointer.y - lastPoint.y);
    setCurrentLength(length);
  };

  const handleDoubleClick = () => {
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

  const handleClear = () => {
    setPolygonPoints([]);
    setLines([]);
    setLineLengths([]);
    setLiveLineLengths([]);
    setPolygons([]);
    setCursor(null);
    setCurrentLength(null);
  };

  // Generate grid lines
  const gridLines: Point[][] = [];
  for (let x = 0; x <= 800; x += GRID_SIZE) gridLines.push([{ x, y: 0 }, { x, y: 600 }]);
  for (let y = 0; y <= 600; y += GRID_SIZE) gridLines.push([{ x: 0, y }, { x: 800, y }]);

  return (
    <div>
      <button onClick={handleClear} style={{ marginBottom: 10 }}>Clear Canvas</button>
      <Stage
        width={800}
        height={600}
        onClick={handleClick}
        onDblClick={handleDoubleClick}
        onMouseMove={handleMouseMove}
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
          {[...Array(Math.floor(800 / GRID_SIZE) + 1)].map((_, i) => (
            <Text
              key={`x-scale-${i}`}
              x={i * GRID_SIZE}
              y={0}
              text={`${i * GRID_SIZE}`}
              fontSize={10}
              fill="#666"
            />
          ))}
          {[...Array(Math.floor(600 / GRID_SIZE) + 1)].map((_, i) => (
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

          {/* Live preview line */}
          {cursor && polygonPoints.length > 0 && currentLength !== null && (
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
        </Layer>
      </Stage>
    </div>
  );
}
