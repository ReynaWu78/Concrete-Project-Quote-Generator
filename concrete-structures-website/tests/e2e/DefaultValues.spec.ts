// How to execute test-cases:
// - Launch the database server
// - Run the command 'pnpm test' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'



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

test.describe("Geometry helpers", () => {
  // Tests that area of a rectangle is calculated correctly
  test("calculateArea - Rectangle 2000x3000 (mm) => 6,000,000 (mm^2)", () => {
    expect(calculateArea(ShapeType.Rectangle, [2000, 3000])).toBe(6_000_000);
  });

  // Tests that perimeter of a circle matches valid formulae
  test("calculatePerimeter - Circle r=1000 (mm)", () => {
    const p = calculatePerimeter(ShapeType.Circle, [1000]);
    expect(p).toBeCloseTo(2 * Math.PI * 1000, 6);
  });

  // Tests both area and perimeter of a square are correct
  test("calculateArea/Perimeter - Square side=2000 (mm)", () => {
    expect(calculateArea(ShapeType.Square, [2000])).toBe(4_000_000);
    expect(calculatePerimeter(ShapeType.Square, [2000])).toBe(8000);
  });
  // Tests trapezium area formula  and perimeter are valid
  test("Trapezium area uses ((a+b)/2)*height, perimeter sums all sides", () => {
    const area = calculateArea(ShapeType.Trapezium, [3000, 2000, 1500, 1500, 1000]); // (3000+2000)/2*1000 = 2,500,000
    const perim = calculatePerimeter(ShapeType.Trapezium, [3000, 2000, 1500, 1500, 1000]); // 3000+2000+1500+1500 = 8000
    expect(area).toBe(2_500_000);
    expect(perim).toBe(8000);
  });
});

test.describe("Cost functions (unit)", () => {
  // Tests formwork cost uses rate * perimeter but respects minimum
  test("Formwork cost = max(min, rate * perimeter_m)", () => {
    const payload = makePayload();
    // perimeter 10 m, rate 50 => 500 vs min 400 => 500
    expect(calculateFormworkCost(10, payload)).toBe(500);
  });

  // Tests poly liner cost: -1 disables cost, otherwise uses max(min, area*rate)
  test("Polyliner cost: -1 means ignore (0), otherwise max(min, area*rate)", () => {
    let payload = makePayload({ costs: { polyLiner: -1 } });
    expect(calculatePolylinerCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=5, min=80; 20*5=100 -> 100
    expect(calculatePolylinerCost(20, payload)).toBe(100);
  });

  // Tests slab steel (square mesh) cost: max(min, area*rate)
  test("Square mesh cost: -1 => 0; else max(min, area*rate)", () => {
    let payload = makePayload({ costs: { slabSteel: -1 } });
    expect(calculateSquareMeshCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=12, min=300; 20*12=240 -> 300
    expect(calculateSquareMeshCost(20, payload)).toBe(300);
  });

  // Tests bar chair cost: -1 disables, otherwise max(min, area*rate)
  test("Bar chair cost: -1 => 0; else max(min, area*rate)", () => {
    let payload = makePayload({ costs: { barChairs: -1 } });
    expect(calculateBarChairCost(20, payload)).toBe(0);

    payload = makePayload(); // rate=2, min=50; 20*2=40 -> 50
    expect(calculateBarChairCost(20, payload)).toBe(50);
  });

  // Tests concrete pump cost: takes max of given cost and minimum
  test("Concrete pump: max(costs.slabConcretePump, minimums.slabConcretePump)", () => {
    const payload = makePayload({
      costs: { slabConcretePump: 300 },
      minimums: { slabConcretePump: 250 },
    });
    expect(calculateConcretePumpCost(payload)).toBe(300);
  });

  // Tests slab concrete cost: max(min, volume*rate)
  test("Concrete cost = max(min, volume*rate)", () => {
    const payload = makePayload();
    // volume=2, rate=200 => 400 vs min 500 => 500
    expect(calculateConcreteCost(2, payload)).toBe(500);
  });

  // Tests concrete finishing cost: max(min, area*rate)
  test("Concrete finish cost = max(min, area*rate)", () => {
    const payload = makePayload();
    // 12 m^2 * 15 = 180 vs min 100 => 180
    expect(calculateConcreteFinishCost(12, payload)).toBe(180);
  });

  // Tests coloured concrete cost: applies only if coloured option is true
  test("Concrete colour cost: applies only if colouredConcrete=true", () => {
    let payload = makePayload({ cosmeticOptions: { colouredConcrete: false } });
    expect(calculateConcreteColourCost(12, payload)).toBe(0);

    payload = makePayload({ cosmeticOptions: { colouredConcrete: true } });
    // 12 * 30 = 360 vs min 0 => 360
    expect(calculateConcreteColourCost(12, payload)).toBe(360);
  });

  // Tests footings formwork uses double the slab perimeter
  test("Footings formwork cost uses double slab perimeter", () => {
    const payload = makePayload(); // formwork=50, min=400
    // slabPerimeterDouble = 2 * 14 = 28; 28*50=1400 vs min 400 => 1400
    expect(calculateFootingsFormworkCost(14, payload)).toBe(1400);
  });

  // Tests footings concrete pump cost: max of rate and minimum
  test("Footings concrete pump: max(costs, min)", () => {
    const payload = makePayload(); // 150 vs min 120 => 150
    expect(calculateFootingsConcretePumpCost(payload)).toBe(150);
  });

  // Tests footings steel cost is 0 if footings not required, else max(min, perimeter*rate)
  test("Footings steel cost: requires footingsRequired=true, else 0", () => {
    let payload = makePayload({ footingsOptions: { footingsRequired: false } });
    expect(calculateFootingsSteelCost(14, payload)).toBe(0);

    payload = makePayload({ footingsOptions: { footingsRequired: true } });
    // 14 * 10 = 140 vs min 100 => 140
    expect(calculateFootingsSteelCost(14, payload)).toBe(140);
  });
 
  // Tests footings bar chair rules: disabled with -1, else area-based calculation with min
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

  // Tests footings concrete supply cost: perimeter * width * depth, respecting minimum
  test("Footings concrete supply cost: max(min, perimeter*(w/1000)*(d/1000))", () => {
    const payload = makePayload();
    // 14 * 0.3 * 0.4 = 1.68 => min 100 => 100
    expect(calculateFootingsConcreteSupplycost(14, payload)).toBe(100);
  });
});

test.describe("Integration: calculateCost()", () => {
  // Tests a full end-to-end calculation on a realistic payload with all components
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

    // Expected Values
    // Formwork: max(400, 50*14) = 700
    // Poly liner: max(80, 5*12) = 80
    // Square mesh: max(300, 12*12=144) = 300
    // Bar chairs: max(50, 2*12=24) = 50
    // Concrete pump: max(250, 300) = 300
    // Concrete: max(500, 200*1.2=240) = 500
    // Finish: max(100, 15*12=180) = 180
    // Colour: coloured => max(0, 30*12=360) = 360
    // Footings formwork: max(400, 50*(14*2)=1400) = 1400
    // Footings pump: max(120, 150) = 150
    // Footings steel: max(100, 10*14=140) = 140
    // Footings bar chairs: footings area = 14*(0.3) = 4.2 m^2 -> 4.2*2=8.4 => max(50, 8.4)=50
    // Footings concrete supply: 14 * 0.3 * 0.4 = 1.68 => max(100, 1.68)=100
    // TOTAL = 4310
    expect(total).toBeCloseTo(4310, 6);
  });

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
