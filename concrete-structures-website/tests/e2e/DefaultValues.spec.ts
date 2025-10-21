// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/defaultValues.spec.ts' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'
// - Total 22 cases



// tests/back-end/defaultValues.spec.ts
import { test, expect } from "@playwright/test";

// Import helper functions and types for geometry/cost calculations
import {
  ShapeType,
  calculateArea,
  calculatePerimeter,
  calculateFormworkCost,
  calculatePolylinerCost,
  calculateSquareMeshCost,
  calculateBarChairCost,
  calculateConcretePumpCost,
  calculateConcreteCost,
  calculateConcreteFinishCost,
  calculateConcreteColourCost,
  calculateFootingsFormworkCost,
  calculateFootingsConcretePumpCost,
  calculateFootingsSteelCost,
  calculateFootingsSteelBarChairCost,
  calculateFootingsConcreteSupplycost,
} from "../../src/collections/DefaultValues";

// Import the whole module to resolve calculateCost whether it's named or default:
import * as defaultValuesModule from "../../src/collections/DefaultValues";

// Resolve calculateCost exactly once:
const calculateCost: (payload: any) => Promise<number> =
  // prefer named export if it exists
  (defaultValuesModule as any).calculateCost ??
  // otherwise fall back to default export
  (defaultValuesModule as any).default;

// OPTIONAL: fail fast if still undefined
if (typeof calculateCost !== "function") {
  throw new Error(
    "calculateCost is not exported from src/collections/DefaultValues. " +
      "Export it as a named function or as the module default."
  );
}

type Payload = any;

// ---------- Helpers ---------- //
function makePayload(overrides: Partial<Payload> = {}): Payload {
  
  const base: Payload = {
    projectType: "Patio",
    shapes: [
      {
        shape: ShapeType.Rectangle,
        dimensions: [
          { dimensionValue: 4000 }, 
          { dimensionValue: 3000 }, 
        ],
      },
    ],
    cosmeticOptions: {
      colouredConcrete: true,
      surfaceFinish: "trowelled",
    },
    polyLinerOptions: {
      polyLiner: false,
      polyLinerSpec: 0,
    },
    slabOptions: {
      slabPump: false,
      slabThickness: 100, 
      slabSteel: true,
      concreteSpec: "N25",
    },
    footingsOptions: {
      footingsRequired: true,
      pumpRequired: false,
      footingsWidth: 300, 
      footingsDepth: 400, 
      footingsSteel: true,
      concreteSpec: "N25",
    },
    costs: {
      formwork: 50, 
      polyLiner: 5, 
      slabSteel: 12, 
      footingsSteel: 10, 
      barChairs: 2, 
      slabConcrete: 200, 
      slabConcretePump: 300, 
      footingsConcrete: 90, 
      footingsConcretePump: 150, 
      slabConcreteColoured: 30, 
      slabConcreteFinish: 15, 
    },
    minimums: {
      formwork: 400,
      polyLiner: 80,
      slabSteel: 300,
      footingsSteel: 100,
      barChairs: 50,
      slabConcrete: 500,
      slabConcretePump: 250,
      footingsConcrete: 100,
      footingsConcretePump: 120,
      slabConcreteColoured: 0,
      slabConcreteFinish: 100,
    },
  };
  return {
    ...base,
    ...overrides,
    costs: { ...base.costs, ...(overrides as any).costs },
    minimums: { ...base.minimums, ...(overrides as any).minimums },
    cosmeticOptions: { ...base.cosmeticOptions, ...(overrides as any).cosmeticOptions },
    slabOptions: { ...base.slabOptions, ...(overrides as any).slabOptions },
    footingsOptions: { ...base.footingsOptions, ...(overrides as any).footingsOptions },
  };
}

/**
 * Test suite for geometry calculation helper functions.
 * Tests area and perimeter calculations for various shapes including Rectangle,
 * Circle, Square, and Trapezium.
 */
