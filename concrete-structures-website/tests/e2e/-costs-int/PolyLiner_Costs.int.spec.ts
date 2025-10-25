import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/-costs-int/PolyLiner_Costs.int.spec.ts

/**
 * Integration test suite for poly liner options and their associated costs.
 * Tests that the correct cost fields (unit costs and minimums) appear based on
 * whether poly liner is selected and which specification (10mm or 15mm) is chosen.
 * When poly liner is not selected, cost fields should not appear.
 */
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Poly liner costs hidden when not selected
     * Verifies that:
     * - When poly liner is NOT selected, poly liner cost fields do not appear
     * - Both unit costs and minimum costs are properly hidden
     *
     * Test flow: Navigate to form → Select square shape → Select surface finish → Verify cost fields absent
     */
    test('Check that poly liner does not appear when not checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Note on Path poly liner is automatically unselected so we can continue
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs are not there
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveCount(0);
    });

    /**
     * Test: Poly liner 10mm specification costs
     * Verifies that:
     * - When poly liner IS selected with 10mm specification, cost fields appear
     * - Poly liner 10mm unit cost is $2/m²
     * - Poly liner 10mm minimum cost is $51
     *
     * Test flow: Navigate to form → Select square shape → Select surface finish → Enable poly liner → Select 10mm spec → Verify costs
     */
    test('Check that correct minimum and unit costs appear when poly liner selected with 10 mm spec', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for the specific test
        await page.getByTestId('Poly Liner Options (Optional)').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("10");
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs for 10 mm poly liner are correct
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveValue("2");
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveValue("51");
    });

    /**
     * Test: Poly liner 15mm specification costs
     * Verifies that:
     * - When poly liner IS selected with 15mm specification, cost fields appear
     * - Poly liner 15mm unit cost is $3/m²
     * - Poly liner 15mm minimum cost is $52
     *
     * Test flow: Navigate to form - Select square shape - Select surface finish - Enable poly liner - Select 15mm spec - Verify costs
     */
    test('Check that correct minimum and unit costs appear when poly liner selected with 15 mm spec', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for the specific test
        await page.getByTestId('Poly Liner Options (Optional)').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("15");
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs for 10 mm poly liner are correct
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveValue("3");
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveValue("52");
    });
});