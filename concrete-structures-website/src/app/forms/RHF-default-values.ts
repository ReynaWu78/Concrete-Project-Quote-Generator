/**
 * @file This file defines the data structures and default values for the calculator form.
 * It uses TypeScript interfaces to define the shape of the form data and provides a map of default values for each project type.
 */

// Template: React Hook Form default values per project type
// Fill in the placeholder values where marked (/* FILL */)

import { truncate } from "node:fs";

/**
 * Represents the type of a geometric shape.
 */
export type ShapeType =
  | "Square"
  | "Rectangle"
  | "Parallelogram"
  | "Trapezium"
  | "Hexagon"
  | "Octagon"
  | "Circle"
  | "Custom Shape";

/**
 * Represents a single dimension of a shape.
 */
export interface Dimension { dimensionValue: number | null }
/**
 * Represents a geometric shape with its dimensions.
 */
export interface Shape { shape: ShapeType | null; dimensions: Dimension[] }

/**
 * Represents the cosmetic options for the concrete.
 */
export interface CosmeticOptions {
  colouredConcrete: boolean
  surfaceFinish: "trowelled" | "brushed" | "stamped" | "exposedAggregate" | null
}

/**
 * Represents the poly-liner options.
 */
export interface PolyLinerOptions {
  polyLiner: boolean
  polyLinerSpec: number | null
}

/**
 * Represents the slab options.
 */
export interface SlabOptions {
  slabPump: boolean
  slabThickness: number | null
  slabSteel: boolean
  concreteSpec?: string | null
}

/**
 * Represents the footings options.
 */
export interface FootingsOptions {
  footingsRequired: boolean
  pumpRequired: boolean
  footingsWidth: number | null
  footingsDepth: number | null
  footingsSteel: boolean
  concreteSpec: string | null
}

/**
 * Represents the cost breakdown for the project.
 */
export interface Costs {
  formwork?: number | null
  polyLiner?: number | null
  slabSteel?: number | null
  footingsSteel?: number | null
  barChairs?: number | null
  slabConcrete?: number | null
  slabConcretePump?: number | null
  footingsConcrete?: number | null
  footingsConcretePump?: number | null
  slabConcreteColoured?: number | null
  slabConcreteFinish?: number | null
}

/**
 * Represents the minimum costs for various items.
 */
export interface Minimums {
  formwork?: number | null
  polyLiner?: number | null
  slabSteel?: number | null
  footingsSteel?: number | null
  barChairs?: number | null
  slabConcrete?: number | null
  slabConcretePump?: number | null
  footingsConcrete?: number | null
  footingsConcretePump?: number | null
  slabConcreteColoured?: number | null
  slabConcreteFinish?: number | null
}

/**
 * Default minimum costs for various items.
 */
export const minimumData: Required<Minimums> = {
    formwork: 50,
    polyLiner: 51, // default 10mm poly liner
    slabSteel: 53,
    footingsSteel: 54,
    barChairs: 55,
    slabConcrete: 57,
    slabConcretePump: 1000,
    footingsConcrete: 400,
    footingsConcretePump: 500,
    slabConcreteColoured: 20,
    slabConcreteFinish: 3,
}

/**
 * Default costs for various items.
 */
export const costData: Required<Costs> = {
  formwork: 1,
  polyLiner: -1, // default 10mm poly liner
  slabSteel: -1,
  footingsSteel: -1,
  barChairs: -1,
  slabConcrete: 400,
  slabConcretePump: 1000,
  footingsConcrete: -1,
  footingsConcretePump: 500,
  slabConcreteColoured: -1,
  slabConcreteFinish: 3,
};

/**
 * Represents the complete data structure for the calculator form.
 */
export interface DefaultValuesTemplate {
  projectType: string | null
  shapes: Shape[]
  cosmeticOptions: CosmeticOptions
  polyLinerOptions: PolyLinerOptions
  slabOptions: SlabOptions
  footingsOptions: FootingsOptions
  costs?: Costs
  minimums?: Minimums
  totalCost?: number | null
}

/**
 * A map of default form values for each project type.
 */
