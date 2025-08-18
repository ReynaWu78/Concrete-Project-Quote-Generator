// src/App.jsx
import DropdownMenu from "./components/DropdownMenu";

export default function App() {
  return (
    <div style={{ padding: 24 }}>
      <DropdownMenu
        buttonLabel="Actions"
        items={[
          { label: "New file…", onSelect: () => alert("New file") },
          { label: "Open…", onSelect: () => alert("Open") },
          { label: "Docs", href: "https://react.dev" },
        ]}
      />
    </div>
  );
}
