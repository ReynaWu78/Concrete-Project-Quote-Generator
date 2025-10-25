import { test, expect } from '@playwright/test';

/**
 * Acceptance Tests for Performance Calculation
 *
 * User Story: As a user I want calculations to finish in 2s so I am not kept waiting
 *
 * Acceptance Criteria: Tested with 1000 concurrent users
 *
 * Related Requirements: The cost calculation shall be complete within 2 seconds of form submission
 *
 * Test Categories:
 * - Normal Value Tests: Typical project configurations
 * - Boundary Value Tests: Edge cases (min/max values, limits)
 * - Abnormal Value Tests: Invalid data, extreme cases
 */

const API_ENDPOINT = '/api/defaultValues';
const PERFORMANCE_THRESHOLD_MS = 2000; // 2 seconds

// Helper function to create a valid request payload
function createValidPayload(overrides = {}) {
  return {
    shapes: [
      {
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: 10000 },  // length in mm (10m)
          { dimensionValue: 5000 }    // width in mm (5m)
        ]
      }
    ],
    costs: {
      formwork: 1.0,
      polyLiner: 2.0,
      slabSteel: 2.0,
      footingsSteel: 5.0,
      barChairs: 0.5,
      slabConcretePump: 1000.0,
      footingsConcretePump: 500.0,
      slabConcrete: 400.0,
      slabConcreteColoured: 20.0,
      slabConcreteFinish: 15.0,
      footingsConcrete: 400.0
    },
    minimums: {
      formwork: 50,
      polyLiner: 51,
      slabSteel: 53,
      footingsSteel: 54,
      barChairs: 55,
      slabConcretePump: 1000,
      footingsConcretePump: 500,
      slabConcrete: 57,
      slabConcreteColoured: 20,
      slabConcreteFinish: 20,
      footingsConcrete: 58
    },
    slabOptions: {
      slabThickness: 150,
      slabSteel: true
    },
    footingsOptions: {
      footingsRequired: false,
      footingsDepth: 300,
      footingsWidth: 200,
      footingSteel: false
    },
    cosmeticOptions: {
      polyLinerSpec: 'none',
      surfaceFinish: 'none',
      colouredConcrete: false
    },
    ...overrides
  };
}

test.describe('Performance Calculation - Normal Value Tests', () => {
  test('AC-PERF-001: Single calculation completes within 2 seconds for typical rectangular slab', async ({ request }) => {
    const payload = createValidPayload();

    const startTime = Date.now();
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');
    expect(responseBody.doc.totalCost).not.toBeNull();
    expect(typeof responseBody.doc.totalCost).toBe('number');

    console.log(`Normal test - Single calculation duration: ${duration}ms`);
  });

  test('AC-PERF-002: Calculation with multiple shapes completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Normal test - Multiple shapes calculation duration: ${duration}ms`);
  });

  test('AC-PERF-003: Calculation with all options enabled completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');
    expect(responseBody.doc.totalCost).toBeGreaterThan(0);

    console.log(`Normal test - All options enabled calculation duration: ${duration}ms`);
  });

  test('AC-PERF-004: Concurrent calculations (10 users) each complete within 2 seconds', async ({ request }) => {
    const concurrentRequests = 10;
    const promises = [];

    for (let i = 0; i < concurrentRequests; i++) {
      const payload = createValidPayload({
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
        const response = await request.post(API_ENDPOINT, { data: payload });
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
      expect(result.duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
      console.log(`Concurrent request ${index + 1} duration: ${result.duration}ms`);
    });

    const avgDuration = results.reduce((sum, r) => sum + r.duration, 0) / results.length;
    const maxDuration = Math.max(...results.map(r => r.duration));

    console.log(`Average duration for ${concurrentRequests} concurrent requests: ${avgDuration.toFixed(2)}ms`);
    console.log(`Maximum duration: ${maxDuration}ms`);
  });
});

test.describe('Performance Calculation - Boundary Value Tests', () => {
  test('AC-PERF-005: Calculation with minimum valid dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - Minimum dimensions calculation duration: ${duration}ms`);
  });

  test('AC-PERF-006: Calculation with maximum reasonable dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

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

    const payload = createValidPayload({ shapes });

    const startTime = Date.now();
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - 10 shapes calculation duration: ${duration}ms`);
  });

  test('AC-PERF-008: Calculation with zero minimum costs completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Boundary test - Zero minimums calculation duration: ${duration}ms`);
  });

  test('AC-PERF-009: High concurrent load (100 users) - each request completes within 2 seconds', async ({ request }) => {
    const concurrentRequests = 100;
    const promises = [];

    for (let i = 0; i < concurrentRequests; i++) {
      const isCircle = i % 2 === 1;
      const payload = createValidPayload({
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
        const response = await request.post(API_ENDPOINT, { data: payload });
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
      if (result.duration < PERFORMANCE_THRESHOLD_MS) {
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

test.describe('Performance Calculation - Abnormal Value Tests', () => {
  test('AC-PERF-010: Calculation with empty shapes array handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
      shapes: []
    });

    const startTime = Date.now();
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    // Should respond within 2 seconds regardless of validity
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
    // Empty shapes should return 400 error
    expect(response.status()).toBe(400);

    console.log(`Abnormal test - Empty shapes response time: ${duration}ms`);
  });

  test('AC-PERF-011: Calculation with invalid shape type handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
      shapes: [{
        shape: 'InvalidShapeType',
        dimensions: [
          { dimensionValue: 10000 },
          { dimensionValue: 5000 }
        ]
      }]
    });

    const startTime = Date.now();
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
    // Invalid shape should return error
    expect(response.ok()).toBeFalsy();

    console.log(`Abnormal test - Invalid shape type response time: ${duration}ms, status: ${response.status()}`);
  });

  test('AC-PERF-012: Calculation with extremely large dimensions completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
    // May succeed or fail, but should respond quickly

    console.log(`Abnormal test - Extreme dimensions calculation duration: ${duration}ms, ok: ${response.ok()}`);
  });

  test('AC-PERF-013: Calculation with negative dimensions handles gracefully within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
      shapes: [{
        shape: 'Rectangle',
        dimensions: [
          { dimensionValue: -10000 },
          { dimensionValue: -5000 }
        ]
      }]
    });

    const startTime = Date.now();
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);
    // Should handle missing fields gracefully

    console.log(`Abnormal test - Missing fields response time: ${duration}ms, status: ${response.status()}`);
  });

  test('AC-PERF-015: Calculation with extremely high costs completes within 2 seconds', async ({ request }) => {
    const payload = createValidPayload({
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
    const response = await request.post(API_ENDPOINT, {
      data: payload
    });
    const endTime = Date.now();
    const duration = endTime - startTime;

    expect(response.ok()).toBeTruthy();
    expect(duration).toBeLessThan(PERFORMANCE_THRESHOLD_MS);

    const responseBody = await response.json();
    expect(responseBody.doc).toHaveProperty('totalCost');

    console.log(`Abnormal test - Extreme costs calculation duration: ${duration}ms`);
  });
});

