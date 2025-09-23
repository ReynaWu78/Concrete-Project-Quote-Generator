// sections/ProjectTypeSection.tsx (renamed for consistency; adjust if you prefer "Selection")
import { useFormContext } from '../contexts/FormContext'; // Adjust path if needed
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Adjust path if needed

export default function ProjectTypeSection() {
  const { register } = useFormContext<DefaultValuesTemplate>(); 

  return (
    <div id="project-type" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
      <label className="block font-semibold text-gray-700 mb-2">Project Type</label>
      <select {...register("projectType")} className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500">
        <option value="Path">Path</option>
        <option value="Patio">Patio</option>
        <option value="Driveway - passenger vehicles">Driveway - passenger vehicles</option>
        <option value="Driveway - commercial vehicles">Driveway - commercial vehicles</option>
        <option value="Garage slab - passenger vehicles">Garage slab - passenger vehicles</option>
        <option value="Garage slab - commercial vehicles">Garage slab - commercial vehicles</option>
        <option value="Other">Other</option>
      </select>
    </div>
  );
}