export const defaultValuesMap: Record<string, DefaultValuesTemplate> = {
  "Path": {
    projectType: "Path",
    shapes: [
      { shape: null, dimensions: [{ dimensionValue: null }] }
    ],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: false, polyLinerSpec: 0 }, // /* FILL polyLiner values */
    slabOptions: {
      slabPump: true, // always true per your note - override if different
      slabThickness: 75, // /* FILL slab thickness (mm) */
      slabSteel: false, // /* FILL */
      concreteSpec: 'N25', // /* FILL: e.g. N25 or M32 */
    },
    footingsOptions: {
      footingsRequired: false, // /* FILL */
      pumpRequired: false, // (= footingsRequired) will be set by logic in your form
      footingsWidth: 0, // /* FILL (mm) */
      footingsDepth: 0, // /* FILL (mm) */
      footingsSteel: false, // /* FILL */
      concreteSpec: 'N25', // /* FILL */
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Patio": {
    projectType: "Patio",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: false, polyLinerSpec: null },
    slabOptions: {
      slabPump: true,
      slabThickness: 150, // /* FILL */
      slabSteel: true,
      concreteSpec: 'N25',
    },
    footingsOptions: {
      footingsRequired: false,
      pumpRequired: false,
      footingsWidth: null,
      footingsDepth: null,
      footingsSteel: false,
      concreteSpec: 'N25',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Driveway - passenger vehicles": {
    projectType: "Driveway - passenger vehicles",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: true, polyLinerSpec: 10 },
    slabOptions: {
      slabPump: true,
      slabThickness: 150, // /* FILL */
      slabSteel: true,
      concreteSpec: 'N25',
    },
    footingsOptions: {
      footingsRequired: false,
      pumpRequired: false,
      footingsWidth: null,
      footingsDepth: null,
      footingsSteel: false,
      concreteSpec: 'N25',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Driveway - commercial vehicles": {
    projectType: "Driveway - commercial vehicles",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: true, polyLinerSpec: 10 },
    slabOptions: {
      slabPump: true,
      slabThickness: 200, // /* FILL */
      slabSteel: true,
      concreteSpec: 'N32',
    },
    footingsOptions: {
      footingsRequired: false,
      pumpRequired: false,
      footingsWidth: null,
      footingsDepth: null,
      footingsSteel: false,
      concreteSpec: 'N32',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Garage slab - passenger vehicles": {
    projectType: "Garage slab - passenger vehicles",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: true, polyLinerSpec: 15 },
    slabOptions: {
      slabPump: true,
      slabThickness: 150, // /* FILL */
      slabSteel: true,
      concreteSpec: 'N32',
    },
    footingsOptions: {
      footingsRequired: true,
      pumpRequired: true,
      footingsWidth: 300,
      footingsDepth: 300,
      footingsSteel: true,
      concreteSpec: 'N32',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Garage slab - commercial vehicles": {
    projectType: "Garage slab - commercial vehicles",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: true, polyLinerSpec: 15 },
    slabOptions: {
      slabPump: true,
      slabThickness: 200, // /* FILL */
      slabSteel: true,
      concreteSpec: 'N32',
    },
    footingsOptions: {
      footingsRequired: true,
      pumpRequired: true,
      footingsWidth: 400,
      footingsDepth: 300,
      footingsSteel: true,
      concreteSpec: 'N32',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },

  "Other": {
    projectType: "Other",
    shapes: [{ shape: null, dimensions: [{ dimensionValue: null }] }],
    cosmeticOptions: {
      colouredConcrete: false,
      surfaceFinish: null // nothing selected initially
    },
    polyLinerOptions: { polyLiner: false, polyLinerSpec: null },
    slabOptions: {
      slabPump: true,
      slabThickness: 100, // /* FILL */
      slabSteel: false,
      concreteSpec: 'N25',
    },
    footingsOptions: {
      footingsRequired: false,
      pumpRequired: false,
      footingsWidth: null,
      footingsDepth: null,
      footingsSteel: false,
      concreteSpec: 'N25',
    },
    costs: {...costData},
    minimums: {...minimumData},
    totalCost: -1
  },
}