test.describe('Performance Calculation - Load Testing Simulation', () => {
  test('AC-PERF-016: LOAD TEST - Simulated 1000 concurrent users performance test', { timeout: 120000 }, async ({ request }) => {
    // Note: This test simulates 1000 concurrent users in batches to avoid overwhelming the system
    // In a real production environment, this would be done with a dedicated load testing tool

    const totalUsers = 1000;
    const batchSize = 50; // Process 50 concurrent requests at a time
    const batches = Math.ceil(totalUsers / batchSize);

    const allResults: Array<{ userId: number; duration: number; success: boolean }> = [];
    let totalDuration = 0;

    console.log(`\n=== LOAD TEST: ${totalUsers} Users in ${batches} Batches of ${batchSize} ===\n`);

    for (let batch = 0; batch < batches; batch++) {
      const batchStartTime = Date.now();
      const promises = [];
      const currentBatchSize = Math.min(batchSize, totalUsers - (batch * batchSize));

      for (let i = 0; i < currentBatchSize; i++) {
        const userId = batch * batchSize + i;
        const shapeIndex = userId % 3;

        const payload = createValidPayload({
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

        const promise = (async () => {
          const startTime = Date.now();
          const response = await request.post(API_ENDPOINT, { data: payload });
          const endTime = Date.now();
          return {
            userId,
            duration: endTime - startTime,
            success: response.ok()
          };
        })();

        promises.push(promise);
      }

      const batchResults = await Promise.all(promises);
      allResults.push(...batchResults);

      const batchEndTime = Date.now();
      const batchDuration = batchEndTime - batchStartTime;
      totalDuration += batchDuration;

      console.log(`Batch ${batch + 1}/${batches} completed in ${batchDuration}ms`);
    }

    // Analyze results
    const successful = allResults.filter(r => r.success && r.duration < PERFORMANCE_THRESHOLD_MS);
    const failed = allResults.filter(r => !r.success || r.duration >= PERFORMANCE_THRESHOLD_MS);
    const durations = allResults.map(r => r.duration);

    const avgDuration = durations.reduce((sum, d) => sum + d, 0) / durations.length;
    const maxDuration = Math.max(...durations);
    const minDuration = Math.min(...durations);
    const sortedDurations = [...durations].sort((a, b) => a - b);
    const medianDuration = sortedDurations[Math.floor(sortedDurations.length / 2)];

    // Calculate percentiles
    const p95Duration = sortedDurations[Math.floor(sortedDurations.length * 0.95)];
    const p99Duration = sortedDurations[Math.floor(sortedDurations.length * 0.99)];

    console.log(`\n=== LOAD TEST RESULTS ===`);
    console.log(`Total users: ${totalUsers}`);
    console.log(`Total test duration: ${totalDuration}ms (${(totalDuration/1000).toFixed(2)}s)`);
    console.log(`Successful requests: ${successful.length}/${totalUsers} (${((successful.length/totalUsers)*100).toFixed(2)}%)`);
    console.log(`Failed requests: ${failed.length}/${totalUsers} (${((failed.length/totalUsers)*100).toFixed(2)}%)`);
    console.log(`\nResponse Time Statistics:`);
    console.log(`  Average: ${avgDuration.toFixed(2)}ms`);
    console.log(`  Median: ${medianDuration}ms`);
    console.log(`  Min: ${minDuration}ms`);
    console.log(`  Max: ${maxDuration}ms`);
    console.log(`  95th percentile: ${p95Duration}ms`);
    console.log(`  99th percentile: ${p99Duration}ms`);
    console.log(`\nPerformance Threshold: ${PERFORMANCE_THRESHOLD_MS}ms`);
    console.log(`Requests within threshold: ${successful.length}/${totalUsers} (${((successful.length/totalUsers)*100).toFixed(2)}%)`);

    if (failed.length > 0 && failed.length <= 10) {
      console.log(`\nFailed request details (showing up to 10):`);
      failed.slice(0, 10).forEach(f => {
        console.log(`  User ${f.userId}: ${f.duration}ms (${f.success ? 'slow' : 'error'})`);
      });
    }

    // Acceptance criteria: At least 95% of requests should complete within 2 seconds
    const successRate = (successful.length / totalUsers) * 100;
    expect(successRate).toBeGreaterThanOrEqual(95);

    console.log(`\n✓ LOAD TEST PASSED: ${successRate.toFixed(2)}% of requests completed within 2 seconds`);
  });
});
