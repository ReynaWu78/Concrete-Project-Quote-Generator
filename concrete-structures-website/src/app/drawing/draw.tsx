"use client";

import React, { useState } from "react";
import { Stage, Layer, Line } from "react-konva";

type Point = { x: number; y: number };

export default function PolygonDraw() {
  const [polygonPoints, setPolygonPoints] = useState<Point[]>([]);
  const [polygons, setPolygons] = useState<Point[][]>([]);
  const [lines, setLines] = useState<Point[][]>([]);
  const [cursor, setCursor] = useState<Point | null>(null);

  // Add point on click
  const handleClick = (e: any) => {
    const stage = e.target.getStage();
    if (!stage) return;

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    if (polygonPoints.length > 0) {
      // Add temporary line from last point to new point
      setLines((prev) => [
        ...prev,
        [polygonPoints[polygonPoints.length - 1], { x: pointer.x, y: pointer.y }],
      ]);
    }

    setPolygonPoints((prev) => [...prev, { x: pointer.x, y: pointer.y }]);
  };

  // Complete polygon on double-click
  const handleDoubleClick = () => {
    if (polygonPoints.length > 2) {
      setPolygons((prev) => [...prev, polygonPoints]);
      setPolygonPoints([]);
      setLines([]);
    }
  };

  // Track mouse for preview line
  const handleMouseMove = (e: any) => {
    const stage = e.target.getStage();
    if (!stage || polygonPoints.length === 0) {
      setCursor(null);
      return;
    }
    const pointer = stage.getPointerPosition();
    if (!pointer) return;
    setCursor(pointer);
  };

  return (
    <Stage
      width={800}
      height={600}
      onClick={handleClick}
      onDblClick={handleDoubleClick}
      onMouseMove={handleMouseMove}
      style={{ border: "1px solid black", cursor: "crosshair" }}
    >
      <Layer>
        {/* Completed polygons */}
        {polygons.map((pts, i) => (
          <Line
            key={i}
            points={pts.flatMap((p) => [p.x, p.y])}
            closed
            fill="rgba(255,0,0,0.3)"
            stroke="black"
            strokeWidth={2}
          />
        ))}

        {/* Temporary lines between points */}
        {lines.map((pts, i) => (
          <Line
            key={`line-${i}`}
            points={pts.flatMap((p) => [p.x, p.y])}
            stroke="black"
            strokeWidth={2}
          />
        ))}

        {/* Preview line to cursor */}
        {cursor && polygonPoints.length > 0 && (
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
        )}
      </Layer>
    </Stage>
  );
}
