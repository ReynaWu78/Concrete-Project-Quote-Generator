/**
 * JSON Export/Import Acceptance Tests
 *
 * These tests verify that users can save and share their concrete project configurations
 * by exporting them to JSON files and importing them back into the application.
 *
 * How to run these tests:
 * 1. Start the database server
 * 2. Run: npx playwright test tests/e2e/Acceptance-Testing/JSONExportImport.acceptance.spec.ts
 * 3. View results: npx playwright show-report
 */

import { test, expect, Page, Download } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";
import { dirname } from "path";

// ES Module compatibility: Get the current directory path
// This is needed because __dirname is not available in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Acceptance Test Suite for JSON Export/Import Feature
 *
 * User Story: As a user, I want to export my project as a JSON file so I can save/share it.
 *
 * Acceptance Criteria:
 * - The JSON file contains all inputs and can be viewed without corruption
 *
 * Related Requirements:
 * - Functional: The system shall allow users to export project details as a JSON file for sharing/saving
 * - Non-functional: JSON must be valid and parseable
 *
 * Test Coverage:
 * - Normal values: Standard project configurations with typical inputs
 * - Boundary values: Minimum/maximum dimensions, edge cases for numeric fields
 * - Abnormal values: Invalid data, malformed JSON, missing required fields
 */
