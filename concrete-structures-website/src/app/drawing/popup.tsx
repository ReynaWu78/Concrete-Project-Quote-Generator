/**
 * @file This file contains the DrawBoxPopup component, which is a popup that contains the drawing canvas.
 */
"use client";
import React from "react";
import PolygonDraw from "./PolygonDraw";

interface DrawBoxPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onShapeCreated: (shape: { area: number; perimeter: number }) => void;
}

/**
 * A popup component that contains the drawing canvas.
 *
 * @param {DrawBoxPopupProps} props - The props for the component.
 * @returns {JSX.Element | null} The rendered popup or null if it's not open.
 */
export default function DrawBoxPopup({ isOpen, onClose, onShapeCreated }: DrawBoxPopupProps) {

  if (!isOpen) return null;

  const overlay: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    width: "100vw",
    height: "100vh",
    background: "rgba(0,0,0,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 1000,
    margin: 0,
  };

  const box: React.CSSProperties = {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    width: 800,
    height: 500,
    padding: 20,
    position: "relative",
    overflow: "hidden",
  };

  const closeBtn: React.CSSProperties = {
    position: "absolute",
    top: 8,
    right: 8,
    border: "none",
    background: "transparent",
    fontSize: 20,
    cursor: "pointer",
  };

  return (
    <div
      style={overlay}
      onMouseDown={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div style={box}>
        <button aria-label="Close" style={closeBtn} onClick={onClose}>
          ×
        </button>
        <PolygonDraw onShapeCreated={onShapeCreated} onClose={onClose} />
      </div>
    </div>
  );
}
