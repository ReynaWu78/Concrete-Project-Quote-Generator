import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/FootingsOptions-ProjectCosts.int.spec.ts

test.describe('Modifying footings options checking to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base case with no footings modification
     * Verifies that:
     * - Default total remains unchanged when no footings are enabled
     * - Trowelled surface finish base total is correctly calculated ($1692)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Trowelled finish - Submit - Verify total
     */
    test('Base case no modification', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1692");
    });

    /**
     * Test: Footings enabled with no additional cost options
     * Verifies that:
     * - Enabling required footings with specified width and depth recalculates total correctly
     * - No optional footings extras are selected, so only base cost is added
     * - Backend total reflects expected updated total ($3346)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Trowelled finish - Enable footings - Input width/depth - Submit - Verify total
     */
    test('Adding footings required, with no extra associated costs having valid costs', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for tests
        await page.getByTestId('Footings Options (Optional)').click();
        await page.locator('input[name="footingsOptions.footingsRequired"]').click();
        await page.locator('input[name="footingsOptions.footingsWidth"]').fill("1000");
        await page.locator('input[name="footingsOptions.footingsDepth"]').fill("1000");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("3346");
    });
})