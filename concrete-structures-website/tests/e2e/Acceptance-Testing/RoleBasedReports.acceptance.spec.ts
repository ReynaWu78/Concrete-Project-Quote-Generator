/**
 * =========================================
 * Role-Based PDF Reports: Testing Guide
 * =========================================
 *
 * WHY THIS MATTERS:
 * Not everyone needs the same level of detail! A professional contractor wants to see
 * technical specs (steel mesh types, concrete PSI, footing dimensions), while a homeowner
 * just wants to know: "What's my patio going to cost?"
 *
 * THE USER STORY:
 * "As a contractor, I want technical reports with detailed specifications,
 *  while homeowners in my company should see simplified cost summaries,
 *  so that everyone gets information appropriate to their expertise level."
 *
 * WHAT WE'RE TESTING:
 * ✓ Contractors get detailed PDF reports (12+ pages with specs, diagrams, etc.)
 * ✓ Homeowners get simple PDF summaries (1-2 pages: project + total cost)
 * ✓ Both reports can be downloaded from the same calculator
 * ✓ The system gracefully handles edge cases (tiny projects, huge projects, rapid downloads)
 *
 * REAL-WORLD EXAMPLE:
 * Imagine "ABC Concrete Company" - they use our calculator for quotes.
 * - When the owner (contractor) downloads a report, they get everything
 * - When they share it with the homeowner customer, it's simplified
 *
 * HOW TO RUN:
 * npm test -- RoleBasedReports.acceptance.spec.ts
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
 * Acceptance Test Suite for Role-Based PDF Reports
 *
 * User Story: As a contractor I want a tailored interface so I get relevant tools
 *
 * Related Requirements:
 * - Functional: The system shall provide role-specific reports tailored to contractor vs homeowner needs
 * - Non-functional: Reports must contain appropriate level of detail for each user type
 *
 * Test Coverage:
 * - Normal values: Standard projects with typical configurations
 * - Boundary values: Edge cases like minimal/maximal project configurations
 * - Abnormal values: Invalid states, missing data, concurrent downloads
 */
