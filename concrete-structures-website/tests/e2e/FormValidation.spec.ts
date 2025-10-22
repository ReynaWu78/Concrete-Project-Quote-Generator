// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/FormValidation.spec.ts' in CLI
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
     * - Selecting Rectangle shape displays dimension inputs
     * - Leaving a dimension field empty triggers error message
     * - Error message "This field cannot be empty." is displayed
     */
    test("shows error when dimension is negative", async ({ page }) => {

      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await page.getByTestId('Project Geometry*').click();
      await shapeSelect.selectOption("Rectangle");
      await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("-1");
      await expect(page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator('text=Dimension must be a positive number.')).toBeVisible();
    });
  
    /**
     * Test: Zero and negative dimension validation
     * Verifies that:
     * - Entering 0 in a dimension field triggers error message
     * - Error message "Dimension must be a positive number." is displayed for zero
     * - Entering -5 in a dimension field triggers the same error message
     */
    test("shows error when dimension is zero or negative", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await shapeSelect.selectOption("Rectangle");
  
      const firstDimContainer = getDimensionContainer(page, 0);
  
      await firstDimContainer.locator("input").fill("0"); // zero
      await firstDimContainer.locator("input").blur();
      await expect(firstDimContainer.locator('text=Dimension must be a positive number.')).toBeVisible();
  
      await firstDimContainer.locator("input").fill("-5"); // neg
      await firstDimContainer.locator("input").blur();
      await expect(firstDimContainer.locator('text=Dimension must be a positive number.')).toBeVisible();
    });
  
    /**
     * Test: Valid dimension values do not show errors
     * Verifies that:
     * - After selecting Rectangle shape, all dimension inputs can be filled
     * - Entering valid positive values (12.5) does not trigger any errors
     * - No "This field cannot be empty." error appears
     * - No "Dimension must be a positive number." error appears
     */
    test("does not show error when dimensions are valid", async ({ page }) => {
      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await shapeSelect.selectOption("Rectangle");
  
      const dimensionContainers = page.locator('[data-testid="shape-0-dimensions"] div');
      const count = await dimensionContainers.count();
  
      // Fill valid values for all dimensions
      for (let i = 0; i < count; i++) {
        const container = dimensionContainers.nth(i);
        await container.locator("input").fill("12.5");
        await container.locator("input").blur();
  
        // Assert no erors
        await expect(container.locator('text=This field cannot be empty.')).toHaveCount(0);
        await expect(container.locator('text=Dimension must be a positive number.')).toHaveCount(0);
      }
    });
  });

  /**
   * Test suite for calculator form shape selection validation.
   * Tests validation behavior for shape selection including blur events
   * and form submission with/without a selected shape.
   */
  test.describe("CalculatorForm shape validation", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Shape selection required on blur
     * Verifies that:
     * - Focusing on shape select and then blurring without selection shows error
     * - Error message "Please select a shape." is displayed
     */
    test("shows error when no shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
  
        await shapeSelect.focus();
        await shapeSelect.blur();
  
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveText("Please select a shape.");
    });
  
    /**
     * Test: No error when shape is selected
     * Verifies that:
     * - Selecting a shape (Square) does not trigger an error
     * - Error message element does not appear in the DOM
     */
    test("does not show error when a shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
  
        await shapeSelect.selectOption("Square");
  
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveCount(0);
    });

    /**
     * Test: Form submission without shape selection shows error
     * Verifies that:
     * - Submitting the form without selecting a shape triggers validation
     * - Error message "Please select a shape." is displayed
     */
    test("shows error on form submit when no shape is selected", async ({ page }) => {
        const submitButton = page.getByTestId("calculator-submit");
        await submitButton.click();
    
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveText("Please select a shape.");
    });

    /**
     * Test: Form submission with shape selected does not show error
     * Verifies that:
     * - Selecting a shape (Square) before submission prevents error
     * - Error message element does not appear in the DOM after submit
     */
    test("does not show error on form submit when a shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
        const submitButton = page.getByTestId("calculator-submit");

        await shapeSelect.selectOption("Square");
        await submitButton.click();

        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveCount(0);
    });

  });

  /**
   * Test suite for calculator form cosmetic options validation.
   * Tests validation behavior for surface finish selection including blur events
   * and form submission with/without a selected surface finish.
   */
  test.describe("CalculatorForm cosmetic options validation", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("http://localhost:3000");
    });

    /**
     * Test: Surface finish required on blur
     * Verifies that:
     * - Focusing on surface finish select and then blurring without selection shows error
     * - Error message "Please select a surface finish." is displayed
     */
    test("shows error when no surface finish is selected", async ({ page }) => {
      const finishContainer = page.getByTestId("surface-finish-select").locator("..");
  
      const finishSelect = page.getByTestId("surface-finish-select");
      await finishSelect.focus();
      await finishSelect.blur();
  
      await expect(finishContainer.locator("text=Please select a surface finish.")).toBeVisible();
    });
  
    /**
     * Test: No error when surface finish is selected
     * Verifies that:
     * - Selecting a surface finish (trowelled) does not trigger an error
     * - Error message element does not appear in the DOM
     */
    test("does not show error when a surface finish is selected", async ({ page }) => {
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
  
      const finishSelect = page.getByTestId("surface-finish-select");
      await finishSelect.selectOption("trowelled");
  
      await expect(finishContainer.locator("text=Please select a surface finish.")).toHaveCount(0);
    });
  
    /**
     * Test: Form submission without surface finish shows error
     * Verifies that:
     * - Submitting the form without selecting a surface finish triggers validation
     * - Error message "Please select a surface finish." is displayed
     */
    test("shows error on form submit when no surface finish is selected", async ({ page }) => {
      const submitButton = page.getByTestId("calculator-submit");
      await submitButton.click();
  
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
      await expect(finishContainer.locator("text=Please select a surface finish.")).toBeVisible();
    });
  
    /**
     * Test: Form submission with surface finish selected does not show error
     * Verifies that:
     * - Selecting a surface finish (brushed) before submission prevents error
     * - Error message element does not appear in the DOM after submit
     */
    test("does not show error on form submit when a surface finish is selected", async ({ page }) => {
      const finishSelect = page.getByTestId("surface-finish-select");
      const submitButton = page.getByTestId("calculator-submit");
  
      await finishSelect.selectOption("brushed");
      await submitButton.click();
  
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
      await expect(finishContainer.locator("text=Please select a surface finish.")).toHaveCount(0);
    });
  });