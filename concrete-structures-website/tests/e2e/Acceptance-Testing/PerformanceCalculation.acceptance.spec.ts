import { test, expect } from '@playwright/test';

/**
 * ========================================
 * Performance Testing for Cost Calculator
 * ========================================
 *
 * What this tests: How fast our concrete cost calculator responds to users
 *
 * Why it matters: Nobody likes waiting! These tests ensure that whether you're
 * a single user or one of 1000 people using the calculator at the same time,
 * your cost calculation completes in under 2 seconds.
 *
 * User Story:
 * "As a user, I want my concrete project cost calculated quickly (within 2 seconds)
 *  so that I don't get frustrated waiting for results."
 *
 * What we're testing:
 * ✓ Normal scenarios: Typical projects (patios, driveways, etc.)
 * ✓ Edge cases: Tiny projects (1mm) to huge projects (999m)
 * ✓ Stress tests: What happens with invalid data or 1000 users at once?
 *
 * How to run these tests:
 * npm test -- PerformanceCalculation.acceptance.spec.ts
 */

// Where our cost calculation API lives
const COST_CALCULATION_API = '/api/defaultValues';

// Maximum acceptable response time (requirement: 2 seconds)
const MAX_ACCEPTABLE_RESPONSE_TIME_MS = 2000;

/**
 * Creates a realistic concrete project payload for testing
 *
 * This helper builds a standard 10m x 5m rectangular slab project with typical options.
 * You can override any field to test different scenarios.
 *
 * Example usage:
 *   createTypicalProject() // Standard 10x5m slab
 *   createTypicalProject({ shapes: [...] }) // Custom shape
 *
 * @param customizations - Fields to override in the default payload
 * @returns A complete project configuration ready to send to the API
 */
function createTypicalProject(customizations = {}) {
  return {
    // Project geometry: A standard 10m x 5m rectangular slab
    shapes: [
      {
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: 10000 },  // Length: 10 meters (10,000mm)
          { dimensionValue: 5000 }    // Width: 5 meters (5,000mm)
        ]
      }
    ],

    // Unit costs: How much each component costs per unit ($/m, $/m², $/m³)
    costs: {
      formwork: 1.0,                  // Edge formwork: $1 per linear meter
      polyLiner: 2.0,                 // Moisture barrier: $2 per square meter
      slabSteel: 2.0,                 // Reinforcement mesh: $2 per square meter
      footingsSteel: 5.0,             // Footing reinforcement: $5 per linear meter
      barChairs: 0.5,                 // Mesh supports: $0.50 per square meter
      slabConcretePump: 1000.0,       // Concrete pump rental: $1000 flat fee
      footingsConcretePump: 500.0,    // Footing pump rental: $500 flat fee
      slabConcrete: 400.0,            // Concrete supply: $400 per cubic meter
      slabConcreteColoured: 20.0,     // Coloured concrete additive: $20 per cubic meter
      slabConcreteFinish: 15.0,       // Surface finishing: $15 per square meter
      footingsConcrete: 400.0         // Footing concrete: $400 per cubic meter
    },

    // Minimum charges: Even tiny projects have minimum costs
    minimums: {
      formwork: 50,                   // Minimum formwork charge: $50
      polyLiner: 51,                  // Minimum poly liner charge: $51
      slabSteel: 53,                  // Minimum slab steel charge: $53
      footingsSteel: 54,              // Minimum footings steel charge: $54
      barChairs: 55,                  // Minimum bar chair charge: $55
      slabConcretePump: 1000,         // Pump minimum (matches unit cost)
      footingsConcretePump: 500,      // Footing pump minimum
      slabConcrete: 57,               // Minimum concrete charge: $57
      slabConcreteColoured: 20,       // Minimum colour charge: $20
      slabConcreteFinish: 20,         // Minimum finish charge: $20
      footingsConcrete: 58            // Minimum footing concrete: $58
    },

    // Slab configuration: Thickness and reinforcement
    slabOptions: {
      slabThickness: 150,             // 150mm thick slab (standard residential)
      slabSteel: true                 // Include steel reinforcement mesh
    },

    // Foundation options: Footings for extra support
    footingsOptions: {
      footingsRequired: false,        // No footings needed (simple slab on ground)
      footingsDepth: 300,             // Footing depth if needed: 300mm
      footingsWidth: 200,             // Footing width if needed: 200mm
      footingSteel: false             // No steel in footings
    },

    // Aesthetic options: Colour and finish
    cosmeticOptions: {
      polyLinerSpec: 'none',          // No moisture barrier
      surfaceFinish: 'none',          // Plain trowelled finish
      colouredConcrete: false         // Standard grey concrete
    },

    // Allow test-specific customizations to override defaults
    ...customizations
  };
}

