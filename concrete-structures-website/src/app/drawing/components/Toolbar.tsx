/**
 * @file This file contains the Toolbar component, which provides the user with drawing tools and usage instructions.
 */
import React, { useState, useEffect } from "react";
import { DrawingState } from "../hooks/useDrawingState";
import { DrawingTool } from "../types";

type ToolbarProps = Pick<
  DrawingState,
  "activeTool" | "setActiveTool" | "handleClear" | "CANVAS_WIDTH" | "isDrawingDisabled"
> & {
  handleUndo: () => void;
};

const toolButtonStyle = (
  activeTool: DrawingTool,
  tool: DrawingTool,
  disabled: boolean
): React.CSSProperties => ({
  padding: "6px 10px",
  border: activeTool === tool ? "2px solid #007bff" : "1px solid #ccc",
  backgroundColor: activeTool === tool ? "#007bff" : "#fff",
  color: activeTool === tool ? "#fff" : "#333",
  borderRadius: 4,
  cursor: disabled ? "not-allowed" : "pointer",
  fontWeight: activeTool === tool ? "bold" : "normal",
  whiteSpace: "nowrap",
  opacity: disabled ? 0.5 : 1,
});

const actionButtonStyle: React.CSSProperties = {
  padding: "6px 10px",
  border: "1px solid #6c757d",
  backgroundColor: "#6c757d",
  color: "#fff",
  borderRadius: 4,
  cursor: "pointer",
};

const clearButtonStyle: React.CSSProperties = {
  padding: "6px 10px",
  border: "1px solid #dc3545",
  backgroundColor: "#dc3545",
  color: "#fff",
  borderRadius: 4,
  cursor: "pointer",
  marginLeft: "auto",
};

/**
 * The Toolbar component provides the user with drawing tools, clear/undo buttons, and usage instructions.
 */
export const Toolbar: React.FC<ToolbarProps> = ({
  activeTool,
  setActiveTool,
  handleClear,
  handleUndo,
  CANVAS_WIDTH,
  isDrawingDisabled,
}) => {
  const [instructions, setInstructions] = useState<string>("");

  // Map each tool to its instruction text
  useEffect(() => {
    switch (activeTool) {
      case "polygon":
        setInstructions(
          "Polygon Tool: Click to add points. Double-click to close the shape."
        );
        break;
      case "curve":
        setInstructions(
          "Curve Tool: Click and drag to draw a freeform curve. Release to close the shape."
        );
        break;
      case "rectangle":
        setInstructions(
          "Rectangle Tool: Click and drag to draw a rectangle. Release to finish."
        );
        break;
      case "circle":
        setInstructions(
          "Oval/Ellipse Tool: Click and drag to draw an oval or ellipse. Release to finish."
        );
        break;
      default:
        setInstructions("");
        break;
    }
  }, [activeTool]);

  const toolbarStyle: React.CSSProperties = {
    marginBottom: 10,
    display: "flex",
    gap: "8px",
    alignItems: "center",
    padding: 10,
    backgroundColor: "#f5f5f5",
    borderRadius: 4,
    maxWidth: CANVAS_WIDTH,
    flexWrap: "wrap",
  };

  const instructionStyle: React.CSSProperties = {
    minHeight: 24, // ✅ Reserve space even if empty (about one line of text)
    marginTop: 6,
    fontSize: "0.9rem",
    color: "#555",
    fontStyle: "italic",
    textAlign: "left",
    backgroundColor: "#fafafa",
    borderRadius: 4,
    padding: "4px 8px",
    boxSizing: "border-box",
    width: "100%",
  };


  return (
    <>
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
        <button
          type="button"
          onClick={handleUndo}
          style={{ ...actionButtonStyle, marginLeft: "auto" }}
        >
          Undo
        </button>
        <button
          type="button"
          onClick={handleClear}
          style={{ ...clearButtonStyle, marginLeft: "8px" }}
        >
          Clear Canvas
        </button>
      </div>

      {/* {instructions && <div style={instructionStyle}>{instructions}</div>} */}
      <div style={instructionStyle}>
        {instructions || ""}
      </div>
    </>
  );
};
