import type { CollectionConfig } from 'payload'
import type { Field } from 'payload'

const dimensionShape: Field[] = [
  {
    name: 'dimensionValue',
    label: 'Dimension Value',
    type: 'number',
    required: true,
    min: 0,
  },
];

export const projectShape: Field[] = [
  {
    label: 'Project Shape',
    name: 'shape',
    type: 'select',
    options: [
      'Square',
      'Rectangle',
      'Parallelogram',
      'Trapezium',
      'Hexagon',
      'Octagon',
      'Circle',
      'Custom Shape',
    ],
    required: true,
  },
  {
    name: 'dimensions',
    label: 'Dimensions',
    type: 'array',
    fields: dimensionShape,
    minRows: 1,
    maxRows: 5,
    required: true,
  },
];

export const concreteSpec: Field[] = [
    { 
        name: 'concreteSpec', 
        type: 'select',
        options: [
            'N25',
            'N32'
        ] 
    },
]

export const DefaultValues: CollectionConfig = {
  slug: 'defaultValues',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'projectType',
      type: 'select',
      options: [
        'Path',
        'Patio',
        'Driveway - passenger vehicles',
        'Driveway - commercial vehicles',
        'Garage slab - passenger vehicles',
        'Garage slab - commercial vehicles',
        'Other',
      ],
      required: true,
    },
    {
      name: 'shapes',
      type: 'array',
      fields: projectShape,
      minRows: 1,
      maxRows: 2
    },
    {
      name: 'cosmeticOptions',
      label: 'Cosmetic Options',
      type: 'group',
      fields: [
        {
          name: 'colouredConcrete',
          label: 'Coloured Concrete',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'surfaceFinish',
          label: 'Surface Finish',
          type: 'select',
          options: [
            { label: 'Trowelled', value: 'trowelled' },
            { label: 'Brushed', value: 'brushed' },
            { label: 'Stamped / Patterned', value: 'stamped' },
            { label: 'Exposed Aggregate', value: 'exposedAggregate' },
          ],
          hasMany: false, // ensures only one value can be picked
          required: false, // or true if you want to force selection
        }
      ],
    },
    {
        name: 'polyLinerOptions',
        type: 'group',
        fields: [
            { name: 'polyLiner', type: 'checkbox', defaultValue: false },
            { name: 'polyLinerSpec', type: 'number' },
        ],
    },
    {
        name: 'slabOptions',
        type: 'group',
        fields: [
            { name: 'slabPump', type: 'checkbox', defaultValue: false},
            { name: 'slabThickness', type: 'number' },
            { name: 'slabSteel', type: 'checkbox', defaultValue: false },
            ...concreteSpec,
        ],
    },
    {
        name: 'footingsOptions',
        type: 'group',
        fields: [
            { name: 'footingsRequired', type: 'checkbox', defaultValue: false },
            { name: 'pumpRequired', type: 'checkbox' },
            { name: 'footingsWidth', type: 'number' },
            { name: 'footingsDepth', type: 'number' },
            { name: 'footingsSteel', type: 'checkbox' },
            ...concreteSpec,
        ],
    },
    {
        name: 'costs',
        type: 'group',
        fields: [
            { name: 'formwork', type: 'number' },
            { name: 'polyLiner', type: 'number' },
            { name: 'slabSteel', type: 'number' }, // square mesh
            { name: 'footingsSteel', type: 'number' }, // trench mesh
            { name: 'barChairs', type: 'number' },
            { name: 'slabConcrete', type: 'number' },
            { name: 'slabConcretePump', type: 'number' },
            { name: 'footingsConcrete', type: 'number' },
            { name: 'footingsConcretePump', type: 'number' },
            { name: 'slabConcreteColoured', type: 'number' },
            { name: 'slabConcreteFinish', type: 'number' },
        ],
    },
    {
        name: 'minimums',
        label: 'Minimum Costs',
        type: 'group',
        fields: [
          { name: 'formwork', type: 'number' },
          { name: 'polyLiner', type: 'number' },
          { name: 'slabSteel', type: 'number' },
          { name: 'footingsSteel', type: 'number' },
          { name: 'barChairs', type: 'number' },
          { name: 'slabConcrete', type: 'number' },
          { name: 'slabConcretePump', type: 'number' },
          { name: 'footingsConcrete', type: 'number' },
          { name: 'footingsConcretePump', type: 'number' },
          { name: 'slabConcreteColoured', type: 'number' }, 
          { name: 'slabConcreteFinish', type: 'number' }, 
        ],
    },
    {
      name: 'totalCost',
      type: 'number'
    }
  ],
  hooks: {
    beforeChange: [
      async ({ data, req, operation }) => {
        // calculateCost can be any function you implement that accepts the incoming payload
        // and returns the computed numeric total (synchronous or async).
        const total = await calculateCost(data);

        // Attach it to the data that will be saved
        data.totalCost = total;

        // Return the possibly modified data to be saved
        return data;
      }
    ]
  }
}