test.describe("Geometry helpers", () => {
  /**
   * Test: Rectangle area calculation
   * Verifies that a 2000mm x 3000mm rectangle has an area of 6,000,000 mm²
   */
  test("calculateArea - Rectangle 2000x3000 (mm) => 6,000,000 (mm^2)", () => {
    expect(calculateArea(ShapeType.Rectangle, [2000, 3000])).toBe(6_000_000);
  });

  /**
   * Test: Rectangle perimeter calculation
   * Verifies that a 2000mm x 3000mm rectangle has a perimeter of 10000mm
   */
  test("calculatePerimeter - Rectangle", () => {
    expect(calculatePerimeter(ShapeType.Rectangle, [2000, 3000])).toBe(10000);
  });

  /**
   * Test: Circle perimeter calculation
   * Verifies that a circle with radius 1000mm has a perimeter of 2πr (approximately 6283.19mm)
   */
  test("calculatePerimeter - Circle r=1000 (mm)", () => {
    const p = calculatePerimeter(ShapeType.Circle, [1000]);
    expect(p).toBeCloseTo(2 * Math.PI * 1000, 6);
  });

  /**
   * Test: Circle area calculation
   * Verifies that a circle with radius 1000mm has an area of πr² (approximately 3,141,593 mm²)
   */
  test("calculateArea - Circle r=1000 (mm)", () => {
    const p = calculateArea(ShapeType.Circle, [1000]);
    expect(p).toBeCloseTo( Math.PI * 1000 * 1000, 6);
  });

  /**
   * Test: Square area and perimeter calculation
   * Verifies that a square with side 2000mm has:
   * - Area: 4,000,000 mm²
   * - Perimeter: 8000mm
   */
  test("calculateArea/Perimeter - Square side=2000 (mm)", () => {
    expect(calculateArea(ShapeType.Square, [2000])).toBe(4_000_000);
    expect(calculatePerimeter(ShapeType.Square, [2000])).toBe(8000);
  });
  /**
   * Test: Trapezium area and perimeter calculation
   * Verifies that:
   * - Area formula: ((a+b)/2) * height
   * - Perimeter: sum of all sides
   * For dimensions [3000, 2000, 1500, 1500, 1000]:
   * - Area: 2,500,000 mm²
   * - Perimeter: 8000mm
   */
  test("Trapezium area uses ((a+b)/2)*height, perimeter sums all sides", () => {
    const area = calculateArea(ShapeType.Trapezium, [3000, 2000, 1500, 1500, 1000]); // (3000+2000)/2*1000 = 2,500,000
    const perim = calculatePerimeter(ShapeType.Trapezium, [3000, 2000, 1500, 1500, 1000]); // 3000+2000+1500+1500 = 8000
    expect(area).toBe(2_500_000);
    expect(perim).toBe(8000);
  });

});


/**
 * Test suite for individual cost calculation functions.
 * Tests various cost calculations including formwork, poly liner, steel mesh,
 * bar chairs, concrete, pumps, finishes, and footings components.
 * Most cost functions follow the pattern: max(minimum, rate * quantity).
 */
