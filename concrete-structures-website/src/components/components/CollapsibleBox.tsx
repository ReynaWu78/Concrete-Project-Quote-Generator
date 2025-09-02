import { useId, useState, ReactNode } from "react";

// Temporary file to produce a collapsible box to be deleted later

interface CollapsibleBoxProps {
    title?: string;
    defaultOpen?: boolean;
    children: ReactNode;
    className?: string;
}

function CollapsibleBox({ title = "Click me", defaultOpen = false, children, className = ""}: CollapsibleBoxProps) {
    const [open, setOpen] = useState(defaultOpen);
    const contentId = useId();

    return (
        <div
            className={`border rounded-md overflow-hidden ${className}`}
            style={{ width: "100%", fontFamily: "system-ui, Arial, sans-serif" }}
        > {/* seems modifying the style will adjust the css code required */}
            <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls={contentId}
                className="w-full text-left font-semibold px-3 py-2 cursor-pointer"
                style = {{ 
                    display: "block", 
                    border: "1px solid #1d4ed8",
                    background: "#3b82f6",
                    color: "white",
                    width: "100%"
                }}
            >
                {title}
            </button>
            {/* smooth open/close (max-height trick) */}

            {/* Adjust the style here to fix it up a bit, width be page width and whatnot*/}
            <div 
                id={contentId}
                role="region"
                aria-label={`${title} content`}
                style={{ 
                    maxHeight: open ? 500 : 0,
                    transition: "max-height 220ms ease",
                    overflow: "hidden",
                    background: "#3b82f6",
                    width: "100%"
                }}
            >
                <div style={{ padding: 12 }}>{children}</div>
            </div>
        </div>
    )
}

export default CollapsibleBox;