const slabThicknessMap: Record<string, number> = {
  "Path": 75,
  "Patio": 150,
  "Driveway - passenger vehicles": 150,
  "Driveway - commercial vehicles": 200,
  "Garage slab - passenger vehicles": 150,
  "Garage slab - commercial vehicles": 200,
  "Garden shed or other slab": 100,
};

// Define supported shapes
export enum ShapeType {
  Square = "Square",
  Rectangle = "Rectangle",
  Parallelogram = "Parallelogram",
  Trapezium = "Trapezium",
  Hexagon = "Hexagon",
  Octagon = "Octagon",
  Circle = "Circle",
  CustomShape = "Custom Shape",
}

// Calculate area

/**
 * Calculates the area of a given shape.
 *
 * @param shape - The type of geometric shape (e.g. square, rectangle etc).
 * @param dims - An array of dimension values corresponding to the shape type.
 * @returns - The computed area in square millimetres
 * @throws - If the shape type is unsupported
 */

export function calculateArea(shape: ShapeType, dims: number[]): number {
  switch (shape) {
    case ShapeType.CustomShape: {
      const [area] = dims;
      return area || 0;
    }
    case ShapeType.Square: {
      const [side] = dims;
      return side * side;
    }
    case ShapeType.Rectangle: {
      const [length, width] = dims;
      return length * width;
    }
    case ShapeType.Parallelogram: {
      const [base, side, height] = dims;
      return base * height;
    }
    case ShapeType.Trapezium: {
      const [longHor, shortHor, longInc, shortInc, verticalHeight] = dims; // parallel sides a & b, height
      return ((longHor + shortHor)/2) * verticalHeight;
    }
    case ShapeType.Hexagon: {
      const [side] = dims;
      return ((3 * Math.sqrt(3)) / 2) * side * side;
    }
    case ShapeType.Octagon: {
      const [side] = dims;
      return 2 * (1 + Math.sqrt(2)) * side * side;
    }
    case ShapeType.Circle: {
      const [radius] = dims;
      return Math.PI * radius * radius;
    }
    default:
      throw new Error(`Unsupported shape: ${shape}`);
  }
}

// Calculate perimeter

/**
 * Calculates the perimeter of a given shape using provided dimensions
 *
 * @param shape - The type of geometric shape (e.g. square, rectangle etc).
 * @param dims - An array of dimension values corresponding to the shape type.
 * @returns - The computed permieter in millimetres
 * @throws - If the shape type is unsupported
 */

