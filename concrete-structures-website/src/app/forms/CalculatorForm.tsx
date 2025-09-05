"use client"
import { useEffect, useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { defaultValuesMap, DefaultValuesTemplate } from "@/app/forms/RHF-default-values";

// A config object to define how many dimensions each shape needs
const shapeDimensionConfig: Record<string, number> = {
  Square: 1,
  Rectangle: 2,
  Parallelogram: 3, // <-- changed from 2 to 3
  Trapezium: 5,     // <-- changed from 3 to 5
  Hexagon: 1,   // (e.g., side length for regular hexagon)
  Octagon: 1,   // (e.g., side length for regular octagon)
  Circle: 1,    // (radius)
};

// Descriptive messages for specific shape sides
const shapeDimensionLabelsConfig: Record<string, string[]> = {
  Square: ["Length side"],
  Rectangle: ["Length side 1", "Length side 2"],
  Parallelogram: ["Length horizontal side", "Length inclined side", "Vertical height"],
  Trapezium: ["Length long horizontal", "Length short horizontal", "Length long inclined side", "Length short inclined side", "Vertical height"],
  Hexagon: ["Length of any side"],
  Octagon: ["Length of any side"],
  Circle: ["Radius of circle"],
};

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

export default function CalculatorForm() {
  const { register, handleSubmit, watch, reset, setValue, control, getValues } = useForm<DefaultValuesTemplate>({
    defaultValues: defaultValuesMap["Path"], // initial defaults
  });

  const { fields: shapeFields, append: appendShape, remove: removeShape } = useFieldArray({
    control,
    name: "shapes",
  });

  const [backendTotal, setBackendTotal] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Watches
  const projectType = watch("projectType");
  const polyLinerWatch = watch("polyLinerOptions.polyLiner")
  const polyLinerSpecWatch = watch("polyLinerOptions.polyLinerSpec")
  const slabSteelWatch = watch("slabOptions.slabSteel")
  const footingsWatch = watch("footingsOptions.footingsRequired")
  const colouredConcreteWatch = watch("cosmeticOptions.colouredConcrete")
  const surfaceFinishWatch = watch("cosmeticOptions.surfaceFinish")
  const shapesWatch = watch("shapes");

  // Watch each shape's type so changing the select triggers the dimensions effect ---
  const shapeTypeWatch = watch(shapeFields.map((_, i) => `shapes.${i}.shape`)); // array of shape types

  // When projectType changes, update form defaults
  useEffect(() => {
    if (projectType) reset(defaultValuesMap[projectType]);
  }, [projectType, reset]);

// PolyLine Costing
  useEffect(() => {
    // Use getValues() to read the immediate state after a potential reset
    const isPolyLinerEnabled = getValues("polyLinerOptions.polyLiner");
    const specValue = getValues("polyLinerOptions.polyLinerSpec");

    if (isPolyLinerEnabled) {
      if (specValue == 10) {
        setValue("costs.polyLiner", costData.polyLiner10.cost)
        setValue("minimums.polyLiner", costData.polyLiner10.minimum)
      } else {
        setValue("costs.polyLiner", costData.polyLiner15.cost)
        setValue("minimums.polyLiner", costData.polyLiner15.minimum)
      }
    } else {
      setValue("costs.polyLiner", -1)
      setValue("minimums.polyLiner", -1)
    }
    // Add projectType to the dependency array to trigger this effect on form reset.
    // Keep the watch variables to also trigger on direct user interaction.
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
        // prefer the watched shape type (in case the shape object hasn't updated yet)
        const shapeType = (shapeTypeWatch && shapeTypeWatch[index]) ?? shape.shape;
        const requiredDimensions = shapeDimensionConfig[shapeType] || 1;
        const currentDimensions = shape.dimensions?.length || 0;

        if (requiredDimensions !== currentDimensions) {
          // Create a new array with the correct number of dimension fields
          const newDimensions = Array.from({ length: requiredDimensions }, () => ({
            dimensionValue: 0,
          }));
          // Use setValue to replace the old dimensions array with the new one
          setValue(`shapes.${index}.dimensions`, newDimensions);
        }
      });
    }
  }, [shapesWatch, shapeTypeWatch, setValue]); // <-- now depends on shapeTypeWatch too

  const onSubmit = async (data: any) => {
    setLoading(true);

    console.log(data);

    // POST directly to your Payload collection endpoint (you said this already works)
    const res = await fetch("/api/defaultValues", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    const createdDoc = await res.json();

    // Payload should add totalCost in your beforeChange hook; check common locations
    const total = createdDoc?.doc.totalCost ?? null;

    if (typeof total === "number") {
      setBackendTotal(total);
    } else {
      setBackendTotal(null);
    }

    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="form">
      {/* Project Type */}
      <div>
        <label>Project Type</label>{' '}
        <select {...register("projectType")}>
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
      <div>
        <hr />
        <h3>Project Geometry</h3>
        {shapeFields.map((field, index) => (
          <div key={field.id} style={{ border: '1px solid #ccc', padding: '1rem', marginBottom: '1rem', borderRadius: '8px' }}>
            <h4>Shape {index + 1}</h4>
            
            {/* Shape Type Selector */}
            <label>
              Shape Type{' '}
              <select {...register(`shapes.${index}.shape`)}>
                <option value="Square">Square</option>
                <option value="Rectangle">Rectangle</option>
                <option value="Circle">Circle</option>
                <option value="Parallelogram">Parallelogram</option>
                <option value="Trapezium">Trapezium</option>
                <option value="Hexagon">Hexagon</option>
                <option value="Octagon">Octagon</option>
              </select>
            </label>
            <br /><br />

            {/* Dynamic Dimensions Inputs */}
            <div>
              <label>Dimensions (mm)</label>
              {/* Nested mapping for dimensions */}
              {getValues(`shapes.${index}.dimensions`)?.map((dim, dimIndex) => {
                const currentShapeType = getValues(`shapes.${index}.shape`);
                const dimensionLabel = shapeDimensionLabelsConfig[currentShapeType]?.[dimIndex] || `Dimension ${dimIndex + 1}`;
                return (
                  <div key={dimIndex} style={{ marginTop: '5px' }}>
                    <label>
                      {dimensionLabel}:{' '}
                      <input
                        type="number"
                        step="any"
                        placeholder={dimensionLabel}
                        {...register(`shapes.${index}.dimensions.${dimIndex}.dimensionValue`, {
                            valueAsNumber: true,
                        })}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
            

            {/* Remove Shape Button */}
            {shapeFields.length > 1 && (
              <button type="button" onClick={() => removeShape(index)} style={{ marginTop: '10px' }}>
                Remove Shape
              </button>
            )}
          </div>
        ))}

        {/* Add Shape Button */}
        {shapeFields.length < 2 && (
          <button
            type="button"
            onClick={() =>
              appendShape({
                shape: 'Square',
                dimensions: [{ dimensionValue: 0 }],
              })
            }
          >
            + Add Another Shape
          </button>
        )}
        <hr />
      </div>

      {/* Cosmetic Options */}
      <div>
        <label>
          <input type="checkbox" {...register("cosmeticOptions.colouredConcrete")} />
          Coloured Concrete
          <br></br>
        </label>

        <label>
          Surface Finish{' '}
          <select {...register("cosmeticOptions.surfaceFinish")}>
            <option value="trowelled">Trowelled</option>
            <option value="brushed">Brushed</option>
            <option value="stamped">Stamped</option>
            <option value="exposedAggregate">Exposed Aggregate</option>
          </select>
          <br></br>
        </label>

      </div>

      {/* Polyliner options */}
      <div>
        <br></br>
        <label>
          <input type="checkbox" {...register("polyLinerOptions.polyLiner")}/>
          Poly Liner
          <br></br>
        </label>
        <label>
          {polyLinerWatch && (
            <>
              <span>Poly Liner Spec</span>
              <input
                type="number"
                {...register("polyLinerOptions.polyLinerSpec", {valueAsNumber: true})}
              />
            </>
          )}
        </label>
        <br></br>
      </div>

      {/* Slab options */}
      <div>
        <br></br>
        <label>
          <input type="checkbox" {...register("slabOptions.slabPump")} />
          Slab Pump Required
          <br></br>
        </label>

        <label>Slab Thickness</label>{' '}
        <input type="number" {...register("slabOptions.slabThickness")} />
          <br></br>

        <label>
          <input type="checkbox" {...register("slabOptions.slabSteel")} />
          Slab Steel
          <br></br>
        </label>

        <label>
          <span>Slab Concrete Spec</span>{' '}
          <input type="text" {...register("slabOptions.concreteSpec")} />
        </label>
      </div>

      {/* Footings options */}
      <div>
        {/* Always visible checkbox */}
        <label>
          <input type="checkbox" {...register("footingsOptions.footingsRequired")} />
          Footings Required
        </label>
        <br />

        {/* Conditionally render the rest */}
        {footingsWatch && (
          <>
            <label>
              <input type="checkbox" {...register("footingsOptions.pumpRequired")} />
              Footings Pump Required
            </label>
            <br />

            <label>
              Footings Width
              <input type="number" {...register("footingsOptions.footingsWidth")} />
            </label>
            <br />

            <label>
              Footings Depth
              <input type="number" {...register("footingsOptions.footingsDepth")} />
            </label>
            <br />

            <label>
              <input type="checkbox" {...register("footingsOptions.footingsSteel")} />
              Footings Steel (Trench Mesh)
            </label>
            <br />

            <label>
              Footings Concrete Spec
              <input type="text" {...register("footingsOptions.concreteSpec")} />
            </label>
            <br />
          </>
        )}
      </div>

      { /* Costs Section Updated */ }
      <div>
        <br />
        <div style={{ display: 'grid', gridTemplateColumns: '150px 120px 120px', gap: '10px', alignItems: 'center' }}>
          <strong>Costs</strong>
          <span style={{ fontWeight: 'bold' }}>Unit Cost</span>
          <span style={{ fontWeight: 'bold' }}>Minimum Cost</span>
          
          {/* Row for each cost item */}
          <label>Formwork</label>
          <input type="number" step="any" {...register("costs.formwork")} />
          <input type="number" step="any" {...register("minimums.formwork")} />

          <label>Poly Liner</label>
          <input type="number" step="any" {...register("costs.polyLiner")} />
          <input type="number" step="any" {...register("minimums.polyLiner")} />

          <label>Slab Steel</label>
          <input type="number" step="any" {...register("costs.slabSteel")} />
          <input type="number" step="any" {...register("minimums.slabSteel")} />

          <label>Footings Steel</label>
          <input type="number" step="any" {...register("costs.footingsSteel")} />
          <input type="number" step="any" {...register("minimums.footingsSteel")} />

          <label>Bar Chairs</label>
          <input type="number" step="any" {...register("costs.barChairs")} />
          <input type="number" step="any" {...register("minimums.barChairs")} />
          
          <label>Slab Concrete</label>
          <input type="number" step="any" {...register("costs.slabConcrete")} />
          <input type="number" step="any" {...register("minimums.slabConcrete")} />

          <label>Slab Concrete Pump</label>
          <input type="number" step="any" {...register("costs.slabConcretePump")} />
          <input type="number" step="any" {...register("minimums.slabConcretePump")} />

          <label>Footings Concrete</label>
          <input type="number" step="any" {...register("costs.footingsConcrete")} />
          <input type="number" step="any" {...register("minimums.footingsConcrete")} />

          <label>Footings Concrete Pump</label>
          <input type="number" step="any" {...register("costs.footingsConcretePump")} />
          <input type="number" step="any" {...register("minimums.footingsConcretePump")} />

          <label>Coloured Concrete</label>
          <input type="number" step="any" {...register("costs.slabConcreteColoured")} />
          <input type="number" step="any" {...register("minimums.slabConcreteColoured")} />

          <label>Surface Finish</label>
          <input type="number" step="any" {...register("costs.slabConcreteFinish")} />
          <input type="number" step="any" {...register("minimums.slabConcreteFinish")} />
        </div>
      </div>

      <div style={{ marginTop: 12 }}>
        <button type="submit" disabled={loading}>
          {loading ? "Calculating…" : "Submit"}
        </button>
      </div>

      {/* NEW: Read-only text field that displays the backend total returned by Payload */}
      <div style={{ marginTop: 12 }}>
        <label htmlFor="backend-total">Total Cost</label>
        <input
          id="backend-total"
          type="text"
          readOnly
          value={backendTotal !== null ? String(backendTotal) : ""}
          style={{ marginLeft: 8 }}
        />
      </div>
    </form>
  );
}