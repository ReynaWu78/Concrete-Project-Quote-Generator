"use client";

/**
 * CosmeticOptionsSection - For selecting aesthetic concrete options
 */

import { useFormContext } from '@/components/calculator-form/contexts/FormContext';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values';

export default function CosmeticOptionSection() {
  
  const { register, watch, errors } = useFormContext<DefaultValuesTemplate>();

  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish");

  return (
    <div id="cosmetic-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Cosmetic Options</h3>

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          {...register("cosmeticOptions.colouredConcrete")}
          className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500 ml-2 mr-4"
        />
        <span className="text-gray-700">Coloured Concrete</span>
      </label>

      <label className="block">
        <span className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
          Surface Finish*
          <span className="ml-2 relative group">
            <svg data-testid="tip-icon" xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              Choose the surface finish of the concrete. Options affect texture and appearance.
            </div>
          </span>
        </span>

        <select
          data-testid="surface-finish-select"
          {...register("cosmeticOptions.surfaceFinish", { required: "Please select a surface finish." })}
          defaultValue=""  // important: start empty so required rule can fire
          aria-invalid={!!errors.cosmeticOptions?.surfaceFinish || undefined}
          className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500
            ${errors.cosmeticOptions?.surfaceFinish ? "border-red-500" : "border-gray-300"}
            ${!surfaceFinishWatch ? "text-gray-500" : "text-gray-900"}
          `}
        >
          <option value="" disabled>Select a finish</option>
          <option value="trowelled">Trowelled</option>
          <option value="brushed">Brushed</option>
          <option value="stamped">Stamped</option>
          <option value="exposedAggregate">Exposed Aggregate</option>
        </select>

        {errors.cosmeticOptions?.surfaceFinish && (
          <p className="text-red-500 text-xs mt-1">
            {String(errors.cosmeticOptions.surfaceFinish.message)}
          </p>
        )}
        <br />
      </label>
    </div>
  );
}
