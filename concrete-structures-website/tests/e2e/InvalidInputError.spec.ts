// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/InvalidInputError.spec.ts' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'

import { test, expect, Page } from "@playwright/test";


/**
 * Test suite for calculator form dynamic dimension validation.
 * Tests validation behavior for dimension inputs including empty values,
 * zero/negative values, and valid positive values.
 */
test.describe("CalculatorForm dynamic dimensions validation", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("http://localhost:3000");
    });

    // Helper to get a dimension input container
    const getDimensionContainer = (page: Page, dimIndex: number) =>
      page.locator('[data-testid="shape-0-dimensions"] div').nth(dimIndex);

    /**
     * Test: Empty dimension field validation
     * Verifies that:
     * - Selecting Square shape displays dimension inputs
     * - Leaving a dimension field empty triggers error message
     * - Error message "This field cannot be empty." is displayed
     */
    test("shows error when dimension is negative", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await shapeSelect.selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("-1");
      await expect(page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator('text=Dimension must be a positive number.')).toBeVisible();
    });

    /**
     * Test: Non integer dimension validation
     * Verifies that:
     * - Entering a non-integer value in a dimension field triggers error message
     */
    test("shows error when dimension is zero or negative", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await shapeSelect.selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill(""); // non-integer
      await page.getByTestId("next-button").click();
      await expect(page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator('text=This field cannot be empty.')).toBeVisible();
    });

    /**
     * Test:  surface finish validation 
     * Verifies that:
     * - Leaving surface finish field empty triggers error message
     */
    test("shows error when surface finish is left blank", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await shapeSelect.selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1"); // valid positive
      await page.getByTestId("next-button").click();
      await page.getByTestId("next-button").click();
      const finishContainer = page.getByTestId("surface-finish-select").locator("..");
      await expect(finishContainer.getByText("Please select a surface finish.")).toBeVisible();
    });

    /**
     * Test: Dimension field skipped validation 
     * Verifies that:
     * - Leaving a dimension field empty triggers error message
     */
    test("shows error when dimension is left blank", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.getByTestId("next-button").click();
      await expect(page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator('text=This field cannot be empty.')).toBeVisible();
      const shapeError = page.locator('[data-testid="shape-0-select"] + p');
      await expect(shapeError).toHaveText("Please select a shape.");
    });


     /**
     * Test: polyLiner spec skipped validation
     * Verifies that:
     * - leaving a polyLiner spec field empty triggers error message
     */
    test("shows error when polyLiner spec is left blank", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
      await page.getByTestId("next-button").click();
      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
      await page.getByTestId('Poly Liner Options (Optional)').click();
      await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
      await page.getByTestId("next-button").click();
      const specContainer = page.getByTestId("poly-spec").locator("..");
      await expect(specContainer.getByText("Poly-liner specification is required when poly-liner is selected.")).toBeVisible();
    });


     /**
     * Test: footings options spec skipped validation
     * Verifies that:
     * -Footings required is selected
     * - leaving footings width empty triggers error message
     */
    test("shows error when footings width spec is left blank", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
      await page.getByTestId("next-button").click();
      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
      await page.getByTestId('Footings Options (Optional)').click();
      await page.locator('input[name="footingsOptions.footingsRequired"]').click();
      await page.getByTestId("next-button").click();
      const specContainer = page.getByTestId("footingsOptions.footingsWidth").locator("..");
      await expect(specContainer.getByText("Footings width must be greater than 0.")).toBeVisible();
    });

    /**
     * Test: footings options spec skipped validation
     * Verifies that:
     * -Footings required is selected
     * - leaving footings depth empty triggers error message
     */
    test("shows error when footings depth spec is left blank", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
      await page.getByTestId("next-button").click();
      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
      await page.getByTestId('Footings Options (Optional)').click();
      await page.locator('input[name="footingsOptions.footingsRequired"]').click();
      await page.getByTestId("next-button").click();
      const specContainer = page.getByTestId("footingsOptions.footingsDepth").locator("..");
      await expect(specContainer.getByText("Footings depth must be greater than 0.")).toBeVisible();
    });

    /**
     * Test: All values in cost table must be non-negative
     * Verifies that:
     * - Cost table values are filled out
     * - Cost table values must be non-negative
     */
    test("shows error when cost table value is set to a negative number", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
      await page.getByTestId("next-button").click();
      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
      await page.getByTestId("next-button").click();
      await page.locator('[data-testid="formwork-cost"]').locator("input").fill("-1");
      await expect(page.locator('[data-testid="formwork-cost"]').locator('text=Cost must be a positive number.')).toBeVisible();

    });

     /**
     * Test: All values in cost table must be non-negative
     * Verifies that:
     * - Cost table values are filled out
     * - Cost table values must be non-negative
     */
    test("shows error when cost table value is removed", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
      await page.getByTestId("next-button").click();
      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
      await page.getByTestId("next-button").click();
      await page.locator('[data-testid="formwork-cost"]').locator("input").fill("");
      await expect(page.locator('[data-testid="formwork-cost"]').locator('text=This field cannot be empty.')).toBeVisible();

    });

  });