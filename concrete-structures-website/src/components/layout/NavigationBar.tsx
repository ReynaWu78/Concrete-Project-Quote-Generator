"use client";

import React from 'react';

interface NavigationBarProps {
  sections: { id: string; label: string; page: number }[];
  currentPage: number;
  validateGeometryPage: () => Promise<boolean>;
  validateCosmeticsPage: () => Promise<boolean>;
  setCurrentPage: (page: number) => void;
}

/**
 * The navigation bar component for the calculator form.
 * It displays the sections of the form and allows navigation between them.
 *
 * @param {NavigationBarProps} props - The props for the component.
 * @returns {JSX.Element} The rendered navigation bar.
 */
export default function NavigationBar({
  sections,
  currentPage,
  validateGeometryPage,
  validateCosmeticsPage,
  setCurrentPage,
}: NavigationBarProps) {
  return (
    <nav className="fixed top-0 left-0 w-full h-14 bg-black text-white flex items-center justify-between px-6 shadow-md z-50">
      <div className="flex flex-col leading-tight">
        <h1 className="text-lg font-bold">Concrete Structures</h1>
        <span className="text-xs text-gray-300"></span>
      </div>
      <div className="flex space-x-4">
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={async () => {
              if (s.page > currentPage) {
                let ok = true;
                if (currentPage === 0) ok = await validateGeometryPage();
                else if (currentPage === 1) ok = await validateCosmeticsPage();
                if (!ok) return;
              }
              setCurrentPage(s.page);
            }}
            className={`text-sm transition-colors ${
              currentPage === s.page ? "text-blue-400" : "hover:text-gray-300"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
