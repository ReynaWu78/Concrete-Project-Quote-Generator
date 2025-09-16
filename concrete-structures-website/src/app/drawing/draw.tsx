"use client";

import React from "react";
import { Stage, Layer, Line, Circle } from "react-konva";
import type { KonvaEventObject } from "konva/lib/Node";
import { originator } from "./memento/orignator";

type Tool = "pen" | "eraser";

type Stroke = {
  points: number[];
  colour: string;
  width: number;
  globalCompositeOperation?: GlobalCompositeOperation;
};

/* 
Can save drawings just by saving the strokes array
*/

export default function Draw() {
  const [strokes, setStrokes] = React.useState<Stroke[]>([]);
  const [isDrawing, setIsDrawing] = React.useState(false);
  const [tool, setTool] = React.useState<Tool>("pen");
  const [cursor, setCursor] = React.useState<{ x: number; y: number } | null>(null);
  const stageRef = React.useRef<any>(null);

  const brushColour = "#222";
  const brushWidth = 4;
  const eraserWidth = 24; 

  const getPos = (
    e: KonvaEventObject<MouseEvent | TouchEvent>
  ): { x: number; y: number } | null => {
    const p = e.target.getStage()?.getPointerPosition();
    return p || null;
  };

  const makeStroke = (x: number, y: number): Stroke => {
    if (tool === "pen") {
      return {
        points: [x, y],
        colour: brushColour,
        width: brushWidth,
        globalCompositeOperation: "source-over",
      };
    } else {
      // For erasing we draw with destination-out to punch through existing pixels.
      return {
        points: [x, y],
        colour: "rgba(0,0,0,1)", // color is ignored for destination-out, but keep opaque
        width: eraserWidth,
        globalCompositeOperation: "destination-out",
      };
    }
  };

  const handlePointerDown = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const pos = getPos(e);
    if (!pos) return;
    setIsDrawing(true);
    setCursor(pos)
    setStrokes((prev) => prev.concat([makeStroke(pos.x, pos.y)]));
  };

  const handlePointerMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    const pos = getPos(e);
    if (pos) setCursor(pos);
    if (!isDrawing || !pos) return;

    setStrokes((prev) => {
      if (prev.length === 0) return prev;
      const copy = prev.slice();
      const last = { ...copy[copy.length-1] };
      last.points = last.points.concat([pos.x, pos.y])
      copy[copy.length-1] = last;
      return copy;
    });
  };

  const clearAll = () => {
    setIsDrawing(false);
    setStrokes([]);
  }

  const handlePointerUp = () => setIsDrawing(false);

  const handlePointerDraw = () => {
    setIsDrawing(false);
    originator.action(strokes);
  }

  const handleUndo = () => {
    setIsDrawing(false);
    const val = originator.undo()
    if (val) setStrokes(val);
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <label htmlFor="tool">Tool:</label>
        <select
          id="tool"
          value={tool}
          onChange={(e) => setTool(e.target.value as Tool)}
        >
          <option value="pen">Pen</option>
          <option value="eraser">Eraser</option>
        </select>
        <button onClick={clearAll}>Clear</button>
        <button onClick={handleUndo}>Undo</button>
      </div>

      <Stage
        ref={stageRef}
        width={800}
        height={500}
        style={{
          border: "1px solid #000",
          borderRadius: 6,
          touchAction: "none",
          cursor: tool === "eraser" ? "none" : "crosshair", // hide OS cursor for eraser
        }}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerDraw}
        onMouseLeave={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
      >
        {/* Drawing layer */}
        <Layer>
          {strokes.map((s, i) => (
            <Line
              key={i}
              points={s.points}
              stroke={s.colour}
              strokeWidth={s.width}
              lineCap="round"
              lineJoin="round"
              tension={0}
              globalCompositeOperation={s.globalCompositeOperation || "source-over"}
            />
          ))}
        </Layer>

        {/* Overlay preview (non-interactive) */}
        <Layer listening={false}>
          {tool === "eraser" && cursor && (
            <Circle
              x={cursor.x}
              y={cursor.y}
              radius={eraserWidth / 2}
              stroke="red"
              strokeWidth={2}
              fill="white"       // white background
              opacity={0.9}      // tweak if you want translucency
              perfectDrawEnabled={false}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
}
