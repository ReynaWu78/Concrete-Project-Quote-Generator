"use client";
import React, { useState } from "react";
import PolygonDraw from "./PolygonDraw";

export default function DrawBoxPopup() {
  const [open, setOpen] = useState(false);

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
    <>
      {/* Blue trigger button for the navbar */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-3 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 shadow-sm"
      >
        Open drawing tool
      </button>

      {open && (
        <div
          style={overlay}
          onMouseDown={(e) => {
            if (e.currentTarget === e.target) setOpen(false);
          }}
        >
          <div style={box}>
            <button aria-label="Close" style={closeBtn} onClick={() => setOpen(false)}>
              ×
            </button>
            <PolygonDraw />
          </div>
        </div>
      )}
    </>
  );
}
