// src/components/calculator-form/sections/PolyLinerOptionsSection.tsx
import { useFormContext } from '@/components/calculator-form/contexts/FormContext'; // For accessing form methods (register, watch, etc.)
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Form type (adjust path if needed)

export default function PolyLinerOptionsSection() {
  // Access form methods via context (no props needed for these)
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  const polyLinerWatch = watch("polyLinerOptions.polyLiner");
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec");

  return (
    <div id="polyliner-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Poly Liner Options</h3>

      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" {...register("polyLinerOptions.polyLiner")}
          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-gray-700 flex items-center" /* wraps text and icon together*/>
          Poly Liner
          <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              A poly liner is a plastic sheet placed under the concrete to help control moisture and prevent soil movement.
            </div>
          </span>
        </span>
      </label>
      {/* Input Poly Liner Spec (Only appears on check) */}
      <label>
        {polyLinerWatch && (
          <label className="block mb-4">
            <span className="block text-sm font-medium text-gray-700 mb-1">Poly Liner Spec</span>
            <div>
              <select
                {...register("polyLinerOptions.polyLinerSpec", { required: "Please select a specification." })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 
                  ${errors.polyLinerOptions?.polyLinerSpec ? "border-red-500" : "border-gray-300"}
                  ${
                    !polyLinerSpecWatch ? 'text-gray-500': 'text-gray-900'}
                `}
              >
                <option value="" disabled>
                  Select a specification
                </option>
                <option value="10">10mm</option>
                <option value="15">15mm</option>
              </select>

              {/* Error message display remains the same */}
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