export function calculatePerimeter(shape: ShapeType, dims: number[]): number {
  switch (shape) {
    case ShapeType.CustomShape: {
      const [area, perimeter] = dims;
      return perimeter || 0;
    }
    case ShapeType.Square: {
      const [side] = dims;
      return 4 * side;
    }
    case ShapeType.Rectangle: {
      const [length, width] = dims;
      return 2 * (length + width);
    }
    case ShapeType.Parallelogram: {
      const [base, side] = dims;
      return 2 * (base + side);
    }
    case ShapeType.Trapezium: {
      const [longHor, shortHor, longInc, shortInc, verticalHeight] = dims; // a & b parallel, side1 & side2 non-parallel
      return longHor + shortHor + longInc + shortInc;
    }
    case ShapeType.Hexagon: {
      const [side] = dims;
      return 6 * side;
    }
    case ShapeType.Octagon: {
      const [side] = dims;
      return 8 * side;
    }
    case ShapeType.Circle: {
      const [radius] = dims;
      return 2 * Math.PI * radius;
    }
    default:
      throw new Error(`Unsupported shape: ${shape}`);
  }
}

/**
 * Calculates the cost of formwork
 * 
 * Formwork is the temporary structure, or mould, used to hold we concrete in place until it cures and hardens into the desired shape and can support itself. This function calculates the cost of formwork for the project given the perimeter.
 *
 * @param totalPerimeter - The total perimeter length of the shape in millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns - The greater of the calculated formwork cost or the minimum cost
 */

export function calculateFormworkCost(totalPerimeter: number, payload: any) {

  const formworkCost = payload.costs.formwork;
  const formworkCostCalc = formworkCost * totalPerimeter;
  const formworkMinCost = payload.minimums.formwork;

  return Math.max(formworkMinCost, formworkCostCalc);

}

/**
 * Calculates the cost of polyliner installation.
 * 
 * Poly liner is a plastic sheeting installed to create a protective barrier on concrete surfaces to prevent chemical erosion, abrasion and water infiltration.
 * This function calculates the cost of a poly liner for the project given the area.
 *
 * @param totalArea - The total area in square millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum cost, or 0 if disabled.
 */

export function calculatePolylinerCost(totalArea: number, payload: any) {

  if (payload.costs.polyLiner == -1) {
    return 0;
  }

  const polyLinerCost = totalArea * payload.costs.polyLiner;
  const polyLinerMinCost = payload.minimums.polyLiner;

  return Math.max(polyLinerCost, polyLinerMinCost);

}

/**
 * Calculates the cost of reinforcing square mesh.
 * 
 * Square mesh is a grid of welded, ribbed steel wires forming equal-sized square openings, used as a general-purpose reinforcing steel (rebar) to add strength and durability to concrete
 * This function calculates the cost of adding square mesh to the project given the area required.
 *
 * @param totalArea - The total slab area in square millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum cost, or 0 if disabled.
 */
export function calculateSquareMeshCost(totalArea: number, payload: any) {

  if (payload.costs.slabSteel == -1) {
    return 0;
  }

  const squareMeshCost = totalArea * payload.costs.slabSteel;
  const squareMeshMinCost = payload.minimums.slabSteel;

  return Math.max(squareMeshCost, squareMeshMinCost);

}

/**
 * Calculates the cost of bar chairs for reinforcement support.
 * 
 * A bar chair for concrete is a spacer that supports and positions reinforcing steel mesh at the correct height within a concrete structure.
 * This function calculates the cost of bar chairs given the total area.
 * 
 * @param totalArea - The total slab area in square millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum cost, or 0 if disabled.
 */
export function calculateBarChairCost(totalArea: number, payload: any) {

  if (payload.costs.barChairs == -1) {
    return 0;
  }

  const barChairsCost = totalArea * payload.costs.barChairs;
  const barChairsMinCost = payload.minimums.barChairs;

  return Math.max(barChairsCost, barChairsMinCost);

}

/**
 * Returns the effective concrete pump cost for the slab.
 *
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the slab concrete pump cost or its minimum cost.
 */
export function calculateConcretePumpCost(payload: any) {

  return Math.max(payload.costs.slabConcretePump, payload.minimums.slabConcretePump);

}

/**
 * Calculates the cost of concrete supply for the slab volume.
 *
 * @param totalVolume - The total slab volume in cubic millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum concrete cost.
 */
