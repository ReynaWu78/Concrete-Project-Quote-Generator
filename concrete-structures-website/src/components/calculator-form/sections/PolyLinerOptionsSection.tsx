/**
 * @fileoverview PolyLinerOptionsSection - Component for moisture barrier specifications
 *
 * This component handles poly liner (plastic moisture barrier) options that are placed under concrete slabs to control moisture migration and prevent ground movement effects.
 *
 * Poly liner options:
 * - Poly Liner Checkbox: Master toggle to enable/disable poly liner
 * - Poly Liner Spec: Thickness specification (10mm or 15mm)
 *
 * The specification field is conditionally rendered only when poly liner is selected.
 * Different thicknesses have different cost implications and moisture protection levels.
 *
 * Common uses:
 * - 10mm: Standard residential applications
 * - 15mm: Heavy-duty or commercial applications requiring superior moisture protection
 */

// src/components/calculator-form/sections/PolyLinerOptionsSection.tsx
import { useFormContext } from '@/components/calculator-form/contexts/FormContext'; // For accessing form methods (register, watch, etc.)
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Form type (adjust path if needed)

/**
 * PolyLinerOptionsSection Component
 *
 * Renders form controls for poly liner moisture barrier options. 
 * The specification dropdown is conditionally shown based on the poly liner checkbox selection.
 *
 * @returns {JSX.Element} Poly liner options form section with conditional spec field
 */
export default function PolyLinerOptionsSection() {
  // Access form methods via context (no props needed for these)
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  // Watch poly liner checkbox to show/hide specification dropdown
  const polyLinerWatch = watch("polyLinerOptions.polyLiner");
  // Watch specification selection for styling (placeholder vs selected text)
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec");

  return (
    <div id="polyliner-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Poly Liner Options</h3>

      {/*
        Master poly liner toggle
        When checked, enables specification dropdown and triggers cost calculations
        When unchecked, resets specification and sets cost to -1 (disabled)
      */}
      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" {...register("polyLinerOptions.polyLiner")} data-testid="polyliner-check"
          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 ml-2 mr-4"
        />
        <span className="text-gray-700 flex items-center" /* wraps text and icon together*/>
          Poly Liner
          {/* Tooltip explaining poly liner purpose and benefits */}
          <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
            <svg data-testid="tip-icon" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              A poly liner is a plastic sheet placed under the concrete to help control moisture and prevent soil movement.
            </div>
          </span>
        </span>
      </label>
      {/*
        Conditional poly liner specification dropdown
        Only visible when poly liner checkbox is selected
        Specification affects cost calculations through useEffect in CalculatorForm
      */}
      <label>
        {polyLinerWatch && (
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1" data-testid="poly-spec">Poly Liner Spec</span>
            <div>
              <select
                {...register("polyLinerOptions.polyLinerSpec", { required: polyLinerWatch ? "Please select a specification." : false })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500
                  ${errors.polyLinerOptions?.polyLinerSpec ? "border-red-500" : "border-gray-300"}
                  ${
                    !polyLinerSpecWatch ? 'text-gray-500': 'text-gray-900'}
                `}
              >
                <option value="" disabled>
                  Select a specification
                </option>
                {/* Standard thickness for residential use */}
                <option value="10">10mm</option>
                {/* Heavy-duty thickness for commercial use */}
                <option value="15">15mm</option>
              </select>

              {/* Display validation error if specification not selected */}
              {errors.polyLinerOptions?.polyLinerSpec && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.polyLinerOptions.polyLinerSpec.message}
                </p>
              )}
          </div>
        </label>
        )}
      </label>
    </div>
  );
}