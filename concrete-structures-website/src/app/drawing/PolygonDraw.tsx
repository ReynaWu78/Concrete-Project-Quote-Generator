// src/app/PolygonDraw.tsx

"use client";

import React from "react";
import { Stage } from "react-konva";
import { useDrawingState } from "./hooks/useDrawingState";
import { Toolbar } from "./components/Toolbar";
import { DrawingLayer } from "./components/DrawingLayer";

/**
 * DrawingCanvas Component
 *
 * A comprehensive drawing tool that allows users to create and measure various geometric shapes.
 * All logic and state are managed by the `useDrawingState` hook.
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

interface PolygonDrawProps {
  onShapeCreated?: (shape: { area: number; perimeter: number }) => void;
  onClose?: () => void;
}

export default function PolygonDraw({ onShapeCreated, onClose }: PolygonDrawProps) {
  const state = useDrawingState(onShapeCreated, onClose);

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
    color: "#333",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  };

  const unitSelectorStyle: React.CSSProperties = {
    position: "absolute",
    top: 10,
    right: 90,
    zIndex: 10,
    padding: '4px',
    borderRadius: '4px',
    border: '1px solid #ccc',
  };

  const doneButtonStyle: React.CSSProperties = {
    position: "absolute",
    bottom: 10,
    right: 10,
    zIndex: 10,
    padding: '8px 16px',
    borderRadius: '4px',
    border: '1px solid #ccc',
    backgroundColor: '#4CAF50',
    color: 'white',
    cursor: 'pointer',
  };

  return (
    <div>
      <Toolbar
        activeTool={state.activeTool}
        setActiveTool={state.setActiveTool}
        handleClear={state.handleClear}
        handleUndo={state.undo}
        CANVAS_WIDTH={state.CANVAS_WIDTH}
        isDrawingDisabled={state.isDrawingDisabled}
      />
      <div style={{ position: "relative", maxWidth: state.CANVAS_WIDTH }}>
        <select value={state.unit} onChange={(e) => state.setUnit(e.target.value as 'mm' | 'cm' | 'm')} style={unitSelectorStyle}>
          <option value="mm">mm</option>
          <option value="cm">cm</option>
          <option value="m">m</option>
        </select>
        <button
          type="button"
          onClick={state.handleZoomIn}
          style={{ ...zoomButtonStyle, right: 50 }}
          title="Zoom In"
        >
          +
        </button>
        <button
          type="button"
          onClick={state.handleZoomOut}
          style={{ ...zoomButtonStyle, right: 10 }}
          title="Zoom Out"
        >
          −
        </button>
        <Stage
          width={state.CANVAS_WIDTH}
          height={state.CANVAS_HEIGHT}
          scaleX={state.scale}
          scaleY={state.scale}
          onClick={state.handleClick}
          onDblClick={state.handleDoubleClick}
          onMouseMove={state.handleMouseMove}
          onMouseDown={state.handleMouseDown}
          onMouseUp={state.handleMouseUp}
          style={{ border: "1px solid black", cursor: "crosshair" }}
        >
          <DrawingLayer
            polygons={state.polygons}
            straightLines={state.straightLines}
            constrainedLines={state.constrainedLines}
            constrainedLineStart={state.constrainedLineStart}
            curves={state.curves}
            rectangles={state.rectangles}
            circles={state.circles}
            polygonPoints={state.polygonPoints}
            lines={state.lines}
            liveLineLengths={state.liveLineLengths}
            lineStart={state.lineStart}
            rectangleStart={state.rectangleStart}
            circleCenter={state.circleCenter}
            currentCurve={state.currentCurve}
            cursor={state.cursor}
            currentLength={state.currentLength}
            activeTool={state.activeTool}
            showVertices={state.showVertices}
            gridData={state.gridData}
            handleVertexDragMove={state.handleVertexDragMove}
            handleVertexDragEnd={state.handleVertexDragEnd}
            handleAddVertex={state.handleAddVertex}
            unit={state.unit}
          />
        </Stage>
        <button type="button" onClick={state.handleDone} style={doneButtonStyle}>
          Done
        </button>
      </div>
    </div>
  );
}