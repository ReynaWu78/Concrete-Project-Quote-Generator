import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/SlabOptions-ProjectCosts.int.spec.ts

test.describe('Modifying Slab options checking to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base case with no slab modifications
     * Verifies that:
     * - A 1000 mm Square slab with Trowelled finish produces the expected default total ($1692)
     *
     * Test flow: Navigate to form - Select Square - Input 1000 mm - Choose Trowelled - Submit - Verify total
     */
    test('Base case no modification', async ({page}) => {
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
     * Test: Adding slab steel reinforcement
     * Verifies that:
     * - Enabling slab steel on a 1000 mm × 1000 mm Square Trowelled slab correctly updates the total ($1800)
     *
     * Test flow: Navigate to form - Select Square - Input 1000 mm - Choose Trowelled - Enable slab steel - Submit - Verify total
     */
    test('Check Slab steel, verifying correct cost', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Test setup
        await page.getByTestId("Slab Options (Optional)").click();
        await page.locator('input[name="slabOptions.slabSteel"]').click();
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1800");
    });

    /**
     * Test: Changing slab thickness
     * Verifies that:
     * - Increasing slab thickness on a 1000 mm × 1000 mm Square Trowelled slab correctly updates the total ($2035)
     *
     * Test flow: Navigate to form - Select Square - Input 1000 mm - Choose Trowelled - Change slab thickness - Submit - Verify total
     */
    test('Changing slab thickness, verifying correct cost', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Test setup
        await page.getByTestId("Slab Options (Optional)").click();
        await page.locator('input[name="slabOptions.slabThickness"]').fill("1000");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("2035");
    });
});