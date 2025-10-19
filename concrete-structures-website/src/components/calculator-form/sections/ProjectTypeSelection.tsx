/**
 * ProjectTypeSection - Component for selecting the type of concrete project
 *
 * This component renders a dropdown selection for different concrete project types.
 * The selected project type affects default values, thickness calculations, and cost parameters throughout the calculator form. When the project type changes, the form
 * is reset to appropriate default values via the parent CalculatorForm component.
 *
 * Available project types and their typical slab thicknesses:
 * - Path: 75mm (light foot traffic)
 * - Patio: 150mm (outdoor entertainment areas)
 * - Driveway - passenger vehicles: 150mm (standard vehicles)
 * - Driveway - commercial vehicles: 200mm (heavy vehicles)
 * - Garage slab - passenger vehicles: 150mm (car storage)
 * - Garage slab - commercial vehicles: 200mm (truck/commercial storage)
 * - Other: Custom specifications
 */

// sections/ProjectTypeSection.tsx (renamed for consistency; adjust if you prefer "Selection")
import { useFormContext } from '../contexts/FormContext'; // Adjust path if needed
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Adjust path if needed

/**
 * ProjectTypeSection Component
 *
 * Renders a styled dropdown for selecting concrete project types. 
 * This selection triggers form resets with appropriate default values and affects cost calculations.
 *
 * @returns {JSX.Element} Project type selection dropdown
 */
export default function ProjectTypeSection() {
  // Extract the register function from form context for field registration
  const { register } = useFormContext<DefaultValuesTemplate>();

  return (
    <div id="project-type" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <label className="block font-semibold text-gray-700 mb-2">Project Type*</label>
      {/*
        Project type dropdown - registered with React Hook Form
        Selection triggers useEffect in CalculatorForm to reset form with appropriate defaults
      */}
      <select {...register("projectType")} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500">
        {/* Light-duty applications - 75mm thickness */}
        <option value="Path">Path</option>

        {/* Medium-duty applications - 150mm thickness */}
        <option value="Patio">Patio</option>
        <option value="Driveway - passenger vehicles">Driveway - passenger vehicles</option>
        <option value="Garage slab - passenger vehicles">Garage slab - passenger vehicles</option>

        {/* Heavy-duty applications - 200mm thickness */}
        <option value="Driveway - commercial vehicles">Driveway - commercial vehicles</option>
        <option value="Garage slab - commercial vehicles">Garage slab - commercial vehicles</option>

        {/* Custom applications */}
        <option value="Other">Other</option>
      </select>
    </div>
  );
}