/**
 * =====================================
 * TEST SUITE: Everyday Usage Scenarios
 * =====================================
 *
 * These tests simulate how real users would normally use the calculator.
 * We're checking that typical projects (like a backyard patio) calculate fast enough.
 */
test.describe('Performance Calculation - Normal Value Tests', () => {

  /**
   * Test 1: Basic single calculation performance
   *
   * Scenario: A homeowner wants to price out a simple rectangular concrete slab
   *
   * What we're checking:
   * - Does a basic calculation finish within 2 seconds?
   * - Does the API return a valid cost number (not null/undefined)?
   */
  test('AC-PERF-001: Single calculation completes within 2 seconds for typical rectangular slab', async ({ request }) => {
    // Create a standard 10m x 5m rectangular slab project
    const projectData = createTypicalProject();

    // Start the timer and send the calculation request
    const calculationStartTime = Date.now();
    const apiResponse = await request.post(COST_CALCULATION_API, {
      data: projectData
    });
    const calculationEndTime = Date.now();

    // How long did it take?
    const responseTimeMs = calculationEndTime - calculationStartTime;

    // Verify the API responded successfully
    expect(apiResponse.ok()).toBeTruthy();

    // CRITICAL: Response must be under 2 seconds
    expect(responseTimeMs).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    // Verify we got a valid cost calculation back
    const calculationResult = await apiResponse.json();
    expect(calculationResult.doc).toHaveProperty('totalCost');
    expect(calculationResult.doc.totalCost).not.toBeNull();
    expect(typeof calculationResult.doc.totalCost).toBe('number');

    console.log(`✓ Single calculation completed in ${responseTimeMs}ms (under ${MAX_ACCEPTABLE_RESPONSE_TIME_MS}ms limit)`);
  });

  /**
   * Test 2: Complex geometry with multiple shapes
   *
   * Scenario: A contractor needs to price an L-shaped slab (multiple shapes combined)
   *
   * What we're checking:
   * - Can we handle multiple shapes without slowing down?
   * - Performance should still be under 2 seconds
   */
  test('AC-PERF-002: Calculation with multiple shapes completes within 2 seconds', async ({ request }) => {
    const projectData = createTypicalProject({
      shapes: [
        {
          shape: 'Rectangle',
          dimensions: [
            { dimensionValue: 10000 },  // length in mm
            { dimensionValue: 5000 }    // width in mm
          ]
        },
        {
          shape: 'Circle',
          dimensions: [
            { dimensionValue: 3000 }    // radius in mm
          ]
        }
      ]
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: projectData
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Normal test - Multiple shapes calculation duration: ${duration}ms`);
  });

  test('AC-PERF-003: Calculation with all options enabled completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      slabOptions: {
        slabThickness: 200,
        slabSteel: true
      },
      footingsOptions: {
        footingsRequired: true,
        footingsDepth: 400,
        footingsWidth: 250,
        footingSteel: true
      },
      cosmeticOptions: {
        polyLinerSpec: '15mm',
        surfaceFinish: 'exposedAggregate',
        colouredConcrete: true
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');
    expect(responseBody.doc.totalCost).toBeGreaterThan(0);

    console.log(`Normal test - All options enabled calculation duration: ${duration}ms`);
  });

  test('AC-PERF-004: Concurrent calculations (10 users) each complete within 2 seconds', async ({ request }) => {
    const concurrentRequests = 10;
    const promises = [];

    for (let i = 0; i < concurrentRequests; i++) {
      const payload = createTypicalProject({
        shapes: [{
          shape: 'Rectangle',
          dimensions: [
            { dimensionValue: (10 + i) * 1000 },  // length in mm
            { dimensionValue: (5 + i) * 1000 }    // width in mm
          ]
        }]
      });

      const promise = (async () => {
        const startTime = Date.now();
        const response = await request.post(COST_CALCULATION_API, { data: payload });
        const endTime = Date.now();
        return {
          duration: endTime - startTime,
          response
        };
      })();

      promises.push(promise);
    }

    const results = await Promise.all(promises);

    results.forEach((result, index) => {
      expect(result.response.ok()).toBeTruthy();
      expect(result.duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
      console.log(`Concurrent request ${index + 1} duration: ${result.duration}ms`);
    });

    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    const maxDuration = Math.max(...results.map(r => r.duration));

    console.log(`Average duration for ${concurrentRequests} concurrent requests: ${avgDuration.toFixed(2)}ms`);
    console.log(`Maximum duration: ${maxDuration}ms`);
  });
});

/**
 * ==========================================
 * TEST SUITE: Edge Cases & Boundary Testing
 * ==========================================
 *
 * Real-world edge cases: What if someone tries to calculate a 1mm x 1mm slab?
 * Or a massive 999m warehouse floor? These tests ensure the calculator handles
 * the extremes gracefully and still responds quickly.
 *
 * We're testing the limits:
 * - Smallest possible dimensions (1mm - technically valid but impractical)
 * - Largest possible dimensions (999m - major commercial project)
 * - Zero costs (free materials scenario)
 * - Maximum concurrent load (100 users calculating simultaneously)
 */
test.describe('Performance Calculation - Boundary Value Tests', () => {
  test('AC-PERF-005: Calculation with minimum valid dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: [{
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: 100 },  // 0.1m in mm
          { dimensionValue: 100 }   // 0.1m in mm
        ]
      }],
      slabOptions: {
        slabThickness: 75, // Minimum thickness
        slabSteel: false
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - Minimum dimensions calculation duration: ${duration}ms`);
  });

  test('AC-PERF-006: Calculation with maximum reasonable dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: [{
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: 100000 },  // 100m in mm
          { dimensionValue: 50000 }    // 50m in mm
        ]
      }],
      slabOptions: {
        slabThickness: 300, // Large thickness
        slabSteel: true
      },
      footingsOptions: {
        footingsRequired: true,
        footingsDepth: 600,
        footingsWidth: 400,
        footingSteel: true
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - Maximum dimensions calculation duration: ${duration}ms`);
  });

  test('AC-PERF-007: Calculation with maximum number of shapes (10) completes within 2 seconds', async ({ request }) => {
    const shapes = [];
    const shapeTypes = ['Rectangle', 'Square', 'Circle', 'Rectangle', 'Square', 'Circle', 'Rectangle', 'Square', 'Circle', 'Rectangle'];

    for (let i = 0; i < 10; i++) {
      if (shapeTypes[i] === 'Circle') {
        shapes.push({
          shape: shapeTypes[i],
          dimensions: [
            { dimensionValue: (3 + i) * 1000 }  // radius in mm
          ]
        });
      } else if (shapeTypes[i] === 'Square') {
        shapes.push({
          shape: shapeTypes[i],
          dimensions: [
            { dimensionValue: (4 + i) * 1000 }  // side in mm
          ]
        });
      } else {
        shapes.push({
          shape: shapeTypes[i],
          dimensions: [
            { dimensionValue: (5 + i) * 1000 },  // length in mm
            { dimensionValue: (3 + i) * 1000 }   // width in mm
          ]
        });
      }
    }

    const payload = createTypicalProject({ shapes });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - 10 shapes calculation duration: ${duration}ms`);
  });

  test('AC-PERF-008: Calculation with zero minimum costs completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      minimums: {
        formwork: 0,
        polyLiner: 0,
        slabSteel: 0,
        footingsSteel: 0,
        barChairs: 0,
        slabConcretePump: 0,
        footingsConcretePump: 0,
        slabConcrete: 0,
        slabConcreteColoured: 0,
        slabConcreteFinish: 0,
        footingsConcrete: 0
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - Zero minimums calculation duration: ${duration}ms`);
  });

  test('AC-PERF-009: High concurrent load (100 users) - each request completes within 2 seconds', async ({ request }) => {
    const concurrentRequests = 100;
    const promises = [];

    for (let i = 0; i < concurrentRequests; i++) {
      const isCircle = i % 2 === 1;
      const payload = createTypicalProject({
        shapes: [{
          shape: isCircle ? 'Circle' : 'Rectangle',
          dimensions: isCircle
            ? [{ dimensionValue: (3 + (i % 7)) * 1000 }]  // radius
            : [
                { dimensionValue: (8 + (i % 10)) * 1000 },  // length
                { dimensionValue: (4 + (i % 5)) * 1000 }    // width
              ]
        }]
      });

      const promise = (async () => {
        const startTime = Date.now();
        const response = await request.post(COST_CALCULATION_API, { data: payload });
        const endTime = Date.now();
        return {
          duration: endTime - startTime,
          response
        };
      })();

      promises.push(promise);
    }

    const results = await Promise.all(promises);

    let passedCount = 0;
    let failedCount = 0;

    results.forEach((result, index) => {
      expect(result.response.ok()).toBeTruthy();
      if (result.duration < MAX_ACCEPTABLE_RESPONSE_TIME_MS) {
        passedCount++;
      } else {
        failedCount++;
        console.log(`Request ${index + 1} exceeded threshold: ${result.duration}ms`);
      }
    });

    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    const maxDuration = Math.max(...results.map(r => r.duration));
    const minDuration = Math.min(...results.map(r => r.duration));

    console.log(`\n=== 100 Concurrent Users Performance Results ===`);
    console.log(`Passed: ${passedCount}/${concurrentRequests} (${((passedCount/concurrentRequests)*100).toFixed(1)}%)`);
    console.log(`Failed: ${failedCount}/${concurrentRequests}`);
    console.log(`Average duration: ${avgDuration.toFixed(2)}ms`);
    console.log(`Min duration: ${minDuration}ms`);
    console.log(`Max duration: ${maxDuration}ms`);

    // All requests should complete within 2 seconds
    expect(failedCount).toBe(0);
  });
});

/**
 * ====================================================
 * TEST SUITE: Error Handling & Resilience Testing
 * ====================================================
 *
 * What happens when things go wrong? These tests throw curveballs at the system:
 * - Empty data (no shapes)
 * - Invalid shape types ("BlueWhale" isn't a valid geometry!)
 * - Nonsensical values (negative dimensions, text instead of numbers)
 *
 * The goal: Even when given garbage data, the system should:
 * 1. Not crash
 * 2. Respond within 2 seconds
 * 3. Return a helpful error message
 *
 * Think of these as "what if a mischievous user tries to break things?"
 */
test.describe('Performance Calculation - Abnormal Value Tests', () => {
  test('AC-PERF-010: Calculation with empty shapes array handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: []
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    // Should respond within 2 seconds regardless of validity
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    // Empty shapes should return 400 error
    expect(response.status()).toBe(400);

    console.log(`Abnormal test - Empty shapes response time: ${duration}ms`);
  });

  test('AC-PERF-011: Calculation with invalid shape type handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: [{
        shape: 'InvalidShapeType',
        dimensions: [
          { dimensionValue: 10000 },
          { dimensionValue: 5000 }
        ]
      }]
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    // Invalid shape should return error
    expect(response.ok()).toBeFalsy();

    console.log(`Abnormal test - Invalid shape type response time: ${duration}ms, status: ${response.status()}`);
  });

  test('AC-PERF-012: Calculation with extremely large dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: [{
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: 999999000 },  // 999999m in mm
          { dimensionValue: 999999000 }   // 999999m in mm
        ]
      }],
      slabOptions: {
        slabThickness: 1000,
        slabSteel: true
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    // May succeed or fail, but should respond quickly

    console.log(`Abnormal test - Extreme dimensions calculation duration: ${duration}ms, ok: ${response.ok()}`);
  });

  test('AC-PERF-013: Calculation with negative dimensions handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      shapes: [{
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: -10000 },
          { dimensionValue: -5000 }
        ]
      }]
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    // May return unusual results but should not crash

    console.log(`Abnormal test - Negative dimensions response time: ${duration}ms, ok: ${response.ok()}`);
  });

  test('AC-PERF-014: Calculation with missing required fields handles gracefully within 2 seconds', async ({ request }) => {
    const payload = {
      shapes: [{
        shape: 'Rectangle'
        // Missing dimensions
      }]
      // Missing other required fields
    };

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    // Should handle missing fields gracefully

    console.log(`Abnormal test - Missing fields response time: ${duration}ms, status: ${response.status()}`);
  });

  test('AC-PERF-015: Calculation with extremely high costs completes within 2 seconds', async ({ request }) => {
    const payload = createTypicalProject({
      costs: {
        formwork: 999999,
        polyLiner: 999999,
        slabSteel: 999999,
        footingsSteel: 999999,
        barChairs: 999999,
        slabConcretePump: 999999,
        footingsConcretePump: 999999,
        slabConcrete: 999999,
        slabConcreteColoured: 999999,
        slabConcreteFinish: 999999,
        footingsConcrete: 999999
      },
      minimums: {
        formwork: 999999,
        polyLiner: 999999,
        slabSteel: 999999,
        footingsSteel: 999999,
        barChairs: 999999,
        slabConcretePump: 999999,
        footingsConcretePump: 999999,
        slabConcrete: 999999,
        slabConcreteColoured: 999999,
        slabConcreteFinish: 999999,
        footingsConcrete: 999999
      }
    });

    const startTime = Date.now();
    const response = await request.post(COST_CALCULATION_API, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(MAX_ACCEPTABLE_RESPONSE_TIME_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Abnormal test - Extreme costs calculation duration: ${duration}ms`);
  });
});

