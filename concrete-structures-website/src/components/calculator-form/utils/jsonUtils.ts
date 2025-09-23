import { UseFormGetValues, UseFormReset, UseFormSetValue } from 'react-hook-form';
import { DefaultValuesTemplate } from '@/app/forms/RHF-default-values'; // Adjust import as needed

// Note: Since these functions depend on react-hook-form methods, we pass them as parameters.
// Also, assuming replaceShapes is from useFieldArray, and setBackendTotal is a state setter.

export const exportConfig = (getValues: UseFormGetValues<DefaultValuesTemplate>) => {
  const data = getValues();
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(data, null, 2)
  )}`;
  const link = document.createElement("a");
  link.href = jsonString;
  link.download = "project-config.json";
  link.click();
};

export const importConfig = (
  event: React.ChangeEvent<HTMLInputElement>,
  reset: UseFormReset<DefaultValuesTemplate>,
  replaceShapes: (shapes: any[]) => void, // Type this based on your useFieldArray replace method
  setBackendTotal: (total: number | null) => void
) => {
  const file = event.target.files?.[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();

  reader.onload = (e) => {
    const text = e.target?.result;
    if (typeof text === 'string') {
      try {
        const data = JSON.parse(text);

        // 1. Separate the shapes array from the rest of the form data
        const { shapes, ...restOfData } = data;

        // 2. Use reset for all the simple fields.
        // This will correctly update everything EXCEPT the project geometry.
        reset(restOfData);

        // 3. Use the 'replace' method for the shapes field array.
        // This tells useFieldArray to rebuild its state with the new data.
        if (shapes && Array.isArray(shapes)) {
          replaceShapes(shapes);
        }

        // 4. Update the totalCost display state as before
        if (data.totalCost !== undefined) {
          setBackendTotal(data.totalCost);
        } else {
          setBackendTotal(null);
        }

        event.target.value = '';

      } catch (error) {
        console.error("Error parsing JSON file:", error);
        alert("There was an error reading the JSON file. Please ensure it's correctly formatted.");
      }
    }
  };

  reader.readAsText(file);
};