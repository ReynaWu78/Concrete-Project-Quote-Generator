/**
 * @fileoverview FootingsOptionsSection - Component for concrete footing specifications
 *
 * This component handles footing-related options that provide structural foundation support for concrete slabs. 
 * Footings distribute weight evenly and prevent structural settling or cracking.
 *
 * Footing options include:
 * - Footings Required: Master toggle for all footing options
 * - Pump Required: For difficult access footing pours
 * - Width/Depth: Dimensional specifications for footing excavation
 * - Steel Reinforcement: Trench mesh for structural integrity
 * - Concrete Spec: Strength grade for footing concrete
 *
 * All footing fields are conditionally rendered based on the "Footings Required" checkbox.
 */

import { useFormContext } from '@/components/calculator-form/contexts/FormContext';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';

/**
 * FootingsOptionsSection Component
 *
 * Renders conditional form controls for footing specifications.
 * All footing options are hidden until the "Footings Required" checkbox is selected.
 *
 * @returns {JSX.Element} Footings options form section with conditional fields
 */
export default function FootingsOptionsSection() {
  // Access form methods from context
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  // Watch footings required checkbox to show/hide conditional fields
  const footingsWatch = watch("footingsOptions.footingsRequired");

  return (
    <div id="footings-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4 flex items-center">
          Footings Options
          {/* Tooltip explaining footings purpose */}
          <span className="ml-2 relative group">
            <svg data-testid="tip-icon" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              A footing is used to distribute weight evenly across the entire structure.
            </div>
          </span>
        </h3>

      {/*
        Master footings toggle - controls visibility of all other footing options
        When unchecked, all footing costs are set to -1 (disabled)
      */}
      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" {...register("footingsOptions.footingsRequired")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 ml-2 mr-4"/>
        <span className="text-gray-700">Footings Required</span>
      </label>
      <br />

      {/*
        Conditional footing options - only visible when footings are required
        All these fields contribute to footing cost calculations
      */}
      {footingsWatch && (
          <div className="space-y-4">
          {/*
            Footing pump checkbox
            Required for deep or hard-to-reach footing excavations
          */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register("footingsOptions.pumpRequired")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 ml-2 mr-4"/>
            <span data-testid="footing-pump" className="text-gray-700 font-medium">Footings - Pump Required</span>
              <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
              <svg data-testid="tip-icon2" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
              </svg>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                A concrete pump delivers concrete via a hose to the exact location. Often required in large-scale projects and difficult to access areas.
              </div>
            </span>
          </label>

          {/*
            Footing width input
            Determines the horizontal dimension of footing trenches
            Used in formwork and concrete volume calculations
          */}
          <label className="block">
            <span data-testid="footingsOptions.footingsWidth" className="block text-sm font-medium text-gray-700 mb-1">Footings Width (mm)</span>
             <input
              type="number"
              step="any"
              // Validation - must be non-negative
              {...register("footingsOptions.footingsWidth", {
                valueAsNumber: true,
                required: footingsWatch ? "Width is required if footings are selected." : false,
                validate: (value) => {
                  if (!footingsWatch) return true;
                  return value > 0 || "Width must be greater than 0.";
                },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.footingsOptions?.footingsWidth
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {errors.footingsOptions?.footingsWidth && (
              <p data-testid="widthError" className="text-red-500 text-xs mt-1">
                {errors.footingsOptions.footingsWidth.message}
              </p>
            )}
          </label>

          {/*
            Footing depth input
            Determines excavation depth and concrete volume
            Critical for structural stability calculations
          */}
          <label className="block">
            <span data-testid="footingsOptions.footingsDepth" className="block text-sm font-medium text-gray-700 mb-1">Footings Depth (mm)</span>
           <input
              type="number"
              step="any"
              // Validation with number conversion
              {...register("footingsOptions.footingsDepth", {
                valueAsNumber: true,
                required: footingsWatch ? "Depth is required if footings are selected." : false,
                validate: (value) => {
                  if (!footingsWatch) return true;
                  return value > 0 || "Depth must be greater than 0.";
                },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.footingsOptions?.footingsDepth
                  ? "border-red-500"
                  : "border-gray-300"
              }`}
            />
            {errors.footingsOptions?.footingsDepth && (
              <p data-testid="lengthError" className="text-red-500 text-xs mt-1">
                {errors.footingsOptions.footingsDepth.message}
              </p>
            )}
          </label>

          {/*
            Footing steel reinforcement checkbox
            Adds trench mesh reinforcement to footings
            Includes bar chairs when selected (similar to slab steel)
          */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register("footingsOptions.footingsSteel")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 ml-2 mr-4"/>
            <span className="text-gray-700 font-medium">Footings Steel (Trench Mesh)</span>
            <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
              <svg data-testid="tip-icon3" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
              </svg>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                Trench mesh is used to reinforce the concrete footings.
              </div>
            </span>
          </label>

          {/*
            Footing concrete specification dropdown
            Same strength options as slab concrete
            N25: Standard grade, N32: High-strength grade
          */}
          <label className="block mb-0">
            {/* Footings Concrete Spec Dropdown */}
            <label className="block mb-0">
              <span className="block text-sm font-medium text-gray-700 mb-1">Footings Concrete Spec</span>
              <select
                {...register("footingsOptions.concreteSpec", { required: "Please select a concrete specification." })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500
                  ${errors.footingsOptions?.concreteSpec ? "border-red-500" : "border-gray-300"}
                `}
              >
                {/* Placeholder option */}
                <option value="" disabled hidden>Select a specification</option>

                {/* Standard residential grade */}
                <option value="N25">N25</option>
                {/* High-strength commercial grade */}
                <option value="N32">N32</option>
              </select>

      
            </label>
          </label>
          <br />
        </div>
      )}
    </div>
  );
}