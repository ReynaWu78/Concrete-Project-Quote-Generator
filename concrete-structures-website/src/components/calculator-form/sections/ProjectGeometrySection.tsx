/**
 * @fileoverview ProjectGeometrySection - Component for defining project shapes and dimensions
 *
 * This component handles the geometric input section where users define the shapes and dimensions that make up their concrete project. 
 * It supports up to 2 shapes with dynamic dimension inputs based on the selected shape type.
 *
 * Supported shapes and their required dimensions:
 * - Square: 1 dimension (side length)
 * - Rectangle: 2 dimensions (length, width)
 * - Circle: 1 dimension (radius)
 * - Parallelogram: 3 dimensions (base, side, height)
 * - Trapezium: 5 dimensions (long horizontal, short horizontal, long inclined, short inclined, height)
 * - Hexagon: 1 dimension (side length)
 * - Octagon: 1 dimension (side length)
 *
 * Features:
 * - Dynamic dimension fields based on shape selection
 * - Interactive SVG diagrams with tooltips for each shape
 * - Form validation for shape selection and dimension inputs
 * - Add/remove shapes (max 2 shapes per project)
 * - Automatic dimension array resizing when shape type changes
 *
 * The component uses React Hook Form's useFieldArray for dynamic shape management and integrates with the parent CalculatorForm's useEffect for dimension handling.
 */

// src/components/calculator-form/sections/ProjectGeometrySection.tsx
import { UseFieldArrayAppend, UseFieldArrayRemove } from 'react-hook-form'; // For prop types (append/remove)
import { useFormContext } from '@/components/calculator-form/contexts/FormContext'; // For accessing form methods (register, watch, etc.)
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Form type (adjust path if needed)
import { shapeDimensionConfig, shapeDimensionLabelsConfig } from '@/components/calculator-form/utils/constants'; // Constants for dimensions
import React, { useState, useEffect } from 'react';
import DrawBoxPopup from '@/app/drawing/popup';

/**
 * Props interface for ProjectGeometrySection component
 * These props are passed from the parent CalculatorForm component
 */
interface Props {
  /** Array of shape field objects from useFieldArray */
  fields: any[]; // From useFieldArray
  /** Function to add a new shape to the array */
  append: UseFieldArrayAppend<DefaultValuesTemplate, "shapes">;
  /** Function to remove a shape from the array */
  remove: UseFieldArrayRemove;
  /** Array of watched shape types for reactive dimension updates */
  shapeTypeWatch: string[]; // Watched shape types
}

/**
 * ProjectGeometrySection Component
 *
 * Renders dynamic shape and dimension input fields with interactive SVG diagrams.
 * Handles shape addition/removal and automatic dimension field management.
 *
 * @param {Props} props - Component props containing field array methods and data
 * @returns {JSX.Element} Project geometry form section with shape/dimension inputs
 */
