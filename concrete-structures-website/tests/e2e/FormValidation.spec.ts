// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/FormValidation.spec.ts' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'

import { test, expect, Page } from "@playwright/test";


test.describe("CalculatorForm dynamic dimensions validation", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("http://localhost:3000");
    });
  
    // Helper to get a dimension input container
    const getDimensionContainer = (page: Page, dimIndex: number) =>
      page.locator('[data-testid="shape-0-dimensions"] div').nth(dimIndex);
  
    test("shows error when dimension is left empty", async ({ page }) => {

      const shapeSelect = page.locator('select[name="shapes.0.shape"]');
      await shapeSelect.selectOption("Rectangle");
  
      const firstDimContainer = getDimensionContainer(page, 0);
  
      await firstDimContainer.locator("input").fill(""); // empty
      await firstDimContainer.locator("input").blur();
  
      await expect(firstDimContainer.locator('text=This field cannot be empty.')).toBeVisible();
    });
  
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

  test.describe("CalculatorForm shape validation", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });
  
    test("shows error when no shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
  
        await shapeSelect.focus();
        await shapeSelect.blur();
  
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveText("Please select a shape.");
    });
  
    test("does not show error when a shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
  
        await shapeSelect.selectOption("Square");
  
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveCount(0);
    });

    test("shows error on form submit when no shape is selected", async ({ page }) => {
        const submitButton = page.getByTestId("calculator-submit");
        await submitButton.click();
    
        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveText("Please select a shape.");
    });

    test("does not show error on form submit when a shape is selected", async ({ page }) => {
        const shapeSelect = page.getByTestId("shape-0-select");
        const submitButton = page.getByTestId("calculator-submit");

        await shapeSelect.selectOption("Square");
        await submitButton.click();

        const shapeError = page.locator('[data-testid="shape-0-select"] + p');
        await expect(shapeError).toHaveCount(0);
    });

  });

  test.describe("CalculatorForm cosmetic options validation", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto("http://localhost:3000");
    });
  
    test("shows error when no surface finish is selected", async ({ page }) => {
      const finishContainer = page.getByTestId("surface-finish-select").locator("..");
  
      const finishSelect = page.getByTestId("surface-finish-select");
      await finishSelect.focus();
      await finishSelect.blur();
  
      await expect(finishContainer.locator("text=Please select a surface finish.")).toBeVisible();
    });
  
    test("does not show error when a surface finish is selected", async ({ page }) => {
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
  
      const finishSelect = page.getByTestId("surface-finish-select");
      await finishSelect.selectOption("trowelled");
  
      await expect(finishContainer.locator("text=Please select a surface finish.")).toHaveCount(0);
    });
  
    test("shows error on form submit when no surface finish is selected", async ({ page }) => {
      const submitButton = page.getByTestId("calculator-submit");
      await submitButton.click();
  
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
      await expect(finishContainer.locator("text=Please select a surface finish.")).toBeVisible();
    });
  
    test("does not show error on form submit when a surface finish is selected", async ({ page }) => {
      const finishSelect = page.getByTestId("surface-finish-select");
      const submitButton = page.getByTestId("calculator-submit");
  
      await finishSelect.selectOption("brushed");
      await submitButton.click();
  
      const finishContainer = page.getByTestId("surface-finish-select").locator(".."); 
      await expect(finishContainer.locator("text=Please select a surface finish.")).toHaveCount(0);
    });
  });