export function calculateConcreteCost(totalVolume: number, payload: any) {

  const concreteCost = totalVolume * payload.costs.slabConcrete;
  const concreteMinCost = payload.minimums.slabConcrete;

  console.log(totalVolume, payload.costs.slabConcrete);

  return Math.max(concreteCost, concreteMinCost);

}

/**
 * Calculates the cost of surface finishing for the slab.
 *
 * @param totalArea - The total slab area in square millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum finish cost.
 */
export function calculateConcreteFinishCost(totalArea: number, payload: any) {

  const finishCost = totalArea * payload.costs.slabConcreteFinish;
  const finishMinCost = payload.minimums.slabConcreteFinish; 

  return Math.max(finishCost, finishMinCost);

}

/**
 * Calculates the additional formwork cost for footings.
 * 
 * Footings formwork is the temporary mould, that is set up in an excavated trench to hold and shape the wet concrete for a footing before it hardens
 * This function calculates the added cost of formwork to accomodate footings
 * 
 * @param totalPerimeter - The total perimeter in millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum formwork cost.
 */
export function calculateFootingsFormworkCost(totalPerimeter: number, payload: any) {

  const slabPerimeterDouble = totalPerimeter * 2;
  const formworkCost = slabPerimeterDouble * payload.costs.formwork;

  const formworkMinCost = payload.minimums.formwork;

  return Math.max(formworkCost, formworkMinCost);

}

/**
 * Calculates the colour additive cost for concrete, if applicable.
 *
 * @param totalArea - The total area in square millimetres.
 * @param payload - The configuration object containing cosmetic and cost data.
 * @returns The greater of the calculated or minimum colour cost, or 0 if not used.
 */
export function calculateConcreteColourCost(totalArea: number, payload: any) {

  if (!payload.cosmeticOptions.colouredConcrete) {
    return 0;
  }

  const colourCost = totalArea * payload.costs.slabConcreteColoured;
  const colourMinCost = payload.minimums.slabConcreteColoured;

  return Math.max(colourCost, colourMinCost);

}

/**
 * Calculates the cost of pumping concrete into footings.
 *
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the footing pump cost or its minimum cost.
 */
export function calculateFootingsConcretePumpCost(payload: any) {

  return Math.max(payload.costs.footingsConcretePump, payload.minimums.footingsConcretePump);

}

/**
 * Calculates the cost of steel reinforcement for footings.
 *
 * @param totalPerimeter - The total perimeter in millimetres.
 * @param payload - The configuration object containing cost and minimum cost data.
 * @returns The greater of the calculated or minimum steel cost, or 0 if not required.
 */
export function calculateFootingsSteelCost(totalPerimeter: number, payload: any) {

  if (!payload.footingsOptions.footingsRequired) {
    return 0;
  }

  const footingsCost = totalPerimeter * payload.costs.footingsSteel;
  const footingMinCost = payload.minimums.footingsSteel;

  return Math.max(footingsCost, footingMinCost);

}

/**
 * Calculates the bar chair cost specific to footings.
 *
 * @param totalPerimeter - The total perimeter in millimetres.
 * @param payload - The configuration object containing footing and cost data.
 * @returns The greater of the calculated or minimum cost, or 0 if not required.
 */
export function calculateFootingsSteelBarChairCost(totalPerimeter: number, payload: any) {

  if (!payload.footingsOptions.footingsRequired || payload.minimums.barChairs == -1
    || payload.costs.barChairs == -1) {
    return 0;
  }

  // If barchairs has not yet been configured
  if (payload.minimums.barChairs == -1) {
    return 0;
  }

  const footingsTotalArea = totalPerimeter * (payload.footingsOptions.footingsWidth/1000);
  const cost = footingsTotalArea * payload.costs.barChairs;
  const minCost = payload.minimums.barChairs;

  return Math.max(cost, minCost);

}