export default function ProjectGeometrySection({ fields, append, remove, shapeTypeWatch }: Props) {
  // Access form methods via context (no props needed for these)
  const { register, watch, errors, getValues, setValue } = useFormContext<DefaultValuesTemplate>();
  const [drawingShapeIndex, setDrawingShapeIndex] = useState<number | null>(null);
  const shapes = watch('shapes');

  useEffect(() => {
    if (!shapes) return;
    shapes.forEach((shape, index) => {
      const shapeType = shape.shape;
      if (!shapeType) return;

      const required = shapeType === 'Custom Shape' ? 2 : shapeDimensionConfig[shapeType] || 1;
      const current = shape.dimensions?.length || 0;

      if (required !== current) {
        const newDimensions = Array.from({ length: required }, () => ({ dimensionValue: 0 }));
        setValue(`shapes.${index}.dimensions`, newDimensions);
      }
    });
  }, [shapeTypeWatch, shapes, setValue]);

  return (
    <div id="project-geometry" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="block font-semibold text-gray-700 mb-2">Project Geometry</h3>

      {/*
        Dynamic shape rendering - iterates through each shape in the fields array
        Each shape has its own dropdown, dimension inputs, and optional remove button
      */}
      {fields.map((field, index) => {
        // Watch current shape type for reactive dimension field updates
        const currentShapeType = watch(`shapes.${index}.shape`);
        return (
          <div key={field.id} className="border border-gray-300 p-4 mb-4 rounded-lg bg-white shadow-sm">
            <h4 className="font-medium text-gray-800 mb-3">Shape {index + 1}</h4>
            <label className="block mb-3">
              <span className="flex items-center text-sm font-medium text-gray-700 mb-1">
                Shape Type*
                {/* ---  ICON FOR SQUARE --- */}
                {currentShapeType === 'Square' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="square-diagram">
                        <defs>
                          <marker id="arrow-sq" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                          </marker>
                        </defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-sq);marker-end:url(#arrow-sq)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <rect x="50" y="50" width="100" height="100" className="shape" />
                        <line x1="50" y1="160" x2="150" y2="160" className="dim-line" />
                        <text x="100" y="175" className="label-text">Length side</text>
                      </svg>
                    </div>
                  </span>
                )}
                
                {/* --- CONDITIONAL ICON FOR RECTANGLE --- */}
                {currentShapeType === 'Rectangle' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="0 0 250 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="rect-diagram">
                        <defs>
                          <marker id="arrow-rect" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                          </marker>
                        </defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-rect);marker-end:url(#arrow-rect)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <rect x="50" y="50" width="150" height="100" className="shape" />
                        <line x1="50" y1="160" x2="200" y2="160" className="dim-line" />
                        <text x="125" y="175" className="label-text">Length side 1</text>
                        <line x1="40" y1="50" x2="40" y2="150" className="dim-line" />
                        <text x="20" y="100" className="label-text" transform="rotate(-90, 20, 100)">Length side 2</text>
                      </svg>
                    </div>
                  </span>
                )}

                {/* --- CONDITIONAL ICON FOR CIRCLE --- */}
                {currentShapeType === 'Circle' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="circle-diagram">
                        <defs>
                          <marker id="arrow-circ" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                          </marker>
                        </defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-end:url(#arrow-circ)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <circle cx="100" cy="100" r="70" className="shape" />
                        {/* Radius line from center to edge */}
                        <line x1="100" y1="100" x2="170" y2="100" className="dim-line" />
                        <text x="135" y="90" className="label-text">Radius</text>
                      </svg>
                    </div>
                  </span>
                )}

                {/* ---  ICON FOR PARALLELOGRAM --- */}
                {currentShapeType === 'Parallelogram' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="30 0 320 170" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="para-diagram">
                        <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" /></marker></defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow);marker-end:url(#arrow)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <polygon className="shape" points="70,140 270,140 300,40 100,40" />
                       <line x1="100" y1="140" x2="100" y2="40" className="dim-line" />
                        <text x="80" y="90" dy="35" className="label-text" transform="rotate(-90, 80, 90)"> Vertical height </text>
                        <text x="170" y="155" className="label-text">Length horizontal side</text>
                       <text x="285" y="90" dy="15" className="label-text" transform="rotate(-73.3, 285, 90)"> Length inclined side</text>
                      </svg>
                    </div>
                  </span>
                )}

                {/* --- CONDITIONAL ICON FOR TRAPEZIUM --- */}
                {currentShapeType === 'Trapezium' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="15 0 400 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="trap-diagram">
                        <defs><marker id="arrow-trap" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" /></marker></defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-trap);marker-end:url(#arrow-trap)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <polygon className="shape" points="50,150 380,150 320,50 100,50" />
                        <line x1="100" y1="150" x2="100" y2="50" className="dim-line" />
                        <text x="70" y="100" dy="45" className="label-text" transform="rotate(-90, 70, 100)">Vertical height</text>
                        <text x="215" y="165" className="label-text">Length long horizontal</text>
                        <text x="210" y="40" className="label-text">Length short horizontal</text>
                        <text x="60" y="100" className="label-text" transform="rotate(295, 60, 100)">Length short inclined side</text>
                        <text x="365" y="100" className="label-text" transform="rotate(60, 365, 100)">Length long inclined side</text>
                      </svg>
                    </div>
                  </span>
                )}

                {/* --- CONDITIONAL ICON FOR HEXAGON --- */}
                {currentShapeType === 'Hexagon' && (
                <span className="ml-2 relative group">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                  </svg>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <svg viewBox="0 0 250 250" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="hex-diagram">
                      <defs>
                        <marker id="arrow-hex" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                        </marker>
                      </defs>
                      <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-hex);marker-end:url(#arrow-hex)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                      {/* Regular hexagon with flat top/bottom */}
                      <polygon className="shape" points="205,125 165,194 85,194 45,125 85,56 165,56" />
                      <line x1="85" y1="204" x2="165" y2="204" className="dim-line" />
                      <text x="125" y="219" className="label-text">Length of any side</text>
                    </svg>
                  </div>
                </span>
              )}

              {/* --- CONDITIONAL ICON FOR OCTAGON --- */}
              {currentShapeType === 'Octagon' && (
                <span className="ml-2 relative group">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                  </svg>
                  <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                    <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" data-testid="oct-diagram">
                      <defs>
                        <marker id="arrow-oct" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                          <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                        </marker>
                      </defs>
                      <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-oct);marker-end:url(#arrow-oct)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                      <polygon className="shape" points="75,25 125,25 175,75 175,125 125,175 75,175 25,125 25,75" />
                      <line x1="75" y1="15" x2="125" y2="15" className="dim-line" />
                      <text x="100" y="8" className="label-text">Length of any side</text>
                    </svg>
                  </div>
                </span>
              )}
              </span>
              <select data-testid={`shape-${index}-select`} {...register(`shapes.${index}.shape`, { required: "Please select a shape." })}
                className={`
                  w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500
                  ${!currentShapeType ? "text-gray-500" : "text-gray-900"}
                  ${errors.shapes?.[index]?.shape ? "border-red-500" : "border-gray-300"}
                `}
              >
                <option value="" disabled>Select a shape</option>
                <option value="Square">Square</option>
                <option value="Rectangle">Rectangle</option>
                <option value="Circle">Circle</option>
                <option value="Parallelogram">Parallelogram</option>
                <option value="Trapezium">Trapezium</option>
                <option value="Hexagon">Hexagon</option>
                <option value="Octagon">Octagon</option>
                <option value="Custom Shape">Custom Shape</option>
              </select>

              {errors.shapes?.[index]?.shape && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.shapes[index]?.shape?.message}
                </p>
              )}

            </label>

            {/* Dynamic Dimensions Inputs */}
            {currentShapeType === 'Custom Shape' ? (
              <div className="mb-3">
                <button type="button" onClick={() => setDrawingShapeIndex(index)} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition mb-2">
                  Draw Custom Shape
                </button>
                <div className="text-sm text-gray-600">
                  <p>Area: {watch(`shapes.${index}.dimensions.0.dimensionValue`) || 'Not calculated'}</p>
                  <p>Perimeter: {watch(`shapes.${index}.dimensions.1.dimensionValue`) || 'Not calculated'}</p>
                </div>
              </div>
            ) : (
              <div className="mb-3">
                <span className="block text-sm font-medium text-gray-700 mb-2">Dimensions (mm)*</span>
                <div className="space-y-2" data-testid={`shape-${index}-dimensions`} /* added testid to test validation */> 
                  {getValues(`shapes.${index}.dimensions`)?.map((dim, dimIndex) => {
                    const currentShapeType = getValues(`shapes.${index}.shape`);
                    const dimensionLabel = shapeDimensionLabelsConfig[currentShapeType]?.[dimIndex] || `Dimension ${dimIndex + 1}`;
                    const inputId = `shapes.${index}.dimensions.${dimIndex}`;
                    return (
                      <div key={dimIndex}>
                        <input
                          id={inputId}
                          type="number"
                          step="any"
                          placeholder={dimensionLabel}

                          // Validation rules to the register function.
                          {...register(`shapes.${index}.dimensions.${dimIndex}.dimensionValue`, {
                            required: currentShapeType === 'Custom Shape' ? false : "This field cannot be empty.",
                            min: {
                              value: 0.0001,
                              message: "Dimension must be a positive number.",
                            },
                          })}
                          className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                            errors.shapes?.[index]?.dimensions?.[dimIndex]?.dimensionValue
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />
                        {/* This block will only render if there is a validation error for this specific input. */}
                        {errors.shapes?.[index]?.dimensions?.[dimIndex]?.dimensionValue && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.shapes[index]?.dimensions?.[dimIndex]?.dimensionValue?.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            
            {/* Remove Shape Button */}
            {fields.length > 1 && (
              <button type="button" onClick={() => remove(index)} style={{ marginTop: '10px' }}
              className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition">
                Remove Shape
              </button>
            )}
          </div>
        );
      })}

      {/* Add Shape Button */}
      {fields.length < 2 && (
        <button type="button" onClick={() => append({ shape: null, dimensions: [{ dimensionValue: null }], })} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
          + Add Another Shape
        </button>
      )}

      {drawingShapeIndex !== null && (
        <DrawBoxPopup
            isOpen={true}
            onClose={() => setDrawingShapeIndex(null)}
            onShapeCreated={({ area, perimeter }) => {
                setValue(`shapes.${drawingShapeIndex}.dimensions`, [
                    { dimensionValue: area },
                    { dimensionValue: perimeter }
                ]);
                setDrawingShapeIndex(null);
            }}
        />
      )}
    </div>
  );
}