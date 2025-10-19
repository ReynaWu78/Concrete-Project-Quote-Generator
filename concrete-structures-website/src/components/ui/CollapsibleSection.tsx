"use client";
import { useState, useEffect } from "react";
import type { FieldErrors } from "react-hook-form";

// A reusable collapsible section component that can automatically open if it contains form errors.
export function CollapsibleSection({
  title,
  errorPaths = [],
  defaultOpen = false,
  errors,
  children,
}: {
  title: string;
  errorPaths?: string[];
  defaultOpen?: boolean;
  errors: FieldErrors;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState<boolean>(defaultOpen);

  // Find if any error exists under the provided paths
  const hasError = errorPaths.some((p) => {
    const segs = p.replace(/\[(\d+)\]/g, ".$1").split(".");
    let node: any = errors;
    for (const s of segs) {
      if (!node) return false;
      node = node[s];
    }
    return !!node;
  });

  // If an error is found, automatically open the section
  useEffect(() => {
    if (hasError) setOpen(true);
  }, [hasError]);

  return (
    <details
    data-testid={title}
  open={open}
  onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
  className="mb-4 rounded-lg border border-gray-200" 
>
      <summary
        className={`cursor-pointer select-none px-4 py-3 text-sm font-medium flex items-center justify-between
        ${hasError ? "bg-red-50 text-red-700" : "bg-gray-50 text-gray-800"}
        hover:bg-gray-100`}
      >
        <span>{title}</span>
        <span className="ml-4 text-xs">{open ? "Hide" : "Show"}</span>
      </summary>
     <div className="p-4 relative overflow-visible">{children}</div> 
</details>
  );
}