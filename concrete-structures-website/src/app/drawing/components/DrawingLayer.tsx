/**
 * @file This file contains the DrawingLayer component, which is responsible for rendering all the shapes, lines, and previews on the canvas.
 */
import React from 'react'
import { Layer, Line, Text, Rect, Ellipse, Circle } from 'react-konva'
import { DrawingState } from '../hooks/useDrawingState'

type DrawingLayerProps = Pick<
  DrawingState,
  | 'polygons'
  | 'straightLines'
  | 'constrainedLines'
  | 'constrainedLineStart'
  | 'curves'
  | 'rectangles'
  | 'circles'
  | 'polygonPoints'
  | 'lines'
  | 'liveLineLengths'
  | 'lineStart'
  | 'rectangleStart'
  | 'circleCenter'
  | 'currentCurve'
  | 'cursor'
  | 'currentLength'
  | 'activeTool'
  | 'showVertices'
  | 'gridData'
  | 'handleVertexDragMove'
  | 'handleVertexDragEnd'
  | 'handleAddVertex'
  | 'unit'
>

/**
 * The DrawingLayer component renders all visual elements on the canvas.
 * This includes the grid, completed shapes, and in-progress drawing previews.
 *
 * @param {DrawingLayerProps} props - The props containing the drawing state.
 * @returns {JSX.Element} The rendered layer.
 */
