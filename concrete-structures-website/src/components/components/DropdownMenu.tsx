// src/components/DropdownMenu.tsx
import React from "react";
import { useEffect, useRef, useState } from "react";

interface DropdownItem {
  label: string;
  onSelect?: () => void;
  href?: string;
}

interface DropdownMenuProps {
  buttonLabel?: string;
  items?: DropdownItem[];
}

/// Temporary file for practice and example of dropdown menu

export default function DropdownMenu({
  buttonLabel = "Menu",
  items = [], // [{label, onSelect}] or [{label, href}]
}: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (!open) return;
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === "Home") {
        e.preventDefault(); setActiveIndex(0);
      } else if (e.key === "End") {
        e.preventDefault(); setActiveIndex(items.length - 1);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const it = items[activeIndex];
        if (!it) return;
        if (it.onSelect) it.onSelect();
        if (it.href) window.location.assign(it.href);
        setOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, items, activeIndex]);

  useEffect(() => {
          // Move focus into menu when opened
      if (open) {
        const firstMenuItem = listRef.current?.querySelector('[role="menuitem"]') as HTMLElement;
        firstMenuItem?.focus();
      }
  }, [open]);

  return (
    <div ref={rootRef} style={{ position: "relative", display: "inline-block"}}>
      <button
        ref={btnRef}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ padding: "8px 12px", borderRadius: 8 }}
      >
        {buttonLabel} ▾
      </button>

      {open && (
        <ul
          ref={listRef}
          role="menu"
          aria-label={buttonLabel}
          tabIndex={-1}
          style={{
            position: "absolute",
            marginTop: 6,
            left: 0, // changes alignment
            minWidth: 180,
            padding: 6,
            borderRadius: 10,
            boxShadow: "0 8px 30px rgba(0,0,0,.12)",
            background: "white",
            listStyle: "none",
            zIndex: 1000,
          }}
        >
          {items.map((it, i) => {
            const commonProps = {
              role: "menuitem" as const,
              tabIndex: i === activeIndex ? 0 : -1,
              onMouseEnter: () => setActiveIndex(i),
              style: {
                padding: "8px 10px",
                borderRadius: 8,
                outline: i === activeIndex ? "2px solid rgba(0,0,0,.2)" : "none",
                outlineOffset: 0,
                cursor: "pointer",
              },
            };
            return (
              <li key={i}>
                {it.href ? (
                  <a
                    {...commonProps}
                    href={it.href}
                    onClick={() => setOpen(false)}
                    style={{ ...commonProps.style, display: "block", textDecoration: "none", color: "inherit" }}
                  >
                    {it.label}
                  </a>
                ) : (
                  <button
                    {...commonProps}
                    onClick={() => {
                      it.onSelect?.();
                      setOpen(false);
                    }}
                    style={{ ...commonProps.style, width: "100%", textAlign: "left", background: "transparent", border: 0 }}
                  >
                    {it.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