/**
 * Calculates the cost of concrete supply for footings.
 *
 * @param totalPerimeter - The total perimeter in millimetres.
 * @param payload - The configuration object containing cost, depth, and width data.
 * @returns The greater of the calculated or minimum concrete cost, or 0 if not required.
 */
export function calculateFootingsConcreteSupplycost(totalPerimeter: number, payload: any) {

  if (!payload.footingsOptions.footingsRequired) {
    return 0;
  }

  const footingsTotalVolume = totalPerimeter * (payload.footingsOptions.footingsWidth/1000)*(payload.footingsOptions.footingsDepth/1000);
  const footingsCost = footingsTotalVolume * payload.costs.footingsConcrete;
  const minCost = payload.minimums.footingsConcrete;

  return Math.max(footingsCost, minCost);

}

/**
 * Orchestrates all individual cost calculations and returns the total project cost.
 *
 * @param payload - The full project configuration and user-entered form data.
 * @returns The total calculated cost as a numeric value.
 */
export async function calculateCost(payload: any): Promise<number> {
  // TODO: maths

  // Get the total perimeter, area, and volume
  let totalPerimeter = 0;
  let totalArea = 0;

  for (const shape of payload.shapes) {
    const dims = shape.dimensions.map((d: any) => d.dimensionValue);

    const area = calculateArea(shape.shape as ShapeType, dims);
    const perimeter = calculatePerimeter(shape.shape as ShapeType, dims);

    totalPerimeter += perimeter / 1000;
    totalArea += area / (1000 * 1000);
  
  }

  console.log(totalPerimeter, totalArea);

  const totalVolume = totalArea * (payload.slabOptions.slabThickness/1000);
  console.log(totalVolume);

  const formworkCost = calculateFormworkCost(totalPerimeter, payload);
  console.log("Formwork Cost:", formworkCost);

  const polyLinerCost = calculatePolylinerCost(totalArea, payload);
  console.log("Polyliner Cost:", polyLinerCost);

  const squareMeshCost = calculateSquareMeshCost(totalArea, payload);
  console.log("Square Mesh Cost:", squareMeshCost);

  const barChairCost = calculateBarChairCost(totalArea, payload);
  console.log("Bar Chair Cost:", barChairCost);

  const concretePumpCost = calculateConcretePumpCost(payload);
  console.log("Concrete Pump Cost:", concretePumpCost);
  
  const concreteCost = calculateConcreteCost(totalVolume, payload);
  console.log("Concrete Slab Cost:", concreteCost);

  const concreteFinishCost = calculateConcreteFinishCost(totalArea, payload);
  console.log("Concrete Finish Cost:", concreteFinishCost);

  const concreteColourCost = calculateConcreteColourCost(totalArea, payload);
  console.log("Concrete Colour Cost:", concreteColourCost);

  const footingsFormworkCost = calculateFootingsFormworkCost(totalPerimeter, payload);
  console.log("Footings Formwork Cost:", footingsFormworkCost);

  const footingsConcretePumpCost = calculateFootingsConcretePumpCost(payload);
  console.log("Footings Concrete Pump Cost:", footingsConcretePumpCost);

  const footingsSteelCost = calculateFootingsSteelCost(totalPerimeter, payload);
  console.log("Footings Steel Cost:", footingsSteelCost);

  const footingsSteelBarChairCost = calculateFootingsSteelBarChairCost(totalPerimeter, payload);
  console.log("Footing Steel Barchair Cost:", footingsSteelBarChairCost);

  const footingsConcreteSupplyCost = calculateFootingsConcreteSupplycost(totalPerimeter, payload);
  console.log("Footings Concrete Supply Cost:", footingsConcreteSupplyCost);

  const totalCost =
    formworkCost +
    polyLinerCost +
    squareMeshCost +
    barChairCost +
    concretePumpCost +
    concreteCost +
    concreteFinishCost +
    concreteColourCost +
    footingsFormworkCost +
    footingsConcretePumpCost +
    footingsSteelCost +
    footingsSteelBarChairCost +
    footingsConcreteSupplyCost;

  return totalCost;

}


