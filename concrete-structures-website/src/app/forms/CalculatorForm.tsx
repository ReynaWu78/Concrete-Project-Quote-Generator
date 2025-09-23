"use client"
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";
import jsPDF from 'jspdf'; // added for pdf generation
import 'jspdf-autotable'; // added for pdf generation
import DrawBoxPopup from "../drawing/popup";

import ProjectTypeSection from '@/components/calculator-form/sections/ProjectTypeSelection';
import ProjectGeometrySection from '@/components/calculator-form/sections/ProjectGeometrySection';
import CosmeticOptionsSection from '@/components/calculator-form/sections/CosmeticOptionsSection';
import PolyLinerOptionsSection from '@/components/calculator-form/sections/PolyLinerOptionsSection';
import SlabOptionsSection from '@/components/calculator-form/sections/SlabOptionsSection';
import FootingsOptionsSection from '@/components/calculator-form/sections/FootingsOptionsSection';
import CostsSection from '@/components/calculator-form/sections/CostsSection';

import { downloadReport } from '@/components/calculator-form/utils/pdfUtils';

import { FormProvider } from '@/components/calculator-form/contexts/FormContext';
import { costData } from '@/components/calculator-form/utils/constants';
import { shapeDimensionLabelsConfig } from '@/components/calculator-form/utils/constants';
import { shapeDimensionConfig } from '@/components/calculator-form/utils/constants';

/**
 * Renders a dynamic form for calculating the cost of concrete projects based on user-defined geometry and options.
 * It automatically adjusts fields based on selections, updates costs in real-time, and submits the final data to a backend API for calculation.
 */

