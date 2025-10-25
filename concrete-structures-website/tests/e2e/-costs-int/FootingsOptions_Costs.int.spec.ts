import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/-costs-int/FootingsOptions_Costs.int.spec.ts

// Note that footings pump and footings steel appear regardless - this is an artefact of the excel model
// But in my opinion its a bug but whatever

/**
 * Integration test suite for footings options and their associated costs.
 * Tests that the correct cost fields (unit costs and minimums) appear based on
 * whether footings are required. When footings are not required, their associated
 * cost fields should not appear in the costs section.
 *
 * Note: There's a known issue where footings pump and footings steel may appear
 * regardless of selection - this is an artifact from the Excel model.
 */
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Footings costs hidden when footings not required
     * Verifies that:
     * - When footings are NOT required, footings steel cost fields do not appear
     * - When footings are NOT required, footings concrete cost fields do not appear
     * - Both unit costs and minimum costs are properly hidden
     *
     * Test flow: Navigate to form - Select square shape - Select surface finish - Verify cost fields absent
     */
    test('Check that footings associated costs do not appear when not checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Note on Path footings is automatically unselected so we can continue
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs are not there
        //Footings steel
        await expect(page.locator('input[name="costs.footingsSteel"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.footingsSteel"]')).toHaveCount(0);
        //Footings concrete
        await expect(page.locator('input[name="costs.footingsConcrete"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.footingsConcrete"]')).toHaveCount(0);
    });

    /**
     * Test: Footings costs appear with correct defaults when footings required
     * Verifies that:
     * - When footings ARE required, footings steel cost fields appear
     * - Footings steel unit cost is $5/m
     * - Footings steel minimum cost is $54
     * - Footings concrete unit cost is $400/m³
     * - Footings concrete minimum cost is $58
     *
     * Test flow: Navigate to form - Select square shape - Select surface finish - Enable footings - Enter dimensions - Verify costs
     */
    test('Check that footings associated costs appear when checked and have valid default values', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Select Footings Required
        await page.getByTestId('Footings Options (Optional)').click();
        await page.locator('input[name="footingsOptions.footingsRequired"]').click();
        await page.locator('input[name="footingsOptions.footingsWidth"]').fill("1");
        await page.locator('input[name="footingsOptions.footingsDepth"]').fill("1");
        await page.getByTestId("next-button").click();

        //Validate minimum and unit costs
        //Footings steel
        await expect(page.locator('input[name="costs.footingsSteel"]')).toHaveValue("5");
        await expect(page.locator('input[name="minimums.footingsSteel"]')).toHaveValue("54");
        //Footings concrete
        await expect(page.locator('input[name="costs.footingsConcrete"]')).toHaveValue("400");
        await expect(page.locator('input[name="minimums.footingsConcrete"]')).toHaveValue("58");
    })
});