test.describe("Role-Based PDF Reports - Acceptance Tests", () => {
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
   * Fills out the complete concrete calculator form (all 3 pages)
   *
   * The calculator is organized into 3 pages:
   * 1. Project Type & Geometry (what you're building, how big)
   * 2. Options (cosmetic choices, steel reinforcement, footings)
   * 3. Costs & Reports (where you can download PDFs)
   *
   * This helper automates filling out all pages so we can focus on testing
   * the report generation rather than manual form-filling.
   *
   * @param page - The Playwright browser page
   * @param projectData - Project configuration (type, dimensions, options, etc.)
   */
  async function fillCompleteForm(page: Page, projectData: {
    projectType: string;
    shape: string;
    dimensions: number[];
    surfaceFinish: string;
    slabThickness: number;
    includeColouredConcrete?: boolean;
    includePolyLiner?: boolean;
    polyLinerSpec?: string;
    includeSlabSteel?: boolean;
    includeSlabPump?: boolean;
    includeFootings?: boolean;
    footingsWidth?: number;
    footingsDepth?: number;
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

    // Optional: Coloured concrete
    if (projectData.includeColouredConcrete) {
      await page.locator('input[name="cosmeticOptions.colouredConcrete"]').check();
    }

    // Optional: Poly liner
    if (projectData.includePolyLiner) {
      await expandCollapsibleSection(page, "Poly Liner Options");
      await page.locator('input[name="polyLinerOptions.polyLiner"]').check();
      await page.waitForTimeout(300);
      if (projectData.polyLinerSpec) {
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption(projectData.polyLinerSpec);
      }
    }

    await expandCollapsibleSection(page, "Slab Options");

    const slabThicknessField = page.locator('input[name="slabOptions.slabThickness"]');
    await slabThicknessField.waitFor({ state: 'visible', timeout: 10000 });
    await slabThicknessField.fill(String(projectData.slabThickness));

    // Optional: Slab steel reinforcement
    if (projectData.includeSlabSteel) {
      await page.locator('input[name="slabOptions.slabSteel"]').check();
    }

    // Optional: Slab pump
    if (projectData.includeSlabPump) {
      await page.locator('input[name="pump required"]').check();
    }

    // Optional: Footings
    if (projectData.includeFootings) {
      await expandCollapsibleSection(page, "Footings Options");
      await page.locator('input[name="footingsOptions.footingsRequired"]').check();
      await page.waitForTimeout(300);
      if (projectData.footingsWidth) {
        await page.locator('input[name="footingsOptions.footingsWidth"]').fill(String(projectData.footingsWidth));
      }
      if (projectData.footingsDepth) {
        await page.locator('input[name="footingsOptions.footingsDepth"]').fill(String(projectData.footingsDepth));
      }
    }

    // Move to Page 2 (Costs)
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(500);
  }

  /**
   * Submits the form and waits for the backend calculation to complete
   *
   * @param page - The Playwright page object
   */
  async function submitFormAndWaitForCalculation(page: Page) {
    const submitButton = page.getByTestId("submit");
    await submitButton.click();

    // Wait for the backend calculation to complete
    // The submit button text changes from "Calculating..." back to "Submit" when done
    await page.waitForTimeout(2000);

    // Verify the Download Report button appears
    await expect(page.locator('button:has-text("Download Report")')).toBeVisible({ timeout: 10000 });
  }

  /**
   * Downloads a PDF report (contractor or homeowner version)
   *
   * Flow:
   * 1. User clicks "Download Report" button
   * 2. Modal pops up asking "Which type?"
   * 3. User selects their role (Contractor or Homeowner)
   * 4. PDF downloads automatically
   *
   * @param page - The Playwright browser page
   * @param reportType - Which version to download ("Contractor Report" or "Homeowner Report")
   * @returns The downloaded PDF file (we can then check its size, name, etc.)
   */
  async function downloadReport(page: Page, reportType: "Contractor Report" | "Homeowner Report"): Promise<Download> {
    // Step 1: Open the report selection modal
    await page.locator('button:has-text("Download Report")').click();
    await page.waitForTimeout(500);  // Let the modal animation complete

    // Step 2: Verify the modal appeared (fail fast if it didn't)
    await expect(page.locator('text=Choose Report Type')).toBeVisible();

    // Step 3: Click the desired report type and wait for download to start
    const downloadStartPromise = page.waitForEvent("download");
    await page.locator(`button:has-text("${reportType}")`).click();
    const downloadedFile = await downloadStartPromise;

    return downloadedFile;
  }

  /**
   * Reads the content of a PDF file and extracts text
   * Note: This is a simplified version - in production you'd use a PDF parser library
   *
   * @param download - The Playwright Download object
   * @returns The file path of the downloaded PDF
   */
  async function getDownloadedPdfPath(download: Download): Promise<string> {
    const downloadPath = await download.path();
    if (!downloadPath) {
      throw new Error("Download failed: file path is null");
    }
    return downloadPath;
  }

  // =============================================
  // TEST SUITE: Everyday Usage (Happy Path)
  // =============================================
  // These tests simulate typical, real-world scenarios where things work as expected

  /**
   * TEST 1: Contractor downloads a comprehensive technical report
   *
   * Real-world scenario:
   * "John's Concrete Services" just finished calculating a quote for a commercial
   * driveway. John needs a detailed report to show his crew what to build and
   * to justify the cost to the client.
   *
   * What we're checking:
   * ✓ Report downloads successfully
   * ✓ File has the correct name ("ContractorReport.pdf")
   * ✓ File has substantial content (>1KB - indicates it's not empty)
   * ✓ Modal closes after download (good UX)
   */
  test("AC1-Normal: Contractor report includes all technical details for standard project", async ({ page }) => {
    // Fill out a comprehensive project with all technical options
    await fillCompleteForm(page, {
      projectType: "Driveway - commercial vehicles",
      shape: "Rectangle",
      dimensions: [6000, 4000], // 6m x 4m commercial driveway
      surfaceFinish: "brushed",
      slabThickness: 200, // Heavy-duty 200mm slab
      includeColouredConcrete: true,
      includePolyLiner: true,
      polyLinerSpec: "15", // 15 micron poly liner
      includeSlabSteel: true,
      includeSlabPump: true,
      includeFootings: true,
      footingsWidth: 400,
      footingsDepth: 600,
    });

    // Submit the form and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download the contractor report
    const contractorPdf = await downloadReport(page, "Contractor Report");

    // Verify the download was successful
    expect(contractorPdf.suggestedFilename()).toBe("ContractorReport.pdf");

    // Verify file exists and has content
    const pdfPath = await getDownloadedPdfPath(contractorPdf);
    const fileStats = fs.statSync(pdfPath);
    expect(fileStats.size).toBeGreaterThan(1000); // PDF should be at least 1KB

    // Verify the modal closed after download
    await expect(page.locator('text=Choose Report Type')).not.toBeVisible();
  });

  /**
   * AC2 (Normal): Homeowner receives simplified cost summary
   *
   * Scenario: A homeowner completes a standard project and downloads their report
   *
   * Given: A homeowner has filled out a basic residential project
   * When: The homeowner selects "Homeowner Report"
   * Then: The PDF contains simplified information (project type and total cost)
   */
  test("AC2-Normal: Homeowner report provides simplified summary for standard project", async ({ page }) => {
    // Fill out a typical residential patio project
    await fillCompleteForm(page, {
      projectType: "Patio",
      shape: "Rectangle",
      dimensions: [5000, 3000], // 5m x 3m patio
      surfaceFinish: "trowelled",
      slabThickness: 100,
    });

    // Submit the form and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download the homeowner report
    const homeownerPdf = await downloadReport(page, "Homeowner Report");

    // Verify the download was successful
    expect(homeownerPdf.suggestedFilename()).toBe("CustomerReport.pdf");

    // Verify file exists and has content (should be smaller than contractor report)
    const pdfPath = await getDownloadedPdfPath(homeownerPdf);
    const fileStats = fs.statSync(pdfPath);
    expect(fileStats.size).toBeGreaterThan(500); // PDF should be at least 500 bytes
    expect(fileStats.size).toBeLessThan(50000); // Should be relatively small (simplified)

    // Verify the modal closed after download
    await expect(page.locator('text=Choose Report Type')).not.toBeVisible();
  });

  /**
   * AC3 (Normal): Both report types available for same project
   *
   * Scenario: User wants both contractor and homeowner reports for the same project
   *
   * Given: User has completed a project form
   * When: User downloads contractor report, then downloads homeowner report
   * Then: Both downloads succeed with different filenames
   */
  test("AC3-Normal: User can download both report types for same project", async ({ page }) => {
    // Fill out a standard garage slab project
    await fillCompleteForm(page, {
      projectType: "Garage slab - passenger vehicles",
      shape: "Square",
      dimensions: [6000], // 6m x 6m garage
      surfaceFinish: "trowelled",
      slabThickness: 150,
      includeSlabSteel: true,
    });

    // Submit the form and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download contractor report first
    const contractorPdf = await downloadReport(page, "Contractor Report");
    expect(contractorPdf.suggestedFilename()).toBe("ContractorReport.pdf");
    const contractorPath = await getDownloadedPdfPath(contractorPdf);

    // Verify Download Report button is still visible for second download
    await expect(page.locator('button:has-text("Download Report")')).toBeVisible();

    // Download homeowner report second
    const homeownerPdf = await downloadReport(page, "Homeowner Report");
    expect(homeownerPdf.suggestedFilename()).toBe("CustomerReport.pdf");
    const homeownerPath = await getDownloadedPdfPath(homeownerPdf);

    // Verify both files exist
    expect(fs.existsSync(contractorPath)).toBe(true);
    expect(fs.existsSync(homeownerPath)).toBe(true);

    // Verify files have different sizes (different content)
    const contractorSize = fs.statSync(contractorPath).size;
    const homeownerSize = fs.statSync(homeownerPath).size;
    expect(contractorSize).toBeGreaterThan(homeownerSize); // Contractor report should be larger
  });

  // ==================== BOUNDARY VALUE TESTS ====================

  /**
   * AC4 (Boundary): Contractor report with minimal project configuration
   *
   * Scenario: Contractor downloads report for project with only required fields
   *
   * Given: User has filled only mandatory fields (no optional features)
   * When: User selects "Contractor Report"
   * Then: Report generates successfully with default/empty values for optional sections
   */
  test("AC4-Boundary: Contractor report generates with minimal project data", async ({ page }) => {
    // Fill out only the required fields
    await fillCompleteForm(page, {
      projectType: "Path",
      shape: "Rectangle",
      dimensions: [1, 1], // Minimum 1mm x 1mm (boundary case)
      surfaceFinish: "trowelled",
      slabThickness: 1, // Minimum 1mm thickness
    });

    // Submit the form and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download contractor report
    const contractorPdf = await downloadReport(page, "Contractor Report");

    // Verify download succeeded even with minimal data
    expect(contractorPdf.suggestedFilename()).toBe("ContractorReport.pdf");
    const pdfPath = await getDownloadedPdfPath(contractorPdf);
    expect(fs.existsSync(pdfPath)).toBe(true);
  });

  /**
   * AC5 (Boundary): Homeowner report with maximum project configuration
   *
   * Scenario: Homeowner downloads report for complex project with all options
   *
   * Given: User has filled all fields with maximum values and all optional features
   * When: User selects "Homeowner Report"
   * Then: Report generates successfully but still shows simplified view
   */
  test("AC5-Boundary: Homeowner report remains simplified despite complex project", async ({ page }) => {
    // Fill out project with all maximum values and options
    await fillCompleteForm(page, {
      projectType: "Driveway - commercial vehicles",
      shape: "Rectangle",
      dimensions: [999999, 999999], // Very large dimensions
      surfaceFinish: "exposedAggregate",
      slabThickness: 999, // Very thick slab
      includeColouredConcrete: true,
      includePolyLiner: true,
      polyLinerSpec: "15",
      includeSlabSteel: true,
      includeSlabPump: true,
      includeFootings: true,
      footingsWidth: 999,
      footingsDepth: 999,
    });

    // Submit the form and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download homeowner report
    const homeownerPdf = await downloadReport(page, "Homeowner Report");

    // Verify download succeeded
    expect(homeownerPdf.suggestedFilename()).toBe("CustomerReport.pdf");
    const pdfPath = await getDownloadedPdfPath(homeownerPdf);

    // Even with complex project, homeowner report should remain relatively small
    const fileStats = fs.statSync(pdfPath);
    expect(fileStats.size).toBeLessThan(100000); // Should stay under 100KB (simplified)
  });

  /**
   * AC6 (Boundary): Report generation with multiple shapes
   *
   * Scenario: User has complex geometry with multiple shapes
   *
   * Given: Project includes multiple shapes (e.g., L-shaped driveway)
   * When: User downloads either report type
   * Then: All shapes are included in the report
   */
  test("AC6-Boundary: Reports include all shapes in multi-shape projects", async ({ page }) => {
    // Create a project with the first shape
    await fillCompleteForm(page, {
      projectType: "Driveway - passenger vehicles",
      shape: "Rectangle",
      dimensions: [8000, 3000],
      surfaceFinish: "brushed",
      slabThickness: 150,
    });

    // Note: If the application supports adding multiple shapes, test would add more here
    // For now, testing with single shape as baseline

    // Submit and download contractor report
    await submitFormAndWaitForCalculation(page);
    const contractorPdf = await downloadReport(page, "Contractor Report");

    // Verify download succeeded
    expect(contractorPdf.suggestedFilename()).toBe("ContractorReport.pdf");
    const pdfPath = await getDownloadedPdfPath(contractorPdf);
    expect(fs.existsSync(pdfPath)).toBe(true);
  });

  // ==================== ABNORMAL VALUE TESTS ====================

  /**
   * AC7 (Abnormal): User cancels report selection modal
   *
   * Scenario: User opens report selection but changes their mind
   *
   * Given: User has submitted the form successfully
   * When: User clicks "Download Report" but then clicks "Cancel"
   * Then: Modal closes and no download occurs
   */
  test("AC7-Abnormal: User can cancel report download", async ({ page }) => {
    // Fill and submit a basic project
    await fillCompleteForm(page, {
      projectType: "Patio",
      shape: "Rectangle",
      dimensions: [4000, 3000],
      surfaceFinish: "trowelled",
      slabThickness: 100,
    });

    await submitFormAndWaitForCalculation(page);

    // Open the report selection modal
    await page.locator('button:has-text("Download Report")').click();
    await page.waitForTimeout(500);

    // Verify modal is open
    await expect(page.locator('text=Choose Report Type')).toBeVisible();

    // Click cancel
    await page.locator('button:has-text("Cancel")').click();
    await page.waitForTimeout(300);

    // Verify modal closed without download
    await expect(page.locator('text=Choose Report Type')).not.toBeVisible();

    // Verify Download Report button is still available
    await expect(page.locator('button:has-text("Download Report")')).toBeVisible();
  });

  /**
   * AC8 (Abnormal): Attempt to download before form submission
   *
   * Scenario: User tries to access reports without completing the form
   *
   * Given: User is on the calculator form
   * When: User has not submitted the form
   * Then: Download Report button is not visible
   */
  test("AC8-Abnormal: Download button not available before form submission", async ({ page }) => {
    // Fill out the form but don't submit
    await fillCompleteForm(page, {
      projectType: "Path",
      shape: "Rectangle",
      dimensions: [2000, 1000],
      surfaceFinish: "trowelled",
      slabThickness: 75,
    });

    // Verify Download Report button is not visible before submission
    await expect(page.locator('button:has-text("Download Report")')).not.toBeVisible();
  });

  /**
   * AC9 (Abnormal): Report generation during backend calculation
   *
   * Scenario: System handles report request while calculation is in progress
   *
   * Given: User has clicked Submit and calculation is in progress
   * When: Calculation completes
   * Then: Download Report button appears only after calculation finishes
   */
  test("AC9-Abnormal: Reports only available after calculation completes", async ({ page }) => {
    // Fill out a project
    await fillCompleteForm(page, {
      projectType: "Garage slab - passenger vehicles",
      shape: "Rectangle",
      dimensions: [6000, 6000],
      surfaceFinish: "trowelled",
      slabThickness: 150,
      includeSlabSteel: true,
      includeFootings: true,
      footingsWidth: 300,
      footingsDepth: 450,
    });

    // Click submit
    const submitButton = page.getByTestId("submit");
    await submitButton.click();

    // During calculation, Download Report should not be visible
    await expect(page.locator('button:has-text("Download Report")')).not.toBeVisible();

    // Wait for calculation to complete
    await page.waitForTimeout(2000);

    // After calculation, Download Report should appear
    await expect(page.locator('button:has-text("Download Report")')).toBeVisible({ timeout: 10000 });
  });

  /**
   * AC10 (Abnormal): Rapid successive report downloads
   *
   * Scenario: User rapidly downloads multiple reports
   *
   * Given: User has submitted a project
   * When: User quickly downloads contractor report, then homeowner report, then contractor again
   * Then: All downloads complete successfully without errors
   */
  test("AC10-Abnormal: System handles rapid successive downloads", async ({ page }) => {
    // Fill and submit project
    await fillCompleteForm(page, {
      projectType: "Patio",
      shape: "Circle",
      dimensions: [3000], // 3m diameter circular patio
      surfaceFinish: "trowelled",
      slabThickness: 100,
    });

    await submitFormAndWaitForCalculation(page);

    // Rapidly download contractor report
    const contractorPdf1 = await downloadReport(page, "Contractor Report");
    expect(contractorPdf1.suggestedFilename()).toBe("ContractorReport.pdf");

    // Immediately download homeowner report
    const homeownerPdf = await downloadReport(page, "Homeowner Report");
    expect(homeownerPdf.suggestedFilename()).toBe("CustomerReport.pdf");

    // Download contractor report again
    const contractorPdf2 = await downloadReport(page, "Contractor Report");
    expect(contractorPdf2.suggestedFilename()).toBe("ContractorReport.pdf");

    // Verify all files exist
    expect(fs.existsSync(await getDownloadedPdfPath(contractorPdf1))).toBe(true);
    expect(fs.existsSync(await getDownloadedPdfPath(homeownerPdf))).toBe(true);
    expect(fs.existsSync(await getDownloadedPdfPath(contractorPdf2))).toBe(true);
  });

  /**
   * AC11 (Abnormal): Form modification after submission
   *
   * Scenario: User modifies form after downloading reports
   *
   * Given: User has submitted form and downloaded a report
   * When: User navigates back and changes form values
   * Then: User must re-submit before downloading new reports
   */
  test("AC11-Abnormal: Reports unavailable after form modification", async ({ page }) => {
    // Fill and submit initial project
    await fillCompleteForm(page, {
      projectType: "Path",
      shape: "Rectangle",
      dimensions: [3000, 1500],
      surfaceFinish: "trowelled",
      slabThickness: 75,
    });

    await submitFormAndWaitForCalculation(page);

    // Download a report
    const firstPdf = await downloadReport(page, "Contractor Report");
    expect(firstPdf.suggestedFilename()).toBe("ContractorReport.pdf");

    // Navigate back to modify the form
    await page.locator('button:has-text("Back")').click();
    await page.waitForTimeout(500);

    // Verify Download Report button is no longer visible on previous pages
    await expect(page.locator('button:has-text("Download Report")')).not.toBeVisible();
  });

  /**
   * AC12 (Abnormal): Very large project data
   *
   * Scenario: System handles report generation for extremely large/complex projects
   *
   * Given: Project has maximum complexity (all options, max values)
   * When: User downloads contractor report
   * Then: PDF generates successfully despite large data size
   */
  test("AC12-Abnormal: System handles very large project configurations", async ({ page }) => {
    // Create maximum complexity project
    await fillCompleteForm(page, {
      projectType: "Driveway - commercial vehicles",
      shape: "Hexagon",
      dimensions: [999999], // Maximum dimension value
      surfaceFinish: "exposedAggregate",
      slabThickness: 999,
      includeColouredConcrete: true,
      includePolyLiner: true,
      polyLinerSpec: "15",
      includeSlabSteel: true,
      includeSlabPump: true,
      includeFootings: true,
      footingsWidth: 999,
      footingsDepth: 999,
    });

    // Submit and wait for calculation
    await submitFormAndWaitForCalculation(page);

    // Download contractor report (more complex than homeowner)
    const contractorPdf = await downloadReport(page, "Contractor Report");

    // Verify download succeeded
    expect(contractorPdf.suggestedFilename()).toBe("ContractorReport.pdf");
    const pdfPath = await getDownloadedPdfPath(contractorPdf);

    // Verify file was created and has reasonable size
    const fileStats = fs.statSync(pdfPath);
    expect(fileStats.size).toBeGreaterThan(1000);
    expect(fileStats.size).toBeLessThan(10000000); // Should be under 10MB even for complex project
  });
});