export const DrawingLayer: React.FC<DrawingLayerProps> = ({
  polygons,
  straightLines,
  constrainedLines,
  constrainedLineStart,
  curves,
  rectangles,
  circles,
  polygonPoints,
  lines,
  liveLineLengths,
  lineStart,
  rectangleStart,
  circleCenter,
  currentCurve,
  cursor,
  currentLength,
  activeTool,
  showVertices,
  gridData,
  handleVertexDragMove,
  handleVertexDragEnd,
  handleAddVertex,
  unit,
}) => {
  // Helper to flatten points for Konva Line component
  const getFlattenedPoints = (pts: { x: number; y: number }[]) => pts.flatMap((p) => [p.x, p.y])

  // Determine line for preview shapes (rectangle/circle)
  const previewLineProps = {
    stroke: 'gray',
    strokeWidth: 2,
    dash: [4, 4],
  }

  return (
    <Layer>
      {/* --- Grid --- */}
      {(gridData?.gridLines ?? []).map((pts, i) => (
        <Line
          key={`grid-${i}`}
          points={getFlattenedPoints(pts)}
          stroke="#ddd"
          strokeWidth={1}
          listening={false}
        />
      ))}
      {/* Grid scale numbers */}
      {(gridData?.xScaleTexts ?? []).map((text, i) => (
        <Text key={`x-scale-${i}`} {...text} fontSize={10} fill="#666" />
      ))}
      {(gridData?.yScaleTexts ?? []).map((text, i) => (
        <Text key={`y-scale-${i}`} {...text} fontSize={10} fill="#666" />
      ))}

      {/* --- Completed Shapes --- */}

      {/* Finished Polygons */}
      {(polygons ?? []).map((poly, i) => (
        <React.Fragment key={`poly-${i}`}>
          <Line
            points={getFlattenedPoints(poly.points)}
            closed
            fill="rgba(255,0,0,0.3)"
            stroke="black"
            strokeWidth={2}
            listening={false}
          />
          {/* Area Text */}
          <Text
            x={Math.min(...poly.points.map((p) => p.x))}
            y={Math.min(...poly.points.map((p) => p.y)) - 20}
            text={`Area: ${Math.round(poly.area)} ${unit}²`}
            fontSize={14}
            fill="blue"
          />
          {/* Segment Lengths or single perimeter for non-editable polygons */}
          {poly.editable === false ? (
            (() => {
              const perimeter = (poly.lineLengths ?? []).reduce((a, b) => a + b, 0);
              // Position the perimeter label near the polygon's centroid (approx using avg of points)
              const avgX = poly.points.reduce((s, p) => s + p.x, 0) / poly.points.length;
              const avgY = poly.points.reduce((s, p) => s + p.y, 0) / poly.points.length;
              return (
                <Text
                  key={`perimeter-${i}`}
                  x={avgX}
                  y={avgY - 10}
                  text={`P: ${perimeter.toFixed(1)} ${unit}`}
                  fontSize={12}
                  fill="green"
                />
              )
            })()
          ) : (
            (poly.lineLengths ?? []).map((len, idx) => {
              const pts = poly.points
              const start = pts[idx]
              const end = pts[(idx + 1) % pts.length]
              return (
                <Text
                  key={`len-${i}-${idx}`}
                  x={(start.x + end.x) / 2}
                  y={(start.y + end.y) / 2 - 15}
                  text={`${len.toFixed(1)} ${unit}`}
                  fontSize={12}
                  fill="green"
                />
              )
            })
          )}
          {/* Draggable Vertex Editing (only when polygon is editable) */}
          {showVertices && poly.editable !== false && (poly.points ?? []).map((pt, idx) => (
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
                const newPos = { x: e.target.x(), y: e.target.y() }
                handleVertexDragMove(i, idx, newPos)
              }}
              onDragEnd={(e) => {
                const newPos = { x: e.target.x(), y: e.target.y() }
                handleVertexDragEnd(i, idx, newPos)
              }}
            />
          ))}

          {/* Add Vertex Buttons (only when polygon is editable) */}
          {showVertices && poly.editable !== false && (poly.points ?? []).map((pt, idx) => {
            const nextPt = poly.points[(idx + 1) % poly.points.length]
            const midX = (pt.x + nextPt.x) / 2
            const midY = (pt.y + nextPt.y) / 2
            return (
              <React.Fragment key={`poly-add-group-${i}-${idx}`}>
                <Circle
                  x={midX}
                  y={midY}
                  radius={6}
                  fill="white"
                  stroke="green"
                  strokeWidth={2}
                  onClick={(e) => {
                    e.cancelBubble = true
                    handleAddVertex(i, idx)
                  }}
                />
                <Text
                  x={midX - 4}
                  y={midY - 6}
                  text="+"
                  fontSize={12}
                  fill="green"
                  fontStyle="bold"
                  listening={false}
                />
              </React.Fragment>
            )
          })}
        </React.Fragment>
      ))}

      {/* Straight and Constrained Lines */}
      {(straightLines ?? []).map((line, i) => (
        <React.Fragment key={`straight-line-${i}`}>
          <Line
            points={[line.start.x, line.start.y, line.end.x, line.end.y]}
            stroke="blue"
            strokeWidth={2}
          />
          <Text
            x={(line.start.x + line.end.x) / 2}
            y={(line.start.y + line.end.y) / 2 - 15}
            text={`${line.length.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="blue"
          />
        </React.Fragment>
      ))}
      {(constrainedLines ?? []).map((line, i) => (
        <React.Fragment key={`constrained-line-${i}`}>
          <Line
            points={[line.start.x, line.start.y, line.end.x, line.end.y]}
            stroke="orange"
            strokeWidth={2}
          />
          <Text
            x={(line.start.x + line.end.x) / 2}
            y={(line.start.y + line.end.y) / 2 - 15}
            text={`${line.length.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="orange"
          />
        </React.Fragment>
      ))}

      {/* Curves */}
      {(curves ?? []).map((curve, i) => (
        <React.Fragment key={`curve-${i}`}>
          <Line
            points={curve.points}
            stroke="purple"
            strokeWidth={2}
            lineCap="round"
            lineJoin="round"
          />
          <Text
            x={curve.points[0]}
            y={curve.points[1] - 15}
            text={`${curve.length.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="purple"
          />
        </React.Fragment>
      ))}

      {/* Rectangles */}
      {(rectangles ?? []).map((rect, i) => (
        <React.Fragment key={`rect-${i}`}>
          <Rect
            x={rect.x}
            y={rect.y}
            width={rect.width}
            height={rect.height}
            fill="rgba(0, 128, 0, 0.3)"
            stroke="green"
            strokeWidth={2}
            listening={false}
          />
          <Text
            x={rect.x}
            y={rect.y - 20}
            text={`P:${rect.perimeter.toFixed(1)} ${unit} A:${rect.area.toFixed(1)} ${unit}²`}
            fontSize={12}
            fill="green"
          />
        </React.Fragment>
      ))}

      {/* Circles (Ellipses) */}
      {(circles ?? []).map((circle, i) => (
        <React.Fragment key={`circle-${i}`}>
          <Ellipse
            x={circle.x}
            y={circle.y}
            radiusX={circle.radiusX}
            radiusY={circle.radiusY}
            fill="rgba(255, 165, 0, 0.3)"
            stroke="orange"
            strokeWidth={2}
            listening={false}
          />
          <Text
            x={circle.x - circle.radiusX}
            y={circle.y - circle.radiusY - 20}
            text={`P:${circle.perimeter.toFixed(1)} ${unit} A:${circle.area.toFixed(1)} ${unit}²`}
            fontSize={12}
            fill="orange"
          />
        </React.Fragment>
      ))}

      {/* --- In-Progress Drawing Previews --- */}

      {/* Polygon segments being drawn */}
      {(lines ?? []).map((pts, i) => (
        <React.Fragment key={`temp-line-${i}`}>
          <Line points={getFlattenedPoints(pts)} stroke="black" strokeWidth={2} listening={false} />
          {pts && pts.length >= 2 && (liveLineLengths ?? [])[i] != null && (
            <Text
              x={(pts[0].x + pts[1].x) / 2}
              y={(pts[0].y + pts[1].y) / 2 - 15}
              text={`${(liveLineLengths ?? [])[i].toFixed(1)} ${unit}`}
              fontSize={12}
              fill="green"
            />
          )}
        </React.Fragment>
      ))}

      {/* Polygon live preview line */}
      {activeTool === 'polygon' &&
        cursor &&
        (polygonPoints ?? []).length > 0 &&
        currentLength !== null && (
          <React.Fragment>
            <Line
              points={[
                polygonPoints[polygonPoints.length - 1].x,
                polygonPoints[polygonPoints.length - 1].y,
                cursor.x,
                cursor.y,
              ]}
              listening={false}
              {...previewLineProps}
            />
            <Text
              x={(polygonPoints[polygonPoints.length - 1].x + cursor.x) / 2}
              y={(polygonPoints[polygonPoints.length - 1].y + cursor.y) / 2 - 15}
              text={`${currentLength.toFixed(1)} ${unit}`}
              fontSize={12}
              fill="green"
              listening={false}
            />
          </React.Fragment>
        )}

      {/* Line tool live preview line*/}
      {activeTool === 'line' && lineStart && cursor && currentLength !== null && (
        <React.Fragment>
          <Line
            points={[lineStart.x, lineStart.y, cursor.x, cursor.y]}
            stroke="blue"
            strokeWidth={2}
            dash={[4, 4]}
            listening={false}
          />
          <Text
            x={(lineStart.x + cursor.x) / 2}
            y={(lineStart.y + cursor.y) / 2 - 15}
            text={`${currentLength.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="blue"
            listening={false}
          />
        </React.Fragment>
      )}

      {/* Constrained Line live preview */}
      {activeTool === 'constrainedLine' &&
        constrainedLineStart &&
        cursor &&
        currentLength !== null && (
          <React.Fragment>
            <Line
              points={[constrainedLineStart.x, constrainedLineStart.y, cursor.x, cursor.y]}
              stroke="orange"
              strokeWidth={2}
              dash={[4, 4]}
              listening={false}
            />
            <Text
              x={(constrainedLineStart.x + cursor.x) / 2}
              y={(constrainedLineStart.y + cursor.y) / 2 - 15}
              text={`${currentLength.toFixed(1)} ${unit}`}
              fontSize={12}
              fill="orange"
            />
          </React.Fragment>
        )}

      {/* Curve drawing live line */}
      {activeTool === 'curve' && (currentCurve ?? []).length > 0 && (
        <Line
          points={currentCurve}
          stroke="purple"
          strokeWidth={2}
          lineCap="round"
          lineJoin="round"
        />
      )}

      {/* Rectangle live preview */}
      {activeTool === 'rectangle' && rectangleStart && cursor && currentLength !== null && (
        <React.Fragment>
          <Rect
            x={Math.min(rectangleStart.x, cursor.x)}
            y={Math.min(rectangleStart.y, cursor.y)}
            width={Math.abs(cursor.x - rectangleStart.x)}
            height={Math.abs(cursor.y - rectangleStart.y)}
            listening={false}
            {...previewLineProps}
          />
          <Text
            x={Math.min(rectangleStart.x, cursor.x)}
            y={Math.min(rectangleStart.y, cursor.y) - 20}
            text={`P: ${currentLength.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="black"
            listening={false}
          />
        </React.Fragment>
      )}

      {/* Ellipse live preview */}
      {activeTool === 'circle' && circleCenter && cursor && currentLength !== null && (
        <React.Fragment>
          <Ellipse
            x={circleCenter.x}
            y={circleCenter.y}
            radiusX={Math.abs(cursor.x - circleCenter.x)}
            radiusY={Math.abs(cursor.y - circleCenter.y)}
            {...previewLineProps}
          />
          <Text
            x={circleCenter.x - Math.abs(cursor.x - circleCenter.x)}
            y={circleCenter.y - Math.abs(cursor.y - circleCenter.y) - 20}
            text={`P: ${currentLength.toFixed(1)} ${unit}`}
            fontSize={12}
            fill="black"
          />
        </React.Fragment>
      )}
    </Layer>
  )
}
