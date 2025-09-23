// /concrete-structures-website/src/components/calculator-form/utils/constants.ts

/**
 * Configuration object defining how many dimensions each shape requires.
 * Used to dynamically generate the correct number of input fields for each shape type.
 */
export const shapeDimensionConfig: Record<string, number> = {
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
export const shapeDimensionLabelsConfig: Record<string, string[]> = {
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
export const costData = {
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