test.describe("Cost functions (unit)", () => {
  /**
   * Test: Formwork cost calculation
   * Verifies that formwork cost is calculated as max(minimum, rate * perimeter_in_meters)
   * For perimeter 10m, rate $50, minimum $400: result should be $500
   */
  test("Formwork cost = max(min, rate * perimeter_m)", () => {
    const payload = makePayload();
    // perimeter 10 m, rate 50 => 500 vs min 400 => 500
    expect(calculateFormworkCost(10, payload)).toBe(500);
  });

  /**
   * Test: Poly liner cost calculation
   * Verifies that:
   * - Cost of -1 disables the calculation (returns 0)
   * - Otherwise calculates max(minimum, area * rate)
   * For area 20m², rate $5, minimum $80: result should be $100
   */
  test("Polyliner cost: -1 means ignore (0), otherwise max(min, area*rate)", () => {
    let payload = makePayload({ costs: { polyLiner: -1 } });
    expect(calculatePolylinerCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=5, min=80; 20*5=100 -> 100
    expect(calculatePolylinerCost(20, payload)).toBe(100);
  });

  /**
   * Test: Square mesh (slab steel) cost calculation
   * Verifies that:
   * - Cost of -1 disables the calculation (returns 0)
   * - Otherwise calculates max(minimum, area * rate)
   * For area 20m², rate $12, minimum $300: result should be $300 (minimum applies)
   */
  test("Square mesh cost: -1 => 0; else max(min, area*rate)", () => {
    let payload = makePayload({ costs: { slabSteel: -1 } });
    expect(calculateSquareMeshCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=12, min=300; 20*12=240 -> 300
    expect(calculateSquareMeshCost(20, payload)).toBe(300);
  });

  /**
   * Test: Bar chair cost calculation
   * Verifies that:
   * - Cost of -1 disables the calculation (returns 0)
   * - Otherwise calculates max(minimum, area * rate)
   * For area 20m², rate $2, minimum $50: result should be $50 (minimum applies)
   */
  test("Bar chair cost: -1 => 0; else max(min, area*rate)", () => {
    let payload = makePayload({ costs: { barChairs: -1 } });
    expect(calculateBarChairCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=2, min=50; 20*2=40 -> 50
    expect(calculateBarChairCost(20, payload)).toBe(50);
  });

  /**
   * Test: Concrete pump cost calculation
   * Verifies that the cost is max(costs.slabConcretePump, minimums.slabConcretePump)
   * For cost $300, minimum $250: result should be $300
   */
  test("Concrete pump: max(costs.slabConcretePump, minimums.slabConcretePump)", () => {
    const payload = makePayload({
      costs: { slabConcretePump: 300 },
      minimums: { slabConcretePump: 250 },
    });
    expect(calculateConcretePumpCost(payload)).toBe(300);
  });

  /**
   * Test: Slab concrete cost calculation
   * Verifies that the cost is max(minimum, volume * rate)
   * For volume 2m³, rate $200, minimum $500: result should be $500 (minimum applies)
   */
  test("Concrete cost = max(min, volume*rate)", () => {
    const payload = makePayload();
    // volume=2, rate=200 => 400 vs min 500 => 500
    expect(calculateConcreteCost(2, payload)).toBe(500);
  });

  /**
   * Test: Concrete finish cost calculation
   * Verifies that the cost is max(minimum, area * rate)
   * For area 12m², rate $15, minimum $100: result should be $180
   */
  test("Concrete finish cost = max(min, area*rate)", () => {
    const payload = makePayload();
    // 12 m^2 * 15 = 180 vs min 100 => 180
    expect(calculateConcreteFinishCost(12, payload)).toBe(180);
  });

  /**
   * Test: Coloured concrete cost calculation
   * Verifies that:
   * - Cost is 0 if colouredConcrete option is false
   * - Otherwise calculates max(minimum, area * rate)
   * For area 12m², rate $30, minimum $0: result should be $360
   */
  test("Concrete colour cost: applies only if colouredConcrete=true", () => {
    let payload = makePayload({ cosmeticOptions: { colouredConcrete: false } });
    expect(calculateConcreteColourCost(12, payload)).toBe(0);

    payload = makePayload({ cosmeticOptions: { colouredConcrete: true } });
    // 12 * 30 = 360 vs min 0 => 360
    expect(calculateConcreteColourCost(12, payload)).toBe(360);
  });

  /**
   * Test: Footings formwork cost calculation
   * Verifies that footings formwork uses double the slab perimeter
   * For slab perimeter 14m, formwork rate $50, minimum $400: result should be $1400
   */
  test("Footings formwork cost uses double slab perimeter", () => {
    const payload = makePayload(); // formwork=50, min=400
    // slabPerimeterDouble = 2 * 14 = 28; 28*50=1400 vs min 400 => 1400
    expect(calculateFootingsFormworkCost(14, payload)).toBe(1400);
  });

  /**
   * Test: Footings concrete pump cost calculation
   * Verifies that the cost is max(costs.footingsConcretePump, minimums.footingsConcretePump)
   * For cost $150, minimum $120: result should be $150
   */
  test("Footings concrete pump: max(costs, min)", () => {
    const payload = makePayload(); // 150 vs min 120 => 150
    expect(calculateFootingsConcretePumpCost(payload)).toBe(150);
  });

  /**
   * Test: Footings steel cost calculation
   * Verifies that:
   * - Cost is 0 if footingsRequired is false
   * - Otherwise calculates max(minimum, perimeter * rate)
   * For perimeter 14m, rate $10, minimum $100: result should be $140
   */
  test("Footings steel cost: requires footingsRequired=true, else 0", () => {
    let payload = makePayload({ footingsOptions: { footingsRequired: false } });
    expect(calculateFootingsSteelCost(14, payload)).toBe(0);

    payload = makePayload({ footingsOptions: { footingsRequired: true } });
    // 14 * 10 = 140 vs min 100 => 140
    expect(calculateFootingsSteelCost(14, payload)).toBe(140);
  });
 
  /**
   * Test: Footings steel bar-chair cost calculation
   * Verifies that:
   * - Cost is 0 if footingsRequired is false
   * - Cost is 0 if costs.barChairs is -1
   * - Cost is 0 if minimums.barChairs is -1
   * - Otherwise calculates: area = perimeter * (width/1000), cost = max(minimum, area * rate)
   * For perimeter 14m, width 300mm, rate $2, minimum $50: result should be $50 (minimum applies)
   */
  test("Footings steel bar-chair cost rules", () => {
 
    expect(
      calculateFootingsSteelBarChairCost(
        14,
        makePayload({ footingsOptions: { footingsRequired: false } })
      )
    ).toBe(0);

    expect(
      calculateFootingsSteelBarChairCost(14, makePayload({ costs: { barChairs: -1 } }))
    ).toBe(0);

    expect(
      calculateFootingsSteelBarChairCost(14, makePayload({ minimums: { barChairs: -1 } }))
    ).toBe(0);

    // Otherwise: area = perimeter * (width/1000)
    // width = 0.3 m; area = 14 * 0.3 = 4.2 m^2; 4.2 * $2 = $8.4 => min 50 => 50
    expect(calculateFootingsSteelBarChairCost(14, makePayload())).toBe(50);
  });

  /**
   * Test: Footings concrete supply cost calculation
   * Verifies that: cost = max(minimum, perimeter * (width/1000) * (depth/1000) * rate)
   * For perimeter 14m, width 300mm, depth 400mm, rate $90, minimum $100: result should be $151.2
   */
  test("Footings concrete supply cost: max(min, perimeter*(w/1000)*(d/1000)*rate)", () => {
  const payload = makePayload();
  // 14 * 0.3 * 0.4 = 1.68 * 90 = 151.2, min=100 => result=151.2
  expect(calculateFootingsConcreteSupplycost(14, payload)).toBeCloseTo(151.2, 2);
});
});

/**
 * Test suite for end-to-end cost calculation integration tests.
 * Tests the full calculateCost() function with realistic payloads combining
 * all cost components (geometry, materials, pumps, finishes, footings).
 */
test.describe("Integration: calculateCost()", () => {
  /**
   * Test: Full end-to-end cost calculation
   * Verifies that calculateCost() correctly combines all cost components for:
   * - Rectangle 4m x 3m (area 12m², perimeter 14m)
   * - Slab thickness 100mm (volume 1.2m³)
   * - Coloured concrete enabled
   * - Footings required (width 300mm, depth 400mm)
   * Expected total: $4361.2
   */
  test("End-to-end on a realistic payload", async () => {
    const payload = makePayload({
      // geometry: one rectangle 4m x 3m => area 12 m^2, perimeter 14 m
      // thickness: 100mm => volume 12 * 0.1 = 1.2 m^3
      cosmeticOptions: { colouredConcrete: true },
      footingsOptions: {
        footingsRequired: true,
        footingsWidth: 300,
        footingsDepth: 400,
      },
    });

    const total = await calculateCost(payload);

   
    expect(total).toBeCloseTo(4361.2, 2);
  });

  /**
   * Test: Honors -1 ignore flags
   * Verifies that setting costs to -1 disables those cost components
   * Tests with polyLiner, slabSteel, and barChairs set to -1
   * Expects total to be less than baseline $4310 due to disabled components
   */
  test("Honors -1 ignore flags where applicable", async () => {
    const payload = makePayload({
      costs: {
        polyLiner: -1,
        slabSteel: -1,
        barChairs: -1,
      },
    });

    const total = await calculateCost(payload);
    // Ensure those three components are zeroed; sanity check that total is less than baseline 4310
    expect(total).toBeLessThan(4310);
  });
});
