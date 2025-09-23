"use client"
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";
import jsPDF from 'jspdf'; // added for pdf generation
import 'jspdf-autotable'; // added for pdf generation
import DrawBoxPopup from "../drawing/popup";

/**
 * Configuration object defining how many dimensions each shape requires.
 * Used to dynamically generate the correct number of input fields for each shape type.
 */
const shapeDimensionConfig: Record<string, number> = {
  Square: 1,
  Rectangle: 2,
  Parallelogram: 3, // <-- changed from 2 to 3
  Trapezium: 5,     // <-- changed from 3 to 5
  Hexagon: 1,   // (e.g., side length for regular hexagon)
  Octagon: 1,   // (e.g., side length for regular octagon)
  Circle: 1,    // (radius)
};

/**  
 * Descriptive labels for specific shape sides
 * Shown as placeholders in dimension inputs for clarity
*/
const shapeDimensionLabelsConfig: Record<string, string[]> = {
  Square: ["Length side"],
  Rectangle: ["Length side 1", "Length side 2"],
  Parallelogram: ["Length horizontal side", "Length inclined side", "Vertical height"],
  Trapezium: ["Length long horizontal", "Length short horizontal", "Length long inclined side", "Length short inclined side", "Vertical height"],
  Hexagon: ["Length of any side"],
  Octagon: ["Length of any side"],
  Circle: ["Radius of circle"],
};

/**
 * Default unit costs and minimums for various concrete construction items and options.
 * Automatically populates cost fields based on user selections.
 */
const costData = {
  formwork: { unit: "$/lineal m", cost: 1.0, minimum: 50 },
  polyLiner10: { unit: "$/m2", cost: 2.0, minimum: 51 },
  polyLiner15: { unit: "$/m2", cost: 3.0, minimum: 52 },
  slabMesh: { unit: "$/m2", cost: 2.0, minimum: 53 },
  footingsMesh: { unit: "$/lineal m", cost: 5.0, minimum: 54 },
  barChairs: { unit: "$/m2", cost: 0.5, minimum: 55 },
  slabConcretePump: { unit: "$", cost: 1000.0, minimum: 1000 },
  footingsConcretePump: { unit: "$", cost: 500.0, minimum: 500 },
  concreteSlab: { unit: "$/m3", cost: 400.0, minimum: 57 },
  colouredConcrete: { unit: "$/m3", cost: 20.0, minimum: 20 },
  slabFinish: {
    trowelled: { unit: "$/m2", cost: 3.0, minimum: 35 },
    brushed: { unit: "$/m2", cost: 3.0, minimum: 59 },
    stamped: { unit: "$/m2", cost: 4.0, minimum: 60 },
    exposedAggregate: { unit: "$/m2", cost: 5.0, minimum: 61 },
  },
  concreteFootings: { unit: "$/m3", cost: 400.0, minimum: 58 },
};

/**
 * Renders a dynamic form for calculating the cost of concrete projects based on user-defined geometry and options.
 * It automatically adjusts fields based on selections, updates costs in real-time, and submits the final data to a backend API for calculation.
 */

