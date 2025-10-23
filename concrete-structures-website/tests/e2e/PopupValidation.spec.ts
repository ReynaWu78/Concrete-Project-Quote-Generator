// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/PopupValidation.spec.ts' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'

import { test, expect, Page } from "@playwright/test";

/**
 * Test suite for popup/modal validations in calculator form.
 * Tests that popups appear correctly after successful form actions
 * such as form submission, report generation, and other user interactions.
 */
test.describe("Calculator Form Popup Validations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  /**
   * Helper function to fill out the form with valid data
   */
  const fillValidForm = async (page: Page) => {
    // Open Project Geometry section
    await page.getByTestId('Project Geometry*').click();
    
    // Select shape and fill dimensions
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    
    // Navigate to next page
    await page.getByTestId("next-button").click();
    
    // Fill Cosmetic Options
    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    
    // Navigate to costs page
    await page.getByTestId("next-button").click();
  };

  /**
   * Test: Download button appears after successful calculation
   * Verifies that:
   * - After form submission, download button becomes visible
   * - Button is clickable and functional
   */
  test("shows download button after successful calculation", async ({ page }) => {
    await fillValidForm(page);
    
    // Submit the form
    await page.getByTestId("submit").click();
    
    // Wait for calculation to complete
    await page.waitForTimeout(2000);
    
    // Check if download button appears
    const downloadButton = page.locator('button:has-text("Download"), button:has-text("Export")');
    await expect(downloadButton.first()).toBeVisible({ timeout: 10000 });
    await expect(downloadButton.first()).toBeEnabled();
  });

  /**
   * Test: Shape diagram popup appears on hover
   * Verifies that:
   * - Hovering over info icon shows diagram popup
   * - SVG diagram is visible in the popup
   */
  test("shows shape diagram popup on info icon hover", async ({ page }) => {
    await page.getByTestId('Project Geometry*').click();
    
    // Select a shape that has a diagram
    await page.locator('select[name="shapes.0.shape"]').selectOption("Circle");
    
    // Wait for shape to be selected
    await page.waitForTimeout(500);
    
    // Find the span that contains the info icon (parent of the diagram div)
    const infoIcon = page.locator('span.ml-2.relative.group').first();
    
    // Hover over the info icon span
    await infoIcon.hover({ force: true });
    
    // Wait for the tooltip to appear
    await page.waitForTimeout(1000);
    
    // Check if the SVG diagram is visible
    const diagram = page.locator('[data-testid="circle-diagram"]');
    await expect(diagram).toBeVisible();
  });


  /**
   * Test: Loading indicator appears during form submission
   * Verifies that:
   * - Loading state is shown while form is being processed
   * - Submit button shows loading text
   */
  test("shows loading indicator during form submission", async ({ page }) => {
    await fillValidForm(page);
    
    // Submit the form
    const submitButton = page.getByTestId("submit");
    await submitButton.click();
    
    // Check for loading state (button disabled and text changed)
    await expect(submitButton).toContainText(/calculating|loading/i, { timeout: 1000 });
    await expect(submitButton).toBeDisabled({ timeout: 1000 });
  });


  /**
   * Test: Success message appears when JSON is exported
   * Verifies that:
   * - Export button is visible and clickable
   * - Success toast appears after clicking export
   * - Toast contains confirmation message
   */
  test("shows success message after JSON export", async ({ page }) => {
    // Navigate to the costs page where export button is available
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();
    
    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    await page.getByTestId("next-button").click();
    
    // Set up download listener to prevent actual file download
    const downloadPromise = page.waitForEvent('download');
    
    // Click the export button
    const exportButton = page.locator('button:has-text("Export as JSON")');
    await exportButton.click();
    
    // Wait for download to start (but don't save the file)
    await downloadPromise;
    
    // Wait for toast to appear
    await page.waitForTimeout(500);
    
    // Check for success toast
    const successToast = page.locator('li[data-sonner-toast]:has-text("Configuration exported successfully")');
    await expect(successToast).toBeVisible({ timeout: 5000 });
    
    // Verify the toast contains the success message
    await expect(successToast).toContainText(/configuration exported successfully/i);
  });

  /**
   * Test: Success message appears when JSON is imported on page 0
   * Verifies that:
   * - Import button is visible and clickable
   * - Success toast appears after importing valid JSON
   * - Toast contains confirmation message
   */
  test("shows success message after JSON import on page 0", async ({ page }) => {
    // Create a valid JSON configuration
    const validConfig = {
      projectType: "shed",
      shapes: [{
        shape: "Square",
        dimensions: [{ dimensionValue: 10 }]
      }],
      cosmeticOptions: {
        surfaceFinish: "Trowelled",
        colouredConcrete: false
      }
    };
    
    // Convert to JSON string
    const jsonString = JSON.stringify(validConfig);
    
    // Create a temporary file for upload
    const buffer = Buffer.from(jsonString);
    
    // Set up file chooser handler
    const fileChooserPromise = page.waitForEvent('filechooser');
    
    // Click the import button on page 0
    await page.locator('button:has-text("Autofill form with JSON import")').click();
    
    // Handle file chooser
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles({
      name: 'test-config.json',
      mimeType: 'application/json',
      buffer: buffer,
    });
    
    // Wait for toast to appear
    await page.waitForTimeout(500);
    
    // Check for success toast
    const successToast = page.locator('li[data-sonner-toast]:has-text("Configuration imported successfully")');
    await expect(successToast).toBeVisible({ timeout: 5000 });
    
    // Verify the toast contains the success message
    await expect(successToast).toContainText(/configuration imported successfully/i);
  });


});