export default function CalculatorForm() {
  // FIXED: Define formMethods as the full return from useForm (required for FormProvider and useFieldArray)
  const formMethods = useForm<DefaultValuesTemplate>({
    mode: 'onBlur',
    reValidateMode: "onChange",
  });

  // Destructure individual methods from formMethods (including 'control' for useFieldArray)
  const { register, watch, reset, setValue, control, getValues, formState: { errors } } = formMethods;

  const {
    fields: shapeFields,
    append: appendShape,
    remove: removeShape,
    replace: replaceShapes
  } = useFieldArray({
    control,  // Now control is defined and passed here
    name: "shapes",
  });

  const [backendTotal, setBackendTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState<any>(null);  //added for new PDF report download feature

   // Watches for form state changes to trigger effects
  const projectType = watch("projectType");
  const polyLinerWatch = watch("polyLinerOptions.polyLiner")
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec")
  const slabSteelWatch = watch("slabOptions.slabSteel")
  const footingsWatch = watch("footingsOptions.footingsRequired")
  const colouredConcreteWatch = watch("cosmeticOptions.colouredConcrete")
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish")
  const shapesWatch = watch("shapes");
  const slabConcreteSpecWatch = watch("slabOptions.concreteSpec");

  // Watch each shape's type so changing the select triggers the dimensions effect ---
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`)); // array of shape types

  const handleExport = () => {
    const data = getValues();
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "project-config.json";
    link.click();
  };

  /**
 * Handles the import of a project configuration from a JSON file.
 * Reads the file, parses it, and resets the form with the imported data.
 */
  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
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

          // --- MODIFICATION HERE ---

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

  /**
   * Reset the form to defaults whenever the project type changes.
   */
  useEffect(() => {
    if (projectType) reset(defaultValuesMap[projectType]);
  }, [projectType, reset]);

 // Automatically update poly liner costs when the user selects or changes spec.
  useEffect(() => {
   
    const isPolyLinerEnabled = getValues("polyLinerOptions.polyLiner");

    if (isPolyLinerEnabled) {
      const specValue = getValues("polyLinerOptions.polyLinerSpec");
      if (specValue === null || specValue === undefined) {
        setValue("polyLinerOptions.polyLinerSpec", "", { shouldTouch: true });
      }
      
      if (polyLinerSpecWatch == 10) {
        setValue("costs.polyLiner", costData.polyLiner10.cost);
        setValue("minimums.polyLiner", costData.polyLiner10.minimum);
      } else if (polyLinerSpecWatch == 15) {
        setValue("costs.polyLiner", costData.polyLiner15.cost);
        setValue("minimums.polyLiner", costData.polyLiner15.minimum);
      } else {
        setValue("costs.polyLiner", -1);
        setValue("minimums.polyLiner", -1);
      }
    } else {
      setValue("costs.polyLiner", -1);
      setValue("minimums.polyLiner", -1);
      setValue("polyLinerOptions.polyLinerSpec", "");
    }
  }, [projectType, polyLinerWatch, polyLinerSpecWatch, setValue, getValues]);

// Slab Steel & Bar Chairs Costing - Combined and fixed
  useEffect(() => {
    // getValues() reads the latest form state, which is crucial after a reset
    const currentSlabSteel = getValues("slabOptions.slabSteel");

    if (currentSlabSteel) {
      // Set costs for Slab Steel
      setValue("costs.slabSteel", costData.slabMesh.cost);
      setValue("minimums.slabSteel", costData.slabMesh.minimum);
      // Set costs for Bar Chairs
      setValue("costs.barChairs", costData.barChairs.cost);
      setValue("minimums.barChairs", costData.barChairs.minimum);
    } else {
      // Reset costs for both
      setValue("costs.slabSteel", -1);
      setValue("minimums.slabSteel", -1);
      setValue("costs.barChairs", -1);
      setValue("minimums.barChairs", -1);
    }
    // Re-run this logic when projectType changes OR when the checkbox is clicked
  }, [projectType, slabSteelWatch, setValue, getValues]);


  // Footings Steel & Concrete - Combined and fixed
  useEffect(() => {
    // getValues() reads the latest form state, which is crucial after a reset
    const currentFootings = getValues("footingsOptions.footingsRequired");

    if (currentFootings) {
      setValue("costs.footingsSteel", costData.footingsMesh.cost);
      setValue("minimums.footingsSteel", costData.footingsMesh.minimum);
      setValue("costs.footingsConcrete", costData.concreteFootings.cost);
      setValue("minimums.footingsConcrete", costData.concreteFootings.minimum);
    } else {
      setValue("costs.footingsSteel", -1);
      setValue("minimums.footingsSteel", -1);
      setValue("costs.footingsConcrete", -1);
      setValue("minimums.footingsConcrete", -1);
    }
    // Re-run this logic when projectType changes OR when the checkbox is clicked
  }, [projectType, footingsWatch, setValue, getValues]);

  // Footings Concrete Pump --> never changes

  // Coloured Concrete - Independent Effect
  useEffect(() => {
    console.log("colour")
    if (colouredConcreteWatch) {
        setValue("costs.slabConcreteColoured", costData.colouredConcrete.cost);
        setValue("minimums.slabConcreteColoured", costData.colouredConcrete.minimum);
    } else {
        setValue("costs.slabConcreteColoured", -1);
        setValue("minimums.slabConcreteColoured", -1);
    }
  }, [colouredConcreteWatch, setValue]);

  // Surface Finish - Independent Effect
  useEffect(() => {
    console.log("surface")
    const finishUnitCosts: Record<string, number> = {
        trowelled: costData.slabFinish.trowelled.cost,
        brushed: costData.slabFinish.brushed.cost,
        stamped: costData.slabFinish.stamped.cost,
        exposedAggregate: costData.slabFinish.exposedAggregate.cost,
    };

    const finishMinCosts: Record<string, number> = {
        trowelled: costData.slabFinish.trowelled.minimum,
        brushed: costData.slabFinish.brushed.minimum,
        stamped: costData.slabFinish.stamped.minimum,
        exposedAggregate: costData.slabFinish.exposedAggregate.minimum,
    };

    // Set costs based on the selected finish, or reset if the selection is invalid
    setValue("costs.slabConcreteFinish", finishUnitCosts[surfaceFinishWatch] ?? -1);
    setValue("minimums.slabConcreteFinish", finishMinCosts[surfaceFinishWatch] ?? -1);
    
  }, [surfaceFinishWatch, setValue]);


  // Resize dimensions whenever shapes array changes OR a shape's type changes
 useEffect(() => {
    if (shapesWatch) {
      shapesWatch.forEach((shape, index) => {
        // Prefer the watched shape type (in case the shape object hasn't updated yet)
        const shapeType = (shapeTypeWatch && shapeTypeWatch[index]) ?? shape.shape;
        const requiredDimensions = shapeDimensionConfig[shapeType] || 1;
        const currentDimensions = shape.dimensions?.length || 0;

        if (requiredDimensions !== currentDimensions) {
          // Create a new array with the correct number of dimension fields
          const newDimensions = Array.from({ length: requiredDimensions }, () => ({
            dimensionValue: null, // <-- CHANGE: Use null instead of 0
          }));
          // Use setValue to replace the old dimensions array with the new one
          setValue(`shapes.${index}.dimensions`, newDimensions);
        }
      });
    }
  }, [shapesWatch, shapeTypeWatch, setValue]);

  const onSubmit = async (data: any) => {
    setLoading(true);
    console.log(data); 
    // POST directly to your Payload collection endpoint
    const res = await fetch("/api/defaultValues", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(data),
    });

    const createdDoc = await res.json();
    const total = createdDoc?.doc.totalCost ?? null;

    setSubmittedData(createdDoc?.doc || createdDoc); //added for pdf report generation

    if (typeof total === "number") {
      setBackendTotal(total);
      // Add this line to update the form's state
      setValue('totalCost', total); 
    } else {
      setBackendTotal(null);
      // Also clear it in the form state if it's null
      setValue('totalCost', null);
    }

    setLoading(false);
  };

  return (
    <div className="flex">
    <form onSubmit={formMethods.handleSubmit(onSubmit)} className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-md">
      
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Concrete Structures</h1>
        <p className="text-gray-600 text-sm sm:text-base">
        Helping homeowners and contractors get quick and easy quotes for simple concrete structures.
        </p>
      </div>
      
      <FormProvider formMethods={formMethods}>
        <ProjectTypeSection />
        <ProjectGeometrySection 
          fields={shapeFields} 
          append={appendShape} 
          remove={removeShape} 
          shapeTypeWatch={shapeTypeWatch} 
        />
        <CosmeticOptionsSection />
        <PolyLinerOptionsSection />
        <SlabOptionsSection />
        <FootingsOptionsSection />
        <CostsSection />
      </FormProvider>

      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={loading} data-testid="calculator-submit"
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
        {loading ? "Calculating…" : "Submit"}
        </button>

        {submittedData && ( //added for pdf download
        <button
        type="button"
        onClick={() => downloadReport(submittedData)}
        className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400 transition-colors"
        >
        Download Report
        </button>
        )}
</div>

      {/* NEW: Read-only text field that displays the backend total returned by Payload */}
      <div className="mt-6">
        <label htmlFor="backend-total" className="block text-sm font-medium text-gray-700 mb-1">Total Cost</label>
        <input
          id="backend-total"
          type="text"
          readOnly
          value={backendTotal !== null ? String(backendTotal) : ""}
          className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-700 focus:ring-2 focus:ring-blue-500"
        />
      </div>

      <div className="flex items-center space-x-4 mt-4">
        <button
          type="button"
          onClick={handleExport}
          className="px-4 py-2 bg-green-600 text-white font-medium rounded-lg shadow hover:bg-green-700 transition-colors"
        >
          Export as JSON
        </button>

        {/* --- NEW UPLOAD BUTTON --- */}
        <button
          type="button"
          onClick={() => document.getElementById('json-upload')?.click()}
          className="px-4 py-2 bg-gray-600 text-white font-medium rounded-lg shadow hover:bg-gray-700 transition-colors"
        >
          Import from JSON
        </button>

        {/* --- HIDDEN FILE INPUT --- */}
        <input
          type="file"
          id="json-upload"
          accept=".json"
          onChange={handleImport}
          className="hidden" // Hides the default ugly input
        />
      </div>
    </form>
    </div>
  );
}