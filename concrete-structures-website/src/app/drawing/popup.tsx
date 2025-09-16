"use client";
import React, { useState } from "react";
import Draw from "../drawing/draw";

// No portals, no focus-trap, no Tailwind — just the basics.
// Click the button to open; click the ✕ or the dim background to close.

export default function DrawBoxPopup() {
  const [open, setOpen] = useState(false);

  const overlay: React.CSSProperties = {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    zIndex: 1000,
  };

  const box: React.CSSProperties = {
    background: "#fff",
    borderRadius: 12,
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    width: "800",
    height: "500",
    padding: 20,
    position: "relative",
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
    <div style={{ padding: 24 }}>
      <button onClick={() => setOpen(true)}>Open popup</button>

      {open && (
        <div style={overlay} onMouseDown={(e) => {
          // Close if you click the dim background (not inside the box)
          if (e.currentTarget === e.target) setOpen(false);
        }}>
          <div style={box}>
            <button aria-label="Close" style={closeBtn} onClick={() => setOpen(false)}>
              ×
            </button>

            <Draw />
          </div>
        </div>
      )}
    </div>
  );
}