export default function CalculatorForm() {
  const { register, handleSubmit, watch, reset, setValue, control, getValues, formState: { errors } } = useForm<DefaultValuesTemplate>({
    mode: 'onBlur',
    reValidateMode: "onChange",
  });

  const {
    fields: shapeFields,
    append: appendShape,
    remove: removeShape,
    replace: replaceShapes
  } = useFieldArray({
    control,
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

  // CONFIG OPTIONS FOR PDF REPORT
  const PDF_CONFIG = {
    MARGIN: 14,
    PAGE_WIDTH: 210,
    PAGE_HEIGHT: 297,
    
    // Colors from the design
    MAIN_HEADER_BG: '#2D3748', // Dark blue-gray
    MAIN_HEADER_TEXT: '#FFFFFF', // White
    SECTION_HEADER_TEXT: '#2D3748',
    LINE_COLOR: '#E2E8F0', // Light gray for separators
    LABEL_COLOR: '#718096', // Muted gray for small labels
    VALUE_COLOR: '#2D3748', // Dark text for values
    VALUE_RED: '#E53E3E', // Red for "No"
    VALUE_GREEN: '#38A169', // Green for "Yes"

    // Font Sizes
    H1_SIZE: 20,
    H2_SIZE: 14,
    BODY_SIZE: 11,
    LABEL_SIZE: 9,
    
    // Layout
    VALUE_X_POS: 100,
    LINE_SPACING: 7,
    SECTION_SPACING: 5,
  };

  class PdfWriter {
    doc: jsPDF;
    y: number;

    constructor() {
      this.doc = new jsPDF();
      this.y = 0; // Start at 0 because the main header has no top margin
    }

    checkPageBreak(spaceNeeded: number) {
      if (this.y + spaceNeeded > PDF_CONFIG.PAGE_HEIGHT - PDF_CONFIG.MARGIN) {
        this.doc.addPage();
        this.y = PDF_CONFIG.MARGIN;
      }
    }

    // Main dark header bar
    writeMainHeader(text: string) {
      const headerHeight = 25;
      this.doc.setFillColor(PDF_CONFIG.MAIN_HEADER_BG);
      this.doc.rect(0, 0, PDF_CONFIG.PAGE_WIDTH, headerHeight, 'F');

      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_CONFIG.H1_SIZE);
      this.doc.setTextColor(PDF_CONFIG.MAIN_HEADER_TEXT);
      this.doc.text(text, PDF_CONFIG.PAGE_WIDTH / 2, headerHeight / 2, { align: 'center', baseline: 'middle' });
      
      this.y = headerHeight + 15;
    }

    // Two-column "Project Type" and "Total Cost" section
    writeTopSummary(leftLabel: string, leftValue: string, rightLabel: string, rightValue: string) {
      this.checkPageBreak(20);
      const valueY = this.y + 5;
      
      // Left side
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_CONFIG.LABEL_SIZE);
      this.doc.setTextColor(PDF_CONFIG.LABEL_COLOR);
      this.doc.text(leftLabel, PDF_CONFIG.MARGIN, this.y);
      
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
      this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
      this.doc.text(leftValue, PDF_CONFIG.MARGIN, valueY);
      
      // Right side
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_CONFIG.LABEL_SIZE);
      this.doc.setTextColor(PDF_CONFIG.LABEL_COLOR);
      this.doc.text(rightLabel, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, this.y, { align: 'right' });
      
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
      this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
      this.doc.text(rightValue, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, valueY, { align: 'right' });
      
      this.y = valueY + 15;
    }

    // Section header with a line underneath
    writeSectionHeader(text: string) {
      this.checkPageBreak(15);
      this.doc.setFont('helvetica', 'bold');
      this.doc.setFontSize(PDF_CONFIG.H2_SIZE);
      this.doc.setTextColor(PDF_CONFIG.SECTION_HEADER_TEXT);
      this.doc.text(text, PDF_CONFIG.MARGIN, this.y);
      this.y += PDF_CONFIG.LINE_SPACING;

      this.doc.setDrawColor(PDF_CONFIG.LINE_COLOR);
      this.doc.line(PDF_CONFIG.MARGIN, this.y, PDF_CONFIG.PAGE_WIDTH - PDF_CONFIG.MARGIN, this.y);
      this.y += PDF_CONFIG.LINE_SPACING * 1.5;
    }

    // Key-value row with conditional coloring for "Yes"/"No"
    writeTwoColumnRow(label: string, value: string | number) {
      this.checkPageBreak(10);
      
      // Draw label
      this.doc.setFont('helvetica', 'normal');
      this.doc.setFontSize(PDF_CONFIG.BODY_SIZE);
      this.doc.setTextColor(PDF_CONFIG.VALUE_COLOR);
      this.doc.text(label, PDF_CONFIG.MARGIN, this.y);

      // --- Conditional Formatting for Value ---
      const valueStr = String(value);
      let valueColor = PDF_CONFIG.VALUE_COLOR;
      let valueFont = 'normal';

      if (valueStr.toLowerCase() === 'no') {
        valueColor = PDF_CONFIG.VALUE_RED;
        valueFont = 'bold';
      } else if (valueStr.toLowerCase() === 'yes') {
        valueColor = PDF_CONFIG.VALUE_GREEN;
        valueFont = 'bold';
      }
      
      this.doc.setFont('helvetica', valueFont);
      this.doc.setTextColor(valueColor);
      this.doc.text(valueStr, PDF_CONFIG.VALUE_X_POS, this.y);

      this.y += PDF_CONFIG.LINE_SPACING;
    }

    addSpacing(space: number) {
      this.y += space;
    }

    save(filename: string) {
      this.doc.save(filename);
    }
  }

  // Main Function

  const downloadReport = () => {
    if (!submittedData) return;

    const writer = new PdfWriter();

    writer.writeMainHeader('Concrete Project Report');

    writer.writeTopSummary(
      'Project Type',
      submittedData.projectType,
      'Total Cost',
      `$${submittedData.totalCost.toFixed(2)}`
    );

    // --- Shape Details ---
    writer.writeSectionHeader('Shape Details');
    submittedData.shapes.forEach((shape: any, i: number) => {
      const dims = shape.dimensions.map((d: any) => d.dimensionValue).join(' x ');
      writer.writeTwoColumnRow(`Shape #${i + 1}`, shape.shape);
      writer.writeTwoColumnRow('Dimensions (mm)', dims);
    });
    writer.addSpacing(10);

    // --- Cosmetic Options ---
    writer.writeSectionHeader('Cosmetic Options');
    writer.writeTwoColumnRow('Coloured Concrete', submittedData.cosmeticOptions.colouredConcrete ? 'Yes' : 'No');
    writer.writeTwoColumnRow('Surface Finish', submittedData.cosmeticOptions.surfaceFinish || 'None');
    writer.addSpacing(10);

    // --- Slab Options ---
    writer.writeSectionHeader('Slab Options');
    writer.writeTwoColumnRow('Thickness', `${submittedData.slabOptions.slabThickness} mm`);
    writer.writeTwoColumnRow('Steel Reinforcement', submittedData.slabOptions.slabSteel ? 'Yes' : 'No');
    writer.writeTwoColumnRow('Pump Required', submittedData.slabOptions.slabPump ? 'Yes' : 'No');
    writer.writeTwoColumnRow('Concrete Spec', submittedData.slabOptions.concreteSpec || 'N/A');
    writer.addSpacing(10);

    // --- Poly Liner Options ---
    if (submittedData.polyLinerOptions.polyLiner) {
      writer.writeSectionHeader('Poly Liner Options');
      writer.writeTwoColumnRow('Enabled', 'Yes');
      writer.writeTwoColumnRow('Spec', submittedData.polyLinerOptions.polyLinerSpec || 'N/A');
      writer.addSpacing(10);
    }

    // --- Footings Options ---
    if (submittedData.footingsOptions.footingsRequired) {
      writer.writeSectionHeader('Footings Options');
      writer.writeTwoColumnRow('Required', 'Yes');
      writer.writeTwoColumnRow('Width', `${submittedData.footingsOptions.footingsWidth} mm`);
      writer.writeTwoColumnRow('Depth', `${submittedData.footingsOptions.footingsDepth} mm`);
      writer.writeTwoColumnRow('Steel', submittedData.footingsOptions.footingsSteel ? 'Yes' : 'No');
      writer.writeTwoColumnRow('Pump', submittedData.footingsOptions.pumpRequired ? 'Yes' : 'No');
      writer.writeTwoColumnRow('Concrete Spec', submittedData.footingsOptions.concreteSpec || 'N/A');
    }

    writer.save('ProjectReport.pdf');
  };

  // Sidebar sections
  const sections = [
    { id: "project-type", label: "Project Type" },
    { id: "project-geometry", label: "Project Geometry" },
    { id: "cosmetic-options", label: "Cosmetic Options" },
    { id: "polyliner-options", label: "Poly Liner Options" },
    { id: "slab-options", label: "Slab Options" },
    { id: "footings-options", label: "Footings Options" },
    { id: "costs", label: "Costs" },
  ];

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="flex">
      {/* Sidebar */}
      <aside className="w-56 sticky top-6 h-fit max-h-screen p-5 bg-white rounded-2xl shadow-lg mr-8 border border-gray-100">
        <h2 className="font-semibold text-xl text-gray-800 mb-5 tracking-wide">
          Jump To
        </h2>
        <ul className="space-y-2">
          {sections.map((section) => (
            <li key={section.id}>
              <button
                onClick={() => scrollToSection(section.id)}
                className="w-full text-left px-3 py-2 rounded-lg text-gray-700 hover:bg-blue-50 hover:text-blue-700 font-medium transition-colors duration-200 ease-in-out"
              >
                {section.label}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-md">
      
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Concrete Structures</h1>
        <p className="text-gray-600 text-sm sm:text-base">
        Helping homeowners and contractors get quick and easy quotes for simple concrete structures.
        </p>
      </div>
      
      {/* Project Type */}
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

      {/* Shapes */}
      <div id="project-geometry" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="block font-semibold text-gray-700 mb-2">Project Geometry</h3>
        {shapeFields.map((field, index) => {
          const currentShapeType = watch(`shapes.${index}.shape`);
          return (
            <div key={field.id} className="border border-gray-300 p-4 mb-4 rounded-lg bg-white shadow-sm">
              <h4 className="font-medium text-gray-800 mb-3">Shape {index + 1}</h4>
              <DrawBoxPopup />
              <label className="block mb-3">
                <span className="flex items-center text-sm font-medium text-gray-700 mb-1">
                  Shape Type
                  {/* ---  ICON FOR SQUARE --- */}
                  {currentShapeType === 'Square' && (
                    <span className="ml-2 relative group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                      </svg>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <marker id="arrow-sq" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                            </marker>
                          </defs>
                          <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-sq);marker-end:url(#arrow-sq)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                          <rect x="50" y="50" width="100" height="100" className="shape" />
                          <line x1="50" y1="160" x2="150" y2="160" className="dim-line" />
                          <text x="100" y="175" className="label-text">Length side</text>
                        </svg>
                      </div>
                    </span>
                  )}
                  
                  {/* --- CONDITIONAL ICON FOR RECTANGLE --- */}
                  {currentShapeType === 'Rectangle' && (
                    <span className="ml-2 relative group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                      </svg>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <svg viewBox="0 0 250 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <marker id="arrow-rect" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                            </marker>
                          </defs>
                          <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-rect);marker-end:url(#arrow-rect)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                          <rect x="50" y="50" width="150" height="100" className="shape" />
                          <line x1="50" y1="160" x2="200" y2="160" className="dim-line" />
                          <text x="125" y="175" className="label-text">Length side 1</text>
                          <line x1="40" y1="50" x2="40" y2="150" className="dim-line" />
                          <text x="20" y="100" className="label-text" transform="rotate(-90, 20, 100)">Length side 2</text>
                        </svg>
                      </div>
                    </span>
                  )}

                  {/* --- CONDITIONAL ICON FOR CIRCLE --- */}
                  {currentShapeType === 'Circle' && (
                    <span className="ml-2 relative group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                      </svg>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                          <defs>
                            <marker id="arrow-circ" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                              <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                            </marker>
                          </defs>
                          <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-end:url(#arrow-circ)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                          <circle cx="100" cy="100" r="70" className="shape" />
                          {/* Radius line from center to edge */}
                          <line x1="100" y1="100" x2="170" y2="100" className="dim-line" />
                          <text x="135" y="90" className="label-text">Radius</text>
                        </svg>
                      </div>
                    </span>
                  )}

                  {/* ---  ICON FOR PARALLELOGRAM --- */}
                  {currentShapeType === 'Parallelogram' && (
                    <span className="ml-2 relative group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                      </svg>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-64 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <svg viewBox="30 0 320 170" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                          <defs><marker id="arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" /></marker></defs>
                          <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow);marker-end:url(#arrow)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                          <polygon className="shape" points="70,140 270,140 300,40 100,40" />
                         <line x1="100" y1="140" x2="100" y2="40" class="dim-line" />
                          <text x="80" y="90" dy="35" class="label-text" transform="rotate(-90, 80, 90)"> Vertical height </text>
                          <text x="170" y="155" className="label-text">Length horizontal side</text>
                         <text x="285" y="90" dy="15" class="label-text" transform="rotate(-73.3, 285, 90)"> Length inclined side</text>
                        </svg>
                      </div>
                    </span>
                  )}

                  {/* --- CONDITIONAL ICON FOR TRAPEZIUM --- */}
                  {currentShapeType === 'Trapezium' && (
                    <span className="ml-2 relative group">
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                      </svg>
                      <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                        <svg viewBox="15 0 400 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                          <defs><marker id="arrow-trap" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" /></marker></defs>
                          <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-trap);marker-end:url(#arrow-trap)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                          <polygon className="shape" points="50,150 380,150 320,50 100,50" />
                          <line x1="100" y1="150" x2="100" y2="50" className="dim-line" />
                          <text x="70" y="100" dy="45" className="label-text" transform="rotate(-90, 70, 100)">Vertical height</text>
                          <text x="215" y="165" className="label-text">Length long horizontal</text>
                          <text x="210" y="40" className="label-text">Length short horizontal</text>
                          <text x="60" y="100" className="label-text" transform="rotate(295, 60, 100)">Length short inclined side</text>
                          <text x="365" y="100" className="label-text" transform="rotate(60, 365, 100)">Length long inclined side</text>
                        </svg>
                      </div>
                    </span>
                  )}

                  {/* --- CONDITIONAL ICON FOR HEXAGON --- */}
                  {currentShapeType === 'Hexagon' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="0 0 250 250" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <marker id="arrow-hex" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                          </marker>
                        </defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-hex);marker-end:url(#arrow-hex)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        {/* Regular hexagon with flat top/bottom */}
                        <polygon className="shape" points="205,125 165,194 85,194 45,125 85,56 165,56" />
                        <line x1="85" y1="204" x2="165" y2="204" className="dim-line" />
                        <text x="125" y="219" className="label-text">Length of any side</text>
                      </svg>
                    </div>
                  </span>
                )}

                {/* --- CONDITIONAL ICON FOR OCTAGON --- */}
                {currentShapeType === 'Octagon' && (
                  <span className="ml-2 relative group">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                    </svg>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-72 p-2 bg-white border border-gray-300 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                      <svg viewBox="0 0 200 200" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
                        <defs>
                          <marker id="arrow-oct" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#4a5568" />
                          </marker>
                        </defs>
                        <style>{`.shape{fill:#e2e8f0;stroke:#4a5568;stroke-width:2}.dim-line{stroke:#718096;stroke-width:1.5;stroke-dasharray:4 2;marker-start:url(#arrow-oct);marker-end:url(#arrow-oct)}.label-text{font-size:12px;font-family:sans-serif;fill:#2d3748;text-anchor:middle}`}</style>
                        <polygon className="shape" points="75,25 125,25 175,75 175,125 125,175 75,175 25,125 25,75" />
                        <line x1="75" y1="15" x2="125" y2="15" className="dim-line" />
                        <text x="100" y="8" className="label-text">Length of any side</text>
                      </svg>
                    </div>
                  </span>
                )}

                </span>
                <select data-testid={`shape-${index}-select`} {...register(`shapes.${index}.shape`, { required: "Please select a shape." })}
                  className={`
                    w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500
                    ${!currentShapeType ? "text-gray-500" : "text-gray-900"}
                    ${errors.shapes?.[index]?.shape ? "border-red-500" : "border-gray-300"}
                  `}
                >
                  <option value="" disabled>Select a shape</option>
                  <option value="Square">Square</option>
                  <option value="Rectangle">Rectangle</option>
                  <option value="Circle">Circle</option>
                  <option value="Parallelogram">Parallelogram</option>
                  <option value="Trapezium">Trapezium</option>
                  <option value="Hexagon">Hexagon</option>
                  <option value="Octagon">Octagon</option>
                </select>

                {errors.shapes?.[index]?.shape && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.shapes[index]?.shape?.message}
                  </p>
                )}

              </label>

              {/* Dynamic Dimensions Inputs */}
              <div className="mb-3">
                <span className="block text-sm font-medium text-gray-700 mb-2">Dimensions (mm)</span>
                <div className="space-y-2" data-testid={`shape-${index}-dimensions`} /* added testid to test validation */> 
                  {getValues(`shapes.${index}.dimensions`)?.map((dim, dimIndex) => {
                    const currentShapeType = getValues(`shapes.${index}.shape`);
                    const dimensionLabel = shapeDimensionLabelsConfig[currentShapeType]?.[dimIndex] || `Dimension ${dimIndex + 1}`;
                    const inputId = `shapes.${index}.dimensions.${dimIndex}`;
                    return (
                      <div key={dimIndex}>
                        <input
                          id={inputId}
                          type="number"
                          step="any"
                          placeholder={dimensionLabel}

                          // Validation rules to the register function.
                          {...register(`shapes.${index}.dimensions.${dimIndex}.dimensionValue`, {
                            required: "This field cannot be empty.",
                            min: {
                              value: 0.0001,
                              message: "Dimension must be a positive number.",
                            },
                          })}
                          className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                            errors.shapes?.[index]?.dimensions?.[dimIndex]?.dimensionValue
                              ? "border-red-500"
                              : "border-gray-300"
                          }`}
                        />
                        {/* This block will only render if there is a validation error for this specific input. */}
                        {errors.shapes?.[index]?.dimensions?.[dimIndex]?.dimensionValue && (
                          <p className="text-red-500 text-xs mt-1">
                            {errors.shapes[index]?.dimensions?.[dimIndex]?.dimensionValue?.message}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Remove Shape Button */}
              {shapeFields.length > 1 && (
                <button type="button" onClick={() => removeShape(index)} style={{ marginTop: '10px' }}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg transition">
                  Remove Shape
                </button>
              )}
            </div>
          )
        })}

        {/* Add Shape Button */}
        {shapeFields.length < 2 && (
          <button type="button" onClick={() => appendShape({ shape: null, dimensions: [{ dimensionValue: null }], })} className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            + Add Another Shape
          </button>
        )}
      </div>

      {/* Cosmetic Options */}
      <div id="cosmetic-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="font-semibold text-gray-700 text-lg mb-4">Cosmetic Options</h3>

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
            {/* Tooltip Icon... */}
            <span className="ml-2 relative group">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
              </svg>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                Choose the surface finish of the concrete. Options affect texture and appearance.
              </div>
            </span>
          </span>
          
          <select data-testid="surface-finish-select"
            {...register("cosmeticOptions.surfaceFinish", { required: "Please select a surface finish." })}
            className={`w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 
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
              {errors.cosmeticOptions.surfaceFinish.message}
            </p>
          )}

          <br></br>
        </label>
      </div>


      {/* Polyliner Options */}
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

      {/* Slab Options */}
      <div id="slab-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="font-semibold text-gray-700 text-lg mb-4">Slab Options</h3>

        <label className="flex items-center gap-2 mb-4 cursor-pointer">
          <input type="checkbox" {...register("slabOptions.slabPump")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500" />
          <span className="text-gray-700 flex items-center" /* wraps text and icon together*/>
            Slab - Pump Required
            <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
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

      {/* Footings options */}
      <div id="footings-options" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="font-semibold text-gray-700 text-lg mb-4 flex items-center" /* wraps text and icon together*/>
            Footings Options
            <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
              </svg>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                A footing is used to distribute weight evenly across the entire structure.
              </div>
            </span>
          </h3>
        {/* Always visible checkbox */}
        <label className="flex items-center gap-2 mb-4 cursor-pointer">
          <input type="checkbox" {...register("footingsOptions.footingsRequired")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"/>
          <span className="text-gray-700">Footings Required</span>
        </label>
        <br />

        {/* Conditionally render the rest */}
        {footingsWatch && (
            <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register("footingsOptions.pumpRequired")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"/>
              <span className="text-gray-700 font-medium">Footings - Pump Required</span>
                <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                </svg>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  A concrete pump delivers concrete via a hose to the exact location. Often required in large-scale projects and difficult to access areas.
                </div>
              </span>
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-700 mb-1">Footings Width (mm)</span>
               <input
                type="number"
                step="any"
                // Validation
                {...register("footingsOptions.footingsWidth", {
                  required: "This field cannot be empty.",
                  min: {
                    value: 0.0001,
                    message: "Width must be a positive number.",
                  },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.footingsOptions?.footingsWidth
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {errors.footingsOptions?.footingsWidth && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.footingsOptions.footingsWidth.message}
                </p>
              )}
            </label>

            <label className="block">
              <span className="block text-sm font-medium text-gray-700 mb-1">Footings Depth (mm)</span>
             <input
                type="number"
                step="any"
                {...register("footingsOptions.footingsDepth", {
                  valueAsNumber: true,
                  required: "This field cannot be empty.",
                  min: {
                    value: 0.0001,
                    message: "Depth must be a positive number.",
                  },
                })}
                className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                  errors.footingsOptions?.footingsDepth
                    ? "border-red-500"
                    : "border-gray-300"
                }`}
              />
              {errors.footingsOptions?.footingsDepth && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.footingsOptions.footingsDepth.message}
                </p>
              )}
            </label>

            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" {...register("footingsOptions.footingsSteel")} className="w-5 h-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"/>
              <span className="text-gray-700 font-medium">Footings Steel (Trench Mesh)</span>
              <span className="ml-2 relative group" /*anchors the tooltip to the icon*/>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400 cursor-pointer" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"/>
                </svg>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-56 p-2 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  Trench mesh is used to reinforce the concrete footings.
                </div>
              </span>
            </label>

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
                  
                  {/* Selectable options */}
                  <option value="N25">N25</option>
                  <option value="N32">N32</option>
                </select>

        
              </label>
            </label>
            <br />
          </div>
        )}
      </div>

      <div id="costs" className="bg-gray-50 p-4 rounded-lg shadow-sm mb-6">
        <h3 className="font-semibold text-gray-700 text-lg mb-4">Costs</h3>
        
        <div className="grid grid-cols-4 gap-x-4 gap-y-3 items-start"> 
          {/* Headers */}
          <span className="font-semibold text-gray-700">Item</span>
          <span className="font-semibold text-gray-700">Unit</span>
          <span className="font-semibold text-gray-700">Unit Cost ($)</span>
          <span className="font-semibold text-gray-700">Minimum Cost ($)</span>
          
          {/* --- Row for Formwork --- */}
          <label className="text-gray-700 self-center">Formwork</label>
          <span className="text-sm text-gray-600 self-center">$/lineal m</span>
          <div>
            <input
              type="number"
              step="any"
              {...register("costs.formwork", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.costs?.formwork ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.costs?.formwork && (
              <p className="text-red-500 text-xs mt-1">
                {errors.costs.formwork.message}
              </p>
            )}
          </div>
          <div>
            <input
              type="number"
              step="any"
              {...register("minimums.formwork", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.minimums?.formwork ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.minimums?.formwork && (
              <p className="text-red-500 text-xs mt-1">
                {errors.minimums.formwork.message}
              </p>
            )}
          </div>

          {/* --- Row for Poly Liner --- */}
          {polyLinerWatch && (
            <>
              <label className="text-gray-700 self-center">Poly Liner</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.polyLiner", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.polyLiner ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.polyLiner && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.polyLiner.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.polyLiner", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.polyLiner ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.polyLiner && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.polyLiner.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Slab Steel --- */}
          {slabSteelWatch && (
            <>
              <label className="text-gray-700 self-center">Slab Steel</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.slabSteel", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.slabSteel ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.slabSteel && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.slabSteel.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.slabSteel", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.slabSteel ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.slabSteel && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.slabSteel.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Footings Steel --- */}
          {footingsWatch && (
            <>
              <label className="text-gray-700 self-center">Footings Steel</label>
              <span className="text-sm text-gray-600 self-center">$/lineal m</span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.footingsSteel", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.footingsSteel ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.footingsSteel && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.footingsSteel.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.footingsSteel", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.footingsSteel ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.footingsSteel && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.footingsSteel.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Bar Chairs --- */}
          {slabSteelWatch && (
            <>
              <label className="text-gray-700 self-center">Bar Chairs</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.barChairs", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.barChairs ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.barChairs && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.barChairs.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.barChairs", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.barChairs ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.barChairs && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.barChairs.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Slab Concrete --- */}
          <label className="text-gray-700 self-center">Slab Concrete</label>
          <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
          <div>
            <input
              type="number"
              step="any"
              {...register("costs.slabConcrete", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.costs?.slabConcrete ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.costs?.slabConcrete && (
              <p className="text-red-500 text-xs mt-1">
                {errors.costs.slabConcrete.message}
              </p>
            )}
          </div>
          <div>
            <input
              type="number"
              step="any"
              {...register("minimums.slabConcrete", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.minimums?.slabConcrete ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.minimums?.slabConcrete && (
              <p className="text-red-500 text-xs mt-1">
                {errors.minimums.slabConcrete.message}
              </p>
            )}
          </div>

          {/* --- Row for Slab Concrete Pump --- */}
          <label className="text-gray-700 self-center">Slab Concrete Pump</label>
          <span className="text-sm text-gray-600 self-center">$</span>
          <div>
            <input
              type="number"
              step="any"
              {...register("costs.slabConcretePump", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.costs?.slabConcretePump ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.costs?.slabConcretePump && (
              <p className="text-red-500 text-xs mt-1">
                {errors.costs.slabConcretePump.message}
              </p>
            )}
          </div>
          <div>
            <input
              type="number"
              step="any"
              {...register("minimums.slabConcretePump", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.minimums?.slabConcretePump ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.minimums?.slabConcretePump && (
              <p className="text-red-500 text-xs mt-1">
                {errors.minimums.slabConcretePump.message}
              </p>
            )}
          </div>

          {/* --- Row for Footings Concrete --- */}
          {footingsWatch && (
            <>
              <label className="text-gray-700 self-center">Footings Concrete</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.footingsConcrete", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.footingsConcrete ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.footingsConcrete && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.footingsConcrete.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.footingsConcrete", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.footingsConcrete ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.footingsConcrete && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.footingsConcrete.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Footings Concrete Pump --- */}
          <label className="text-gray-700 self-center">Footings Concrete Pump</label>
          <span className="text-sm text-gray-600 self-center">$</span>
          <div>
            <input
              type="number"
              step="any"
              {...register("costs.footingsConcretePump", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.costs?.footingsConcretePump ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.costs?.footingsConcretePump && (
              <p className="text-red-500 text-xs mt-1">
                {errors.costs.footingsConcretePump.message}
              </p>
            )}
          </div>
          <div>
            <input
              type="number"
              step="any"
              {...register("minimums.footingsConcretePump", {
                required: "This field cannot be empty.",
                min: { value: 0, message: "Cost must be a postive number." },
              })}
              className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                errors.minimums?.footingsConcretePump ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.minimums?.footingsConcretePump && (
              <p className="text-red-500 text-xs mt-1">
                {errors.minimums.footingsConcretePump.message}
              </p>
            )}
          </div>

          {/* --- Row for Coloured Concrete --- */}
          {colouredConcreteWatch && (
            <>
              <label className="text-gray-700 self-center">Coloured Concrete</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>3</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.slabConcreteColoured", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.slabConcreteColoured ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.slabConcreteColoured && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.slabConcreteColoured.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.slabConcreteColoured", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.slabConcreteColoured ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.slabConcreteColoured && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.slabConcreteColoured.message}
                  </p>
                )}
              </div>
            </>
          )}

          {/* --- Row for Surface Finish --- */}
          {surfaceFinishWatch && (
            <>
              <label className="text-gray-700 self-center">Surface Finish</label>
              <span className="text-sm text-gray-600 self-center">$/m<sup>2</sup></span>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("costs.slabConcreteFinish", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.costs?.slabConcreteFinish ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.costs?.slabConcreteFinish && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.costs.slabConcreteFinish.message}
                  </p>
                )}
              </div>
              <div>
                <input
                  type="number"
                  step="any"
                  {...register("minimums.slabConcreteFinish", {
                    required: "This field cannot be empty.",
                    min: { value: 0, message: "Cost must be a postive number." },
                  })}
                  className={`w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 ${
                    errors.minimums?.slabConcreteFinish ? "border-red-500" : "border-gray-300"
                  }`}
                />
                {errors.minimums?.slabConcreteFinish && (
                  <p className="text-red-500 text-xs mt-1">
                    {errors.minimums.slabConcreteFinish.message}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button type="submit" disabled={loading} data-testid="calculator-submit"
          className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg shadow hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
        {loading ? "Calculating…" : "Submit"}
        </button>

        {submittedData && ( //added for pdf download
        <button
        type="button"
        onClick={downloadReport}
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