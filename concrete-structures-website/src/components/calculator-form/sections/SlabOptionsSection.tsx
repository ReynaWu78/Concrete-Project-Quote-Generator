import { useFormContext } from '@/components/calculator-form/contexts/FormContext';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; 

export default function SlabOptionsSection() {
  const { register, errors } = useFormContext<DefaultValuesTemplate>();

  return (
    <div id="slab-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <h3 className="font-semibold text-gray-700 text-lg mb-4">Slab Options</h3>

      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" {...register("slabOptions.slabPump")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500" />
        <span className="text-gray-700 flex items-center">
          Slab - Pump Required
          <span className="ml-2 relative group">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
            </svg>
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
              A concrete pump delivers concrete via a hose to the exact location. Often required in large-scale projects and difficult to access areas.
            </div>
          </span>
        </span>
      </label>

      <label className="block mb-4">
        <span className="block text-sm font-medium text-gray-700 mb-1">Slab Thickness (mm)</span>  
        <input
          type="number"
          step="any"
          // Validation rules.
          {...register("slabOptions.slabThickness", {
            required: "This field cannot be empty.",
            min: {
              value: 0.0001,
              message: "Thickness must be a positive number.",
            },
          })}
          className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
            errors.slabOptions?.slabThickness
              ? "border-red-500"
              : "border-gray-300"
          }`}
        />
        {errors.slabOptions?.slabThickness && (
          <p className="text-red-500 text-xs mt-1">
            {errors.slabOptions.slabThickness.message}
          </p>
        )}
      </label>
      <label className="flex items-center gap-2 mb-4 cursor-pointer">
        <input type="checkbox" {...register("slabOptions.slabSteel")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"/>
        <span className="text-gray-700">Slab Steel</span>
      </label>

      <label className="block mb-0">
        {/* Slab Concrete Spec Dropdown */}
        <label className="block mb-0">
          <span className="block text-sm font-medium text-gray-700 mb-1">Slab Concrete Spec</span>
          <select
            {...register("slabOptions.concreteSpec", { required: "Please select a concrete specification." })}
            className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 
              ${errors.slabOptions?.concreteSpec ? "border-red-500" : "border-gray-300"}
            `}
          >
            <option value="N25">N25</option>
            <option value="N32">N32</option>
          </select>

        </label>
      </label>
    </div>
  );
}