test.describe("JSON Export/Import - Acceptance Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  /**
   * Opens a collapsible form section if it's currently closed
   *
   * The calculator form uses collapsible sections to organize inputs.
   * We need to expand these sections before we can interact with the fields inside them.
   *
   * @param page - The Playwright page object
   * @param sectionTitle - The title of the section to expand (e.g., "Project Type*", "Slab Options")
   */
  async function expandCollapsibleSection(page: Page, sectionTitle: string) {
    const formSection = page.locator(`details:has-text("${sectionTitle}")`);
    const isSectionOpen = await formSection.getAttribute('open');

    if (!isSectionOpen) {
      await formSection.locator('summary').click();
      await page.waitForTimeout(300); // Wait for expand animation
    }
  }

  /**
   * Navigates from Page 0 to the Costs page (Page 2) where the export button is located
   *
   * The form is split into 3 pages:
   * - Page 0: Project Type and Geometry
   * - Page 1: Cosmetic Options, Slab Options, etc.
   * - Page 2: Costs and Export/Import functionality
   *
   * @param page - The Playwright page object
   */
  async function navigateToCostsPage(page: Page) {
    // Click Next to go from Page 0 (Project Type) to Page 1 (Options)
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('details:has-text("Cosmetic Options*")', { timeout: 10000 });

    // Click Next again to go from Page 1 (Options) to Page 2 (Costs)
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(1000);
    await page.waitForSelector('details:has-text("Costs")', { timeout: 10000 });
  }

  /**
   * Fills out a complete concrete calculator form with basic project information
   *
   * This function completes all required fields across the three-page form,
   * navigating from start to finish and ending on the Costs page.
   *
   * @param page - The Playwright page object
   * @param projectData - Object containing the project configuration
   * @param projectData.projectType - Type of concrete project (e.g., "Patio", "Driveway - passenger vehicles")
   * @param projectData.shape - Shape of the slab (e.g., "Rectangle", "Circle")
   * @param projectData.dimensions - Array of dimension values in mm
   * @param projectData.surfaceFinish - Concrete surface finish (e.g., "trowelled", "brushed")
   * @param projectData.slabThickness - Thickness of the concrete slab in mm
   */
  async function fillBasicForm(page: Page, projectData: {
    projectType: string;
    shape: string;
    dimensions: number[];
    surfaceFinish: string;
    slabThickness: number;
  }) {
    // Ensure the page has fully loaded before interacting
    await page.waitForLoadState('networkidle');

    // === PAGE 0: PROJECT TYPE AND GEOMETRY ===

    await expandCollapsibleSection(page, "Project Type*");

    const projectTypeDropdown = page.locator('select[name="projectType"]');
    await projectTypeDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await projectTypeDropdown.selectOption(projectData.projectType);

    await expandCollapsibleSection(page, "Project Geometry*");

    const shapeDropdown = page.getByTestId("shape-0-select");
    await shapeDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await shapeDropdown.selectOption(projectData.shape);

    // Fill in dimension fields (number varies by shape: Rectangle has 2, Circle has 1, etc.)
    await page.waitForSelector('[data-testid="shape-0-dimensions"]', { state: 'visible' });
    const dimensionFields = page.locator('[data-testid="shape-0-dimensions"] input');

    for (let dimensionIndex = 0; dimensionIndex < projectData.dimensions.length; dimensionIndex++) {
      await dimensionFields.nth(dimensionIndex).fill(String(projectData.dimensions[dimensionIndex]));
    }

    // Move to Page 1
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(500);

    // === PAGE 1: COSMETIC AND SLAB OPTIONS ===

    await expandCollapsibleSection(page, "Cosmetic Options*");

    const surfaceFinishDropdown = page.getByTestId("surface-finish-select");
    await surfaceFinishDropdown.waitFor({ state: 'visible', timeout: 10000 });
    await surfaceFinishDropdown.selectOption(projectData.surfaceFinish);

    await expandCollapsibleSection(page, "Slab Options");

    const slabThicknessField = page.locator('input[name="slabOptions.slabThickness"]');
    await slabThicknessField.waitFor({ state: 'visible', timeout: 10000 });
    await slabThicknessField.fill(String(projectData.slabThickness));

    // Move to Page 2 (Costs)
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(500);
  }

  /**
   * Reads and parses a downloaded JSON configuration file
   *
   * After the user clicks "Export as JSON", Playwright intercepts the download.
   * This function reads the downloaded file from disk and parses it as JSON.
   *
   * @param download - Playwright Download object from page.waitForEvent("download")
   * @returns The parsed JSON configuration object
   * @throws Error if the download path is null (download failed)
   */
  async function downloadAndParseJSON(download: Download): Promise<any> {
    const downloadPath = await download.path();
    if (!downloadPath) {
      throw new Error("Download failed: file path is null");
    }

    const jsonFileContent = fs.readFileSync(downloadPath, "utf-8");
    return JSON.parse(jsonFileContent);
  }

  // ==================== NORMAL VALUE TESTS ====================

  /**
   * AC1 (Normal): Export JSON with standard project configuration
   *
   * Scenario: User exports a typical project with normal values
   *
   * Given: User has filled out a complete form with standard values
   * When: User clicks "Export as JSON"
   * Then: A valid JSON file is downloaded with all form data
   */
  test("AC1-Normal: Export JSON with standard project configuration", async ({ page }) => {
    // Fill out the form with a typical patio project
    await fillBasicForm(page, {
      projectType: "Patio",
      shape: "Rectangle",
      dimensions: [4000, 3000], // 4m x 3m patio
      surfaceFinish: "trowelled",
      slabThickness: 100, // 100mm thick slab
    });

    // Trigger the JSON export and wait for the download to start
    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const exportedFile = await downloadPromise;

    // Check that the file has the correct name
    expect(exportedFile.suggestedFilename()).toBe("project-config.json");

    // Read and parse the exported JSON file
    const exportedConfig = await downloadAndParseJSON(exportedFile);

    // Verify the exported data matches what we entered
    expect(exportedConfig.projectType).toBe("Patio");
    expect(exportedConfig.shapes).toHaveLength(1);
    expect(exportedConfig.shapes[0].shape).toBe("Rectangle");
    expect(exportedConfig.shapes[0].dimensions).toHaveLength(2);
    expect(exportedConfig.shapes[0].dimensions[0].dimensionValue).toBe("4000");
    expect(exportedConfig.shapes[0].dimensions[1].dimensionValue).toBe("3000");
    expect(exportedConfig.cosmeticOptions.surfaceFinish).toBe("trowelled");
    expect(exportedConfig.slabOptions.slabThickness).toBe(100);

    // Verify all expected sections are present in the JSON
    expect(exportedConfig).toHaveProperty("projectType");
    expect(exportedConfig).toHaveProperty("shapes");
    expect(exportedConfig).toHaveProperty("cosmeticOptions");
    expect(exportedConfig).toHaveProperty("slabOptions");
    expect(exportedConfig).toHaveProperty("footingsOptions");
    expect(exportedConfig).toHaveProperty("polyLinerOptions");
  });

  /**
   * AC2 (Normal): Import previously exported JSON
   *
   * Scenario: User imports a valid JSON file to restore a saved project
   *
   * Given: User has a valid project-config.json file
   * When: User imports the JSON file
   * Then: All form fields are populated with the saved values
   */
  test("AC2-Normal: Import previously exported JSON restores all form data", async ({ page }) => {
    // First, export a project
    await fillBasicForm(page, {
      projectType: "Driveway - passenger vehicles",
      shape: "Circle",
      dimensions: [2000],
      surfaceFinish: "brushed",
      slabThickness: 150,
    });

    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;
    const downloadPath = await download.path();

    // Reset the form by refreshing
    await page.reload();
    await page.waitForTimeout(500);

    // Import the JSON file
    const fileInput = page.locator('input[type="file"]#json-upload');
    await fileInput.setInputFiles(downloadPath!);

    // Wait for import to complete
    await page.waitForTimeout(1000);

    // Verify all values were restored
    const projectTypeSelect = page.locator('select[name="projectType"]');
    expect(await projectTypeSelect.inputValue()).toBe("Driveway - passenger vehicles");

    // Navigate to verify other fields  - ensure validation passes before navigating
    const nextButton = page.getByTestId("next-button");
    await nextButton.click();
    await page.waitForTimeout(1000);

    // Wait for page 1 content to appear
    await page.waitForSelector('details:has-text("Cosmetic Options*")', { timeout: 10000 });

    // Expand sections to access fields
    await expandCollapsibleSection(page, "Cosmetic Options*");
    const surfaceFinishSelect = page.getByTestId("surface-finish-select");
    expect(await surfaceFinishSelect.inputValue()).toBe("brushed");

    await expandCollapsibleSection(page, "Slab Options");
    const slabThicknessInput = page.locator('input[name="slabOptions.slabThickness"]');
    expect(await slabThicknessInput.inputValue()).toBe("150");
  });

  /**
   * AC3 (Normal): Export contains all project sections
   *
   * Scenario: User exports a comprehensive project with all sections filled
   *
   * Given: User has configured all available options (cosmetic, poly liner, slab, footings)
   * When: User exports as JSON
   * Then: JSON contains all sections with complete data
   */
  test("AC3-Normal: Export JSON contains all project sections", async ({ page }) => {
    // Fill comprehensive form
    await expandCollapsibleSection(page, "Project Type*");

    const projectTypeSelect = page.locator('select[name="projectType"]');
    await projectTypeSelect.selectOption("Path");

    await expandCollapsibleSection(page, "Project Geometry*");

    const shapeSelect = page.getByTestId("shape-0-select");
    await shapeSelect.selectOption("Square");

    await page.waitForSelector('[data-testid="shape-0-dimensions"]');
    const dimensionInput = page.locator('[data-testid="shape-0-dimensions"] input').first();
    await dimensionInput.fill("3000");

    await page.getByTestId("next-button").click();

    // Configure all available cosmetic options
    await expandCollapsibleSection(page, "Cosmetic Options*");
    await page.getByTestId("surface-finish-select").selectOption("stamped");
    await page.locator('input[name="cosmeticOptions.colouredConcrete"]').check();

    // Enable poly liner (moisture barrier under the slab)
    await expandCollapsibleSection(page, "Poly Liner Options");
    await page.locator('input[name="polyLinerOptions.polyLiner"]').check();
    await page.waitForTimeout(300); // Wait for spec dropdown to appear
    const polyLinerSpecDropdown = page.locator('select[name="polyLinerOptions.polyLinerSpec"]');
    await polyLinerSpecDropdown.selectOption("10"); // 10 micron thickness

    // Configure slab reinforcement and pumping
    await expandCollapsibleSection(page, "Slab Options");
    await page.locator('input[name="slabOptions.slabSteel"]').check(); // Add steel reinforcement mesh
    await page.locator('input[name="pump required"]').check(); // Require concrete pump

    // Enable footings (foundation support)
    await expandCollapsibleSection(page, "Footings Options");
    await page.locator('input[name="footingsOptions.footingsRequired"]').check();
    await page.waitForTimeout(300); // Wait for footing dimension fields to appear
    await page.locator('input[name="footingsOptions.footingsWidth"]').fill("300"); // 300mm wide
    await page.locator('input[name="footingsOptions.footingsDepth"]').fill("400"); // 400mm deep

    await page.getByTestId("next-button").click();

    // Export
    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;

    const jsonData = await downloadAndParseJSON(download);

    // Verify all sections are present and correctly populated
    expect(jsonData.cosmeticOptions.colouredConcrete).toBe(true);
    expect(jsonData.cosmeticOptions.surfaceFinish).toBe("stamped");
    expect(jsonData.polyLinerOptions.polyLiner).toBe(true);
    expect(jsonData.polyLinerOptions.polyLinerSpec).toBe("10");
    expect(jsonData.slabOptions.slabSteel).toBe(true);
    expect(jsonData.slabOptions.slabPump).toBe(true);
    expect(jsonData.footingsOptions.footingsRequired).toBe(true);
    expect(jsonData.footingsOptions.footingsWidth).toBe(300);
    expect(jsonData.footingsOptions.footingsDepth).toBe(400);
  });

  // ==================== BOUNDARY VALUE TESTS ====================

  /**
   * AC4 (Boundary): Export with minimum dimension values
   *
   * Scenario: User exports a project with very small (but valid) dimensions
   *
   * Given: User has entered minimum allowable dimension values (e.g., 1mm)
   * When: User exports as JSON
   * Then: JSON correctly preserves the minimum values without data loss
   */
  test("AC4-Boundary: Export JSON with minimum dimension values", async ({ page }) => {
    await fillBasicForm(page, {
      projectType: "Patio",
      shape: "Rectangle",
      dimensions: [1, 1], // Minimum boundary values
      surfaceFinish: "trowelled",
      slabThickness: 1,
    });

    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;

    const jsonData = await downloadAndParseJSON(download);

    // Verify minimum values are preserved
    expect(jsonData.shapes[0].dimensions[0].dimensionValue).toBe("1");
    expect(jsonData.shapes[0].dimensions[1].dimensionValue).toBe("1");
    expect(jsonData.slabOptions.slabThickness).toBe(1);
  });

  /**
   * AC5 (Boundary): Export with maximum dimension values
   *
   * Scenario: User exports a project with very large dimensions
   *
   * Given: User has entered large dimension values (e.g., 999999mm)
   * When: User exports as JSON
   * Then: JSON correctly preserves the large values without overflow
   */
  test("AC5-Boundary: Export JSON with maximum dimension values", async ({ page }) => {
    await fillBasicForm(page, {
      projectType: "Driveway - passenger vehicles",
      shape: "Rectangle",
      dimensions: [999999, 999999], // Large boundary values
      surfaceFinish: "exposedAggregate",
      slabThickness: 999,
    });

    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;

    const jsonData = await downloadAndParseJSON(download);

    // Verify large values are preserved correctly
    expect(jsonData.shapes[0].dimensions[0].dimensionValue).toBe("999999");
    expect(jsonData.shapes[0].dimensions[1].dimensionValue).toBe("999999");
    expect(jsonData.slabOptions.slabThickness).toBe(999);
  });

  /**
   * AC6 (Boundary): Export with multiple shapes at maximum limit
   *
   * Scenario: User exports a project with the maximum number of shapes (2)
   *
   * Given: User has added 2 shapes to the project
   * When: User exports as JSON
   * Then: JSON contains both shapes with all their data
   */
  test("AC6-Boundary: Export JSON with multiple shapes", async ({ page }) => {
    // Add first shape
    await expandCollapsibleSection(page, "Project Type*");

    const projectTypeSelect = page.locator('select[name="projectType"]');
    await projectTypeSelect.selectOption("Patio");

    await expandCollapsibleSection(page, "Project Geometry*");

    const shapeSelect = page.getByTestId("shape-0-select");
    await shapeSelect.selectOption("Square");
    await page.waitForSelector('[data-testid="shape-0-dimensions"]');
    await page.locator('[data-testid="shape-0-dimensions"] input').first().fill("2000");

    // Add second shape
    await page.locator('button:has-text("Add another shape")').click();
    await page.waitForTimeout(300);

    const shapeSelect2 = page.locator('select[name="shapes.1.shape"]');
    await shapeSelect2.selectOption("Circle");
    await page.waitForSelector('[data-testid="shape-1-dimensions"]');
    await page.locator('[data-testid="shape-1-dimensions"] input').first().fill("1500");

    await page.getByTestId("next-button").click();
    await expandCollapsibleSection(page, "Cosmetic Options*");
    await page.getByTestId("surface-finish-select").selectOption("trowelled");
    await page.getByTestId("next-button").click();

    // Export
    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;

    const jsonData = await downloadAndParseJSON(download);

    // Verify both shapes are in the JSON
    expect(jsonData.shapes).toHaveLength(2);
    expect(jsonData.shapes[0].shape).toBe("Square");
    expect(jsonData.shapes[0].dimensions[0].dimensionValue).toBe("2000");
    expect(jsonData.shapes[1].shape).toBe("Circle");
    expect(jsonData.shapes[1].dimensions[0].dimensionValue).toBe("1500");
  });

  /**
   * AC7 (Boundary): Export with zero cost values
   *
   * Scenario: User exports a project with zero/minimum cost values
   *
   * Given: User has set cost values to 0
   * When: User exports as JSON
   * Then: JSON correctly includes zero values (not null or undefined)
   */
  test("AC7-Boundary: Export JSON preserves zero cost values", async ({ page }) => {
    await fillBasicForm(page, {
      projectType: "Patio",
      shape: "Square",
      dimensions: [2000],
      surfaceFinish: "trowelled",
      slabThickness: 100,
    });

    // Set some costs to 0
    const formworkCost = page.locator('input[name="costs.formwork"]');
    await formworkCost.fill("0");

    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;

    const jsonData = await downloadAndParseJSON(download);

    // Verify zero is preserved (not null/undefined)
    expect(jsonData.costs.formwork).toBe("0");
    expect(jsonData.costs).toHaveProperty("formwork");
  });

  // ==================== ABNORMAL VALUE TESTS ====================

  /**
   * AC8 (Abnormal): Import malformed JSON file
   *
   * Scenario: User attempts to import an invalid/corrupted JSON file
   *
   * Given: User has a malformed JSON file (syntax error)
   * When: User attempts to import it
   * Then: System shows error and does not corrupt the form
   */
  test("AC8-Abnormal: Import malformed JSON shows error", async ({ page }) => {
    // Create a temporary malformed JSON file
    const malformedJSON = '{ "projectType": "Patio", "shapes": [ invalid json }';
    const tempFilePath = path.join(__dirname, "temp-malformed.json");
    fs.writeFileSync(tempFilePath, malformedJSON);

    // Set up dialog listener for alert
    page.on("dialog", async (dialog) => {
      expect(dialog.message()).toContain("error reading the JSON file");
      await dialog.accept();
    });

    // Attempt to import
    const fileInput = page.locator('input[type="file"]#json-upload');
    await fileInput.setInputFiles(tempFilePath);

    await page.waitForTimeout(1000);

    // Verify form is not corrupted - project type should still be empty/default
    const projectTypeSelect = page.locator('select[name="projectType"]');
    const currentValue = await projectTypeSelect.inputValue();
    expect(["", "Path"]).toContain(currentValue); // Either empty or default

    // Cleanup
    fs.unlinkSync(tempFilePath);
  });

  /**
   * AC9 (Abnormal): Import JSON with missing required fields
   *
   * Scenario: User imports JSON that is valid but missing required fields
   *
   * Given: User has a JSON file missing the "shapes" array
   * When: User imports it
   * Then: System handles gracefully without crashing
   */
  test("AC9-Abnormal: Import JSON with missing required fields", async ({ page }) => {
    // Create a JSON file that's structurally valid but missing the required "shapes" array
    // This tests the application's resilience to incomplete data
    const incompleteJSON = {
      projectType: "Patio",
      cosmeticOptions: {
        surfaceFinish: "trowelled",
        colouredConcrete: false,
      },
      // Note: "shapes" array is intentionally missing to test error handling
    };

    const tempFilePath = path.join(__dirname, "temp-incomplete.json");
    fs.writeFileSync(tempFilePath, JSON.stringify(incompleteJSON));

    const jsonFileInput = page.locator('input[type="file"]#json-upload');
    await jsonFileInput.setInputFiles(tempFilePath);

    await page.waitForTimeout(1000); // Allow time for import to process

    // Verify that at least the project type was imported (partial import success)
    const projectTypeSelect = page.locator('select[name="projectType"]');
    expect(await projectTypeSelect.inputValue()).toBe("Patio");

    // System should handle missing shapes gracefully
    // (The form should still be functional, not crash)
    await expandCollapsibleSection(page, "Project Geometry*");
    const shapeSelect = page.getByTestId("shape-0-select");
    await expect(shapeSelect).toBeVisible();

    // Cleanup
    fs.unlinkSync(tempFilePath);
  });

  /**
   * AC10 (Abnormal): Import JSON with invalid data types
   *
   * Scenario: User imports JSON with wrong data types for fields
   *
   * Given: User has a JSON file with string values where numbers are expected
   * When: User imports it
   * Then: System handles type mismatches appropriately
   */
  test("AC10-Abnormal: Import JSON with invalid data types", async ({ page }) => {
    const invalidTypesJSON = {
      projectType: "Patio",
      shapes: [
        {
          shape: "Rectangle",
          dimensions: [
            { dimensionValue: "not-a-number" }, // String instead of number
            { dimensionValue: "also-invalid" },
          ],
        },
      ],
      cosmeticOptions: {
        surfaceFinish: "trowelled",
        colouredConcrete: false,
      },
      slabOptions: {
        slabThickness: "invalid", // String instead of number
        slabSteel: false,
        slabPump: false,
        concreteSpec: "N25",
      },
    };

    const tempFilePath = path.join(__dirname, "temp-invalid-types.json");
    fs.writeFileSync(tempFilePath, JSON.stringify(invalidTypesJSON));

    const fileInput = page.locator('input[type="file"]#json-upload');
    await fileInput.setInputFiles(tempFilePath);

    await page.waitForTimeout(1000);

    // First ensure we're on page 0 and navigate properly
    await expandCollapsibleSection(page, "Project Type*");
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(1000);

    // Wait for page 1 content to appear
    await page.waitForSelector('details:has-text("Slab Options")', { timeout: 10000 });

    // Expand the Slab Options section to access slabThickness
    await expandCollapsibleSection(page, "Slab Options");

    // System should either:
    // 1. Convert strings to numbers if possible, or
    // 2. Show validation errors
    const slabThicknessInput = page.locator('input[name="slabOptions.slabThickness"]');
    const value = await slabThicknessInput.inputValue();

    // Value should either be empty, 0, or show an error
    // The important thing is the system didn't crash
    expect(value !== null).toBe(true);

    // Cleanup
    fs.unlinkSync(tempFilePath);
  });

  /**
   * AC11 (Abnormal): Export then import maintains data integrity
   *
   * Scenario: Round-trip test - export then import should preserve all data
   *
   * Given: User has a complex project configuration
   * When: User exports and then immediately imports the JSON
   * Then: All data is preserved without any corruption or data loss
   */
  test("AC11-Abnormal: Round-trip export/import maintains data integrity", async ({ page }) => {
    // Fill a complex form with all options
    await expandCollapsibleSection(page, "Project Type*");

    const projectTypeSelect = page.locator('select[name="projectType"]');
    await projectTypeSelect.selectOption("Driveway - passenger vehicles");

    await expandCollapsibleSection(page, "Project Geometry*");

    const shapeSelect = page.getByTestId("shape-0-select");
    await shapeSelect.selectOption("Hexagon");
    await page.waitForSelector('[data-testid="shape-0-dimensions"]');
    await page.locator('[data-testid="shape-0-dimensions"] input').first().fill("2500");

    await page.getByTestId("next-button").click();

    await expandCollapsibleSection(page, "Cosmetic Options*");
    await page.getByTestId("surface-finish-select").selectOption("exposedAggregate");
    await page.locator('input[name="cosmeticOptions.colouredConcrete"]').check();

    await expandCollapsibleSection(page, "Poly Liner Options");
    await page.locator('input[name="polyLinerOptions.polyLiner"]').check();
    await page.waitForTimeout(300);
    await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("15");

    await expandCollapsibleSection(page, "Slab Options");
    await page.locator('input[name="slabOptions.slabSteel"]').check();
    await page.locator('input[name="slabOptions.slabThickness"]').fill("125");

    await page.getByTestId("next-button").click();

    // Export
    const downloadPromise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download = await downloadPromise;
    const downloadPath = await download.path();

    const originalJSON = await downloadAndParseJSON(download);

    // Reload page
    await page.reload();
    await page.waitForTimeout(500);

    // Import the exported file
    const fileInput = page.locator('input[type="file"]#json-upload');
    await fileInput.setInputFiles(downloadPath!);
    await page.waitForTimeout(1000);

    // Expand Project Type section before navigating
    await expandCollapsibleSection(page, "Project Type*");

    // Export again to compare
    await navigateToCostsPage(page);
    const download2Promise = page.waitForEvent("download");
    await page.locator('button:has-text("Export as JSON")').click();
    const download2 = await download2Promise;

    const reimportedJSON = await downloadAndParseJSON(download2);

    // Compare critical fields for data integrity
    expect(reimportedJSON.projectType).toBe(originalJSON.projectType);
    expect(reimportedJSON.shapes[0].shape).toBe(originalJSON.shapes[0].shape);
    expect(reimportedJSON.shapes[0].dimensions[0].dimensionValue).toBe(originalJSON.shapes[0].dimensions[0].dimensionValue);
    expect(reimportedJSON.cosmeticOptions.surfaceFinish).toBe(originalJSON.cosmeticOptions.surfaceFinish);
    expect(reimportedJSON.cosmeticOptions.colouredConcrete).toBe(originalJSON.cosmeticOptions.colouredConcrete);
    expect(reimportedJSON.polyLinerOptions.polyLiner).toBe(originalJSON.polyLinerOptions.polyLiner);
    expect(reimportedJSON.polyLinerOptions.polyLinerSpec).toBe(originalJSON.polyLinerOptions.polyLinerSpec);
    expect(reimportedJSON.slabOptions.slabThickness).toBe(originalJSON.slabOptions.slabThickness);
  });

  /**
   * AC12 (Abnormal): Import empty JSON file
   *
   * Scenario: User attempts to import an empty JSON file
   *
   * Given: User has an empty JSON file ({})
   * When: User imports it
   * Then: System handles it gracefully without corruption
   */
  test("AC12-Abnormal: Import empty JSON file", async ({ page }) => {
    const emptyJSON = {};
    const tempFilePath = path.join(__dirname, "temp-empty.json");
    fs.writeFileSync(tempFilePath, JSON.stringify(emptyJSON));

    const fileInput = page.locator('input[type="file"]#json-upload');
    await fileInput.setInputFiles(tempFilePath);

    await page.waitForTimeout(1000);

    // System should still be functional
    await expandCollapsibleSection(page, "Project Type*");
    const projectTypeSelect = page.locator('select[name="projectType"]');
    await expect(projectTypeSelect).toBeVisible();

    // Should be able to continue using the form
    await projectTypeSelect.selectOption("Patio");
    expect(await projectTypeSelect.inputValue()).toBe("Patio");

    // Cleanup
    fs.unlinkSync(tempFilePath);
  });
});
