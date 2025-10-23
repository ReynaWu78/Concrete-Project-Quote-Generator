// How to execute test-cases:
// - Launch the database server
// - Run the command 'npx playwright test tests/e2e/ProgressBarValidation.spec.ts' in CLI
// - Results stored in HTML file 
// - Check the results with the command 'npx playwright show-report'

import { test, expect, Page } from "@playwright/test";

/**
 * Test suite for progress bar validations in calculator form.
 * Tests that the progress bar is visible, updates correctly as the user
 * navigates between pages using Next/Back buttons, and displays the completion percentage.
 */
test.describe("Calculator Form Progress Bar Validations", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  /**
   * Helper function to get the progress bar element
   */
  const getProgressBar = (page: Page) => {
    return page.locator('[data-testid="progress-bar-fill"]');
  };

  /**
   * Helper function to get the progress bar container
   */
  const getProgressBarContainer = (page: Page) => {
    return page.locator('[data-testid="progress-bar-container"]');
  };

  /**
   * Helper function to get the progress bar width as a percentage
   */
  const getProgressWidth = async (page: Page): Promise<number> => {
    const progressBar = getProgressBar(page);
    const width = await progressBar.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.width);
    });
    const container = await getProgressBarContainer(page);
    const containerWidth = await container.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return parseFloat(style.width);
    });
    return (width / containerWidth) * 100;
  };

  /**
   * Helper function to get the displayed percentage text
   */
  const getProgressPercentageText = async (page: Page): Promise<string> => {
    const percentageElement = page.locator('[data-testid="progress-percentage"]');
    return await percentageElement.textContent() || "0%";
  };

  /**
   * Test: Progress bar is visible on initial load
   * Verifies that:
   * - Progress bar container is visible
   * - Progress bar fill is visible
   * - Initial progress is 33% (page 1 of 3)
   * - Percentage text displays "33%"
   */
  test("progress bar is visible on page load", async ({ page }) => {
    // Check that the progress bar container is visible
    const progressContainer = getProgressBarContainer(page);
    await expect(progressContainer).toBeVisible();

    // Check that the progress bar fill is visible
    const progressBar = getProgressBar(page);
    await expect(progressBar).toBeVisible();

    // Wait for initial render
    await page.waitForTimeout(500);

    // Verify initial progress is 33% (page 1 of 3)
    const width = await getProgressWidth(page);
    expect(width).toBeGreaterThanOrEqual(30);
    expect(width).toBeLessThanOrEqual(35);

    // Verify percentage text
    const percentageText = await getProgressPercentageText(page);
    expect(percentageText).toBe("33%");
  });

  /**
   * Test: Progress bar increases when clicking Next button to page 2
   * Verifies that:
   * - Progress increases from 33% to 67% when moving to page 2
   * - Percentage text updates to "67%"
   */
  test("progress bar increases when clicking Next to page 2", async ({ page }) => {
    // Get initial progress (should be 33% on page 1)
    await page.waitForTimeout(500);
    const initialProgress = await getProgressWidth(page);
    const initialPercentage = await getProgressPercentageText(page);
    
    expect(initialProgress).toBeGreaterThanOrEqual(30);
    expect(initialProgress).toBeLessThanOrEqual(35);
    expect(initialPercentage).toBe("33%");

    // Fill required fields on page 1
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");

    // Click Next button
    await page.getByTestId("next-button").click();

    // Wait for page transition
    await page.waitForTimeout(500);

    // Verify progress increased to 67% (page 2 of 3)
    const newProgress = await getProgressWidth(page);
    const newPercentage = await getProgressPercentageText(page);
    
    expect(newProgress).toBeGreaterThan(initialProgress);
    expect(newProgress).toBeGreaterThanOrEqual(65);
    expect(newProgress).toBeLessThanOrEqual(70);
    expect(newPercentage).toBe("67%");
  });

  /**
   * Test: Progress bar increases when clicking Next button to page 3
   * Verifies that:
   * - Progress increases from 67% to 100% when moving to page 3
   * - Percentage text updates to "100%"
   */
  test("progress bar increases when clicking Next to page 3", async ({ page }) => {
    // Navigate to page 2 first
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();

    // Get progress on page 2 (should be 67%)
    await page.waitForTimeout(500);
    const page2Progress = await getProgressWidth(page);
    const page2Percentage = await getProgressPercentageText(page);
    
    expect(page2Progress).toBeGreaterThanOrEqual(65);
    expect(page2Progress).toBeLessThanOrEqual(70);
    expect(page2Percentage).toBe("67%");

    // Fill required field on page 2
    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

    // Click Next button to go to page 3
    await page.getByTestId("next-button").click();

    // Wait for page transition
    await page.waitForTimeout(500);

    // Verify progress increased to 100% (page 3 of 3)
    const page3Progress = await getProgressWidth(page);
    const page3Percentage = await getProgressPercentageText(page);
    
    expect(page3Progress).toBeGreaterThan(page2Progress);
    expect(page3Progress).toBeGreaterThanOrEqual(95);
    expect(page3Progress).toBeLessThanOrEqual(100);
    expect(page3Percentage).toBe("100%");
  });

  /**
   * Test: Progress bar decreases when clicking Back button from page 2
   * Verifies that:
   * - Progress decreases from 67% to 33% when going back to page 1
   * - Percentage text updates to "33%"
   */
  test("progress bar decreases when clicking Back from page 2", async ({ page }) => {
    // Navigate to page 2
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();

    // Get progress on page 2
    await page.waitForTimeout(500);
    const page2Progress = await getProgressWidth(page);
    const page2Percentage = await getProgressPercentageText(page);
    
    expect(page2Progress).toBeGreaterThanOrEqual(65);
    expect(page2Progress).toBeLessThanOrEqual(70);
    expect(page2Percentage).toBe("67%");

    // Click Back button
    await page.locator('button:has-text("Back")').click();

    // Wait for page transition
    await page.waitForTimeout(500);

    // Verify progress decreased to 33% (back to page 1)
    const page1Progress = await getProgressWidth(page);
    const page1Percentage = await getProgressPercentageText(page);
    
    expect(page1Progress).toBeLessThan(page2Progress);
    expect(page1Progress).toBeGreaterThanOrEqual(30);
    expect(page1Progress).toBeLessThanOrEqual(35);
    expect(page1Percentage).toBe("33%");
  });

  /**
   * Test: Progress bar decreases when clicking Back button from page 3
   * Verifies that:
   * - Progress decreases from 100% to 67% when going back to page 2
   * - Percentage text updates to "67%"
   */
  test("progress bar decreases when clicking Back from page 3", async ({ page }) => {
    // Navigate to page 3
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();

    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    await page.getByTestId("next-button").click();

    // Get progress on page 3
    await page.waitForTimeout(500);
    const page3Progress = await getProgressWidth(page);
    const page3Percentage = await getProgressPercentageText(page);
    
    expect(page3Progress).toBeGreaterThanOrEqual(95);
    expect(page3Progress).toBeLessThanOrEqual(100);
    expect(page3Percentage).toBe("100%");

    // Click Back button
    await page.locator('button:has-text("Back")').click();

    // Wait for page transition
    await page.waitForTimeout(500);

    // Verify progress decreased to 67% (back to page 2)
    const page2Progress = await getProgressWidth(page);
    const page2Percentage = await getProgressPercentageText(page);
    
    expect(page2Progress).toBeLessThan(page3Progress);
    expect(page2Progress).toBeGreaterThanOrEqual(65);
    expect(page2Progress).toBeLessThanOrEqual(70);
    expect(page2Percentage).toBe("67%");
  });

  /**
   * Test: Progress bar updates correctly through full forward navigation
   * Verifies that:
   * - Progress goes 33% -> 67% -> 100% as user navigates forward
   * - Percentage text updates at each step
   */
  test("progress bar updates correctly through full forward navigation", async ({ page }) => {
    // Page 1: 33%
    await page.waitForTimeout(500);
    let currentProgress = await getProgressWidth(page);
    let currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(30);
    expect(currentProgress).toBeLessThanOrEqual(35);
    expect(currentPercentage).toBe("33%");

    // Navigate to page 2: 67%
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();
    
    await page.waitForTimeout(500);
    currentProgress = await getProgressWidth(page);
    currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(65);
    expect(currentProgress).toBeLessThanOrEqual(70);
    expect(currentPercentage).toBe("67%");

    // Navigate to page 3: 100%
    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    await page.getByTestId("next-button").click();
    
    await page.waitForTimeout(500);
    currentProgress = await getProgressWidth(page);
    currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(95);
    expect(currentProgress).toBeLessThanOrEqual(100);
    expect(currentPercentage).toBe("100%");
  });

  /**
   * Test: Progress bar updates correctly through full backward navigation
   * Verifies that:
   * - Progress goes 100% -> 67% -> 33% as user navigates backward
   * - Percentage text updates at each step
   */
  test("progress bar updates correctly through full backward navigation", async ({ page }) => {
    // Navigate to page 3 first
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();

    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    await page.getByTestId("next-button").click();

    // Page 3: 100%
    await page.waitForTimeout(500);
    let currentProgress = await getProgressWidth(page);
    let currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(95);
    expect(currentProgress).toBeLessThanOrEqual(100);
    expect(currentPercentage).toBe("100%");

    // Back to page 2: 67%
    await page.locator('button:has-text("Back")').click();
    await page.waitForTimeout(500);
    currentProgress = await getProgressWidth(page);
    currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(65);
    expect(currentProgress).toBeLessThanOrEqual(70);
    expect(currentPercentage).toBe("67%");

    // Back to page 1: 33%
    await page.locator('button:has-text("Back")').click();
    await page.waitForTimeout(500);
    currentProgress = await getProgressWidth(page);
    currentPercentage = await getProgressPercentageText(page);
    expect(currentProgress).toBeGreaterThanOrEqual(30);
    expect(currentProgress).toBeLessThanOrEqual(35);
    expect(currentPercentage).toBe("33%");
  });

  /**
   * Test: Progress bar has smooth transition animation
   * Verifies that:
   * - Progress bar has CSS transition for smooth animation
   */
  test("progress bar has smooth transition animation", async ({ page }) => {
    // Check that the progress bar has transition CSS class
    const progressBar = getProgressBar(page);
    const hasTransition = await progressBar.evaluate((el) => {
      const style = window.getComputedStyle(el);
      return style.transitionProperty.includes('all') || style.transitionProperty.includes('width');
    });

    expect(hasTransition).toBe(true);
  });

  /**
   * Test: Percentage text is always visible next to progress bar
   * Verifies that:
   * - Percentage text element exists
   * - Percentage text is visible on all pages
   */
  test("percentage text is visible on all pages", async ({ page }) => {
    // Check visibility on page 1
    await page.waitForTimeout(500);
    const percentageElement = page.locator('[data-testid="progress-percentage"]');
    await expect(percentageElement).toBeVisible();
    expect(await percentageElement.textContent()).toBe("33%");

    // Navigate to page 2 and check
    await page.getByTestId('Project Geometry*').click();
    await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
    await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("10");
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(500);
    await expect(percentageElement).toBeVisible();
    expect(await percentageElement.textContent()).toBe("67%");

    // Navigate to page 3 and check
    await page.getByTestId('Cosmetic Options*').click();
    await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
    await page.getByTestId("next-button").click();
    await page.waitForTimeout(500);
    await expect(percentageElement).toBeVisible();
    expect(await percentageElement.textContent()).toBe("100%");
  });
});