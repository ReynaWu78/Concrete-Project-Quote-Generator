/**
 * @file This file contains the Toolbar component, which provides the user with drawing tools and a clear button.
 */
import React from "react";
import { DrawingState } from "../hooks/useDrawingState";
import { DrawingTool} from "../types";

type ToolbarProps = Pick<
  DrawingState,
  "activeTool" | "setActiveTool" | "handleClear" | "CANVAS_WIDTH" | "isDrawingDisabled"
>;

const toolButtonStyle = (
  activeTool: DrawingTool,
  tool: DrawingTool,
  disabled: boolean
): React.CSSProperties => ({
  padding: "8px 16px",
  border: activeTool === tool ? "2px solid #007bff" : "1px solid #ccc",
  backgroundColor: activeTool === tool ? "#007bff" : "#fff",
  color: activeTool === tool ? "#fff" : "#333",
  borderRadius: 4,
  cursor: disabled ? "not-allowed" : "pointer",
  fontWeight: activeTool === tool ? "bold" : "normal",
  opacity: disabled ? 0.5 : 1,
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

/**
 * The Toolbar component provides the user with a selection of drawing tools and a button to clear the canvas.
 *
 * @param {ToolbarProps} props - The props containing the active tool and handlers.
 * @returns {JSX.Element} The rendered toolbar.
 */
export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  setActiveTool,
  handleClear,
  CANVAS_WIDTH,
  isDrawingDisabled,
}) => {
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

  return (
    <div style={toolbarStyle}>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("polygon")}
        style={toolButtonStyle(activeTool, "polygon", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Polygon Tool
      </button>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("line")}
        style={toolButtonStyle(activeTool, "line", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Line Tool
      </button>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("constrainedLine")}
        style={toolButtonStyle(activeTool, "constrainedLine", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Constrained Line
      </button>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("curve")}
        style={toolButtonStyle(activeTool, "curve", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Curve Tool
      </button>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("rectangle")}
        style={toolButtonStyle(activeTool, "rectangle", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Rectangle
      </button>
      <button
        type="button"
        onClick={() => !isDrawingDisabled && setActiveTool("circle")}
        style={toolButtonStyle(activeTool, "circle", isDrawingDisabled)}
        disabled={isDrawingDisabled}
      >
        Oval/Ellipse
      </button>
      <button type="button" onClick={handleClear} style={clearButtonStyle}>
        Clear Canvas
      </button>
    </div>
  );
};