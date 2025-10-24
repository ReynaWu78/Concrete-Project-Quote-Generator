import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/CosmeticOptions-ProjectCosts.int.spec.ts

test.describe('Modifying Cosmetic options checking to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base cost calculation for Trowelled surface finish
     * Verifies that:
     * - Selecting a large square slab (1000 mm) with Trowelled finish and default options
     *   results in the correct calculated total
     * - Backend total matches expected default value ($1692)
     *
     * Test flow: Navigate to form - Select square → Input 1000 mm - Choose Trowelled finish - Submit - Verify total
     */
    test('Verify trowelled has the correct cost (base case)', async ({ page }) => {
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
     * Test: Trowelled surface finish with coloured concrete enabled
     * Verifies that:
     * - Enabling coloured concrete correctly adds its cost to the total
     * - Combined backend total reflects the expected increase ($1712)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Trowelled - enable coloured concrete - Submit - Verify total
     */
    test('Added coloured costs, verifying costs correct', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        //Test setup
        await page.locator('input[name="cosmeticOptions.colouredConcrete"]').click();
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1712");
    });

    /**
     * Test: Base cost calculation for Brushed surface finish
     * Verifies that:
     * - Selecting a 1000 mm square slab with Brushed finish and default options
     *   results in the correct calculated total
     * - Backend total matches expected default value ($1716)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Brushed finish - Submit - Verify total
     */
    test('Verify Brushed has the correct cost (base case)', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //Test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Brushed");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1716");
    });

    /**
     * Test: Base cost calculation for Stamped surface finish
     * Verifies that:
     * - Selecting a 1000 mm square slab with Stamped finish and default options
     *   results in the correct calculated total
     * - Backend total matches expected default value ($1717)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Stamped finish - Submit - Verify total
     */
    test('Verify Stamped has the correct cost (base case)', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //Test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Stamped");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1717");
    });

    /**
     * Test: Base cost calculation for Exposed Aggregate surface finish
     * Verifies that:
     * - Selecting a 1000 mm square slab with Exposed Aggregate finish and default options
     *   results in the correct calculated total
     * - Backend total matches expected default value ($1718)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Exposed Aggregate finish - Submit - Verify total
     */
    test('Verify Exposed aggregate has the correct cost (base case)', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //Test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("exposedAggregate");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1718");
    });
});