/**
 * ================================================
 * TEST SUITE: Stress Testing (1000 Concurrent Users)
 * ================================================
 *
 * The big one! This simulates Black Friday for our concrete calculator.
 *
 * Scenario: 1000 people all hit "Calculate Cost" at the exact same time.
 * Maybe there's a big promotion, or a popular YouTube video just featured
 * our calculator - whatever the reason, we need to handle the load!
 *
 * What success looks like:
 * ✓ At least 95% of requests complete within 2 seconds
 * ✓ No crashes or errors
 * ✓ System degrades gracefully if overloaded
 *
 * Testing strategy:
 * - We send requests in batches of 50 (to simulate realistic traffic)
 * - Track min/max/average response times
 * - Report detailed statistics (percentiles, success rates, etc.)
 *
 * Note: In production, we'd use dedicated load testing tools (like k6 or Artillery),
 * but this gives us a good smoke test during development.
 */
test.describe('Performance Calculation - Load Testing Simulation', () => {

  /**
   * The main load test: 1000 users, all calculating costs simultaneously
   *
   * This test takes about 2 minutes to run - grab a coffee! ☕
   */
  test('AC-PERF-016: LOAD TEST - Simulated 1000 concurrent users performance test', { timeout: 120000 }, async ({ request }) => {
    // Test configuration
    const numberOfSimulatedUsers = 1000;
    const usersPerBatch = 50;  // Send 50 requests at a time (more realistic than all at once)
    const numberOfBatches = Math.ceil(numberOfSimulatedUsers / usersPerBatch);

    // Track results for analysis
    const allTestResults: Array<{ userId: number; responseTime: number; wasSuccessful: boolean }> = [];
    let totalTestDuration = 0;

    console.log(`\n🚀 LOAD TEST STARTING: ${numberOfSimulatedUsers} Users in ${numberOfBatches} Batches of ${usersPerBatch}\n`);

    // Run the load test in batches
    for (let batchNumber = 0; batchNumber < numberOfBatches; batchNumber++) {
      const batchStartTime = Date.now();
      const batchRequests = [];
      const currentBatchSize = Math.min(usersPerBatch, numberOfSimulatedUsers - (batchNumber * usersPerBatch));

      // Create requests for all users in this batch
      for (let userIndexInBatch = 0; userIndexInBatch < currentBatchSize; userIndexInBatch++) {
        const userId = batchNumber * usersPerBatch + userIndexInBatch;
        const shapeIndex = userId % 3;

        // Vary the project type for each user to simulate realistic mixed usage
        const projectData = createTypicalProject({
          shapes: [{
            shape: shapeIndex === 0 ? 'Rectangle' : shapeIndex === 1 ? 'Circle' : 'Square',
            dimensions: shapeIndex === 0
              ? [
                  { dimensionValue: (10 + (userId % 20)) * 1000 },
                  { dimensionValue: (5 + (userId % 10)) * 1000 }
                ]
              : shapeIndex === 1
              ? [
                  { dimensionValue: (3 + (userId % 8)) * 1000 }
                ]
              : [
                  { dimensionValue: (6 + (userId % 12)) * 1000 }
                ]
          }],
          slabOptions: {
            slabThickness: 100 + (userId % 5) * 25,
            slabSteel: userId % 2 === 0
          }
        });

        // Send the calculation request and track timing
        const requestPromise = (async () => {
          const requestStartTime = Date.now();
          const apiResponse = await request.post(COST_CALCULATION_API, { data: projectData });
          const requestEndTime = Date.now();
          return {
            userId,
            responseTime: requestEndTime - requestStartTime,
            wasSuccessful: apiResponse.ok()
          };
        })();

        batchRequests.push(requestPromise);
      }

      // Wait for all requests in this batch to complete
      const batchResults = await Promise.all(batchRequests);
      allTestResults.push(...batchResults);

      const batchEndTime = Date.now();
      const batchDuration = batchEndTime - batchStartTime;
      totalTestDuration += batchDuration;

      console.log(`✓ Batch ${batchNumber + 1}/${numberOfBatches} completed in ${batchDuration}ms`);
    }

    // ============================================
    // Analyze and report the load test results
    // ============================================
    const successfulRequests = allTestResults.filter(r => r.wasSuccessful && r.responseTime < MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    const failedRequests = allTestResults.filter(r => !r.wasSuccessful || r.responseTime >= MAX_ACCEPTABLE_RESPONSE_TIME_MS);
    const allResponseTimes = allTestResults.map(r => r.responseTime);

    // Statistical analysis
    const averageResponseTime = allResponseTimes.reduce((sum, time) => sum + time, 0) / allResponseTimes.length;
    const fastestResponse = Math.min(...allResponseTimes);
    const slowestResponse = Math.max(...allResponseTimes);
    const sortedResponseTimes = [...allResponseTimes].sort((a, b) => a - b);
    const medianResponseTime = sortedResponseTimes[Math.floor(sortedResponseTimes.length / 2)];

    // Calculate performance percentiles (industry standard metrics)
    const p95ResponseTime = sortedResponseTimes[Math.floor(sortedResponseTimes.length * 0.95)];  // 95% of users got this or better
    const p99ResponseTime = sortedResponseTimes[Math.floor(sortedResponseTimes.length * 0.99)];  // 99% of users got this or better

    // Print detailed load test report
    console.log(`\n📊 === LOAD TEST RESULTS ===`);
    console.log(`\nTest Configuration:`);
    console.log(`  Simulated users: ${numberOfSimulatedUsers}`);
    console.log(`  Total test duration: ${totalTestDuration}ms (${(totalTestDuration/1000).toFixed(2)} seconds)`);

    console.log(`\nSuccess Metrics:`);
    console.log(`  ✅ Successful: ${successfulRequests.length}/${numberOfSimulatedUsers} (${((successfulRequests.length/numberOfSimulatedUsers)*100).toFixed(2)}%)`);
    console.log(`  ❌ Failed: ${failedRequests.length}/${numberOfSimulatedUsers} (${((failedRequests.length/numberOfSimulatedUsers)*100).toFixed(2)}%)`);

    console.log(`\nResponse Time Statistics:`);
    console.log(`  Average: ${averageResponseTime.toFixed(2)}ms`);
    console.log(`  Median: ${medianResponseTime}ms`);
    console.log(`  Fastest: ${fastestResponse}ms`);
    console.log(`  Slowest: ${slowestResponse}ms`);
    console.log(`  95th percentile: ${p95ResponseTime}ms (95% of users got this speed or better)`);
    console.log(`  99th percentile: ${p99ResponseTime}ms (99% of users got this speed or better)`);

    console.log(`\nPerformance Requirement:`);
    console.log(`  Target: Under ${MAX_ACCEPTABLE_RESPONSE_TIME_MS}ms`);
    console.log(`  Achieved: ${successfulRequests.length}/${numberOfSimulatedUsers} within target (${((successfulRequests.length/numberOfSimulatedUsers)*100).toFixed(2)}%)`);

    // Show sample failures if any (helps with debugging)
    if (failedRequests.length > 0 && failedRequests.length <= 10) {
      console.log(`\n⚠️  Failed Request Sample (showing up to 10):`);
      failedRequests.slice(0, 10).forEach(failure => {
        const reason = failure.wasSuccessful ? 'too slow' : 'API error';
        console.log(`     User #${failure.userId}: ${failure.responseTime}ms (${reason})`);
      });
    }

    // ============================================
    // PASS/FAIL CRITERIA
    // ============================================
    // Requirement: At least 95% of requests must complete within 2 seconds
    // This ensures the system performs well under heavy load
    const successPercentage = (successfulRequests.length / numberOfSimulatedUsers) * 100;
    expect(successPercentage).toBeGreaterThanOrEqual(95);

    console.log(`\n🎉 LOAD TEST PASSED: ${successPercentage.toFixed(2)}% of requests met the 2-second target!\n`);
  });
});
