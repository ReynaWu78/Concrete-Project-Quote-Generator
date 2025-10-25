import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/-costs-int/SlabOptions_Costs.int.spec.ts

//Note that slab pump appears in cost regardless of selection - from model

/**
 * Integration test suite for slab options and their associated costs.
 * Tests that the correct cost fields (unit costs and minimums) appear based on
 * whether slab steel is selected. When slab steel is not selected, its cost
 * fields should not appear in the costs section.
 *
 * Note: Slab pump appears in costs regardless of selection - this behavior
 * comes from the underlying Excel model.
 */
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Slab steel costs hidden when not selected
     * Verifies that:
     * - When slab steel is NOT selected, slab steel cost fields do not appear
     * - Both unit costs and minimum costs are properly hidden
     *
     * Test flow: Navigate to form - Select square shape - Select surface finish - Verify cost fields absent
     */
    test('Check that Slab steel does not appear when not checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Auto unselected so go to next page
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs are not there
        await expect(page.locator('input[name="costs.slabSteel"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.slabSteel"]')).toHaveCount(0);
    });

    /**
     * Test: Slab steel costs appear with correct defaults when selected
     * Verifies that:
     * - When slab steel IS selected, slab steel cost fields appear
     * - Slab steel unit cost is $2/m²
     * - Slab steel minimum cost is $53
     *
     * Test flow: Navigate to form - Select square shape - Select surface finish - Enable slab steel - Verify costs
     */
    test('Check that Slab steel appears and has the correct values when checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Select slab steel
        await page.getByTestId("Slab Options (Optional)").click();
        await page.locator('input[name="slabOptions.slabSteel"]').click();
        await page.getByTestId("next-button").click();

        //Check that slab steel minimum and unit costs are correct
        await expect(page.locator('input[name="costs.slabSteel"]')).toHaveValue("2");
        await expect(page.locator('input[name="minimums.slabSteel"]')).toHaveValue("53");
    });
});