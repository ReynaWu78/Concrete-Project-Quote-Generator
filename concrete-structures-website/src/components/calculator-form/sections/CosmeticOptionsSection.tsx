/**
 * CosmeticOptionsSection - For selecting aesthetic concrete options
 *
 * Handles cosmetic choices that affect the appearance and cost of the concrete:
 * - Coloured Concrete: Adds pigments to the concrete mix for custom colors
 * - Surface Finish: Different texturing techniques applied after pouring
 *
 * Surface finish options and their characteristics:
 * - Trowelled: Smooth, polished surface (standard finish)
 * - Brushed: Light texture with brush marks for slip resistance
 * - Stamped: Pattern pressed into concrete (decorative)
 * - Exposed Aggregate: Textured surface showing stone aggregate
 *
 * Both options trigger cost calculations through useEffects in CalculatorForm.
 */

// src/components/calculator-form/sections/CosmeticOptionSection.tsx
import { useFormContext } from '@/components/calculator-form/contexts/FormContext'; // For accessing form methods (register, watch, etc.)
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Form type (adjust path if needed)

/**
 * CosmeticOptionSection Component
 *
 * Renders form controls for cosmetic concrete options including colored concrete checkbox and surface finish dropdown. 
 * Changes here affect cost calculations.
 *
 * @returns {JSX.Element} Cosmetic options form section
 */
export default function CosmeticOptionSection() {
  // Access form methods via context (no props needed for these)
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  // Watch surface finish selection to update placeholder text styling
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish");

  return (
    <div id="cosmetic-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Cosmetic Options</h3>

      {/*
        Coloured Concrete Checkbox
        When checked, triggers cost calculation for concrete pigment additives
      */}
      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          {...register("cosmeticOptions.colouredConcrete")}
          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-gray-700">Coloured Concrete</span>
      </label>

      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
          Surface Finish
          {/* Tooltip providing information about surface finish options */}
          <span className="ml-2 relative group">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              Choose the surface finish of the concrete. Options affect texture and appearance.
            </div>
          </span>
        </span>

        {/*
          Surface finish dropdown with validation
          Each option has different cost implications and appearance
        */}
        <select data-testid="surface-finish-select"
          {...register("cosmeticOptions.surfaceFinish", { required: "Please select a surface finish." })}
          className={`w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500
            ${errors.cosmeticOptions?.surfaceFinish ? "border-red-500" : "border-gray-300"}
            ${!surfaceFinishWatch ? "text-gray-500" : "text-gray-900"}
          `}
        >
          <option value="" disabled>Select a finish</option>
          {/* Standard smooth finish - lowest cost */}
          <option value="trowelled">Trowelled</option>
          {/* Textured for slip resistance - moderate cost */}
          <option value="brushed">Brushed</option>
          {/* Decorative patterned finish - higher cost */}
          <option value="stamped">Stamped</option>
          {/* Premium textured finish - highest cost */}
          <option value="exposedAggregate">Exposed Aggregate</option>
        </select>

        {/* Display validation error if surface finish not selected */}
        {errors.cosmeticOptions?.surfaceFinish && (
          <p className="text-red-500 text-xs mt-1">
            {errors.cosmeticOptions.surfaceFinish.message}
          </p>
        )}

        <br></br>
      </label>
    </div>
  );
}