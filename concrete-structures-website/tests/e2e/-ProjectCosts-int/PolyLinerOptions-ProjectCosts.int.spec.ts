import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/PolyLinerOptions-ProjectCosts.int.spec.ts

test.describe('Modifying poly liner options checking to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base case with no poly liner modification
     * Verifies that:
     * - Default total remains unchanged when poly liner is not enabled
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
     * Test: Poly liner enabled with 10 mm specification
     * Verifies that:
     * - Enabling poly liner and selecting 10 mm spec correctly updates the total
     * - Backend total reflects expected updated value ($1743)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Trowelled finish - Enable poly liner - Select 10 mm - Submit - Verify total
     */
    test('Check Poly Liner, select 10 mm', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for test
        await page.getByTestId('Poly Liner Options (Optional)').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("10");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1743");
    });

    /**
     * Test: Poly liner enabled with 15 mm specification
     * Verifies that:
     * - Enabling poly liner and selecting 15 mm spec correctly updates the total
     * - Backend total reflects expected updated value ($1744)
     *
     * Test flow: Navigate to form - Select square - Input 1000 mm - Choose Trowelled finish - Enable poly liner - Select 15 mm - Submit - Verify total
     */
    test('Check Poly Liner, select 15 mm', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for test
        await page.getByTestId('Poly Liner Options (Optional)').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("15");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1744");
    });
})