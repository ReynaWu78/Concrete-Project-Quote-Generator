import { test, expect } from "@playwright/test"

// To test
// npm test run test:inte
// npx playwright test tests/e2e/-costs-int/SlabOptions_Costs.int.spec.ts

//Note that slab pump appears in cost regardless of selection - from model 

//This is checking the correct values appear for various costs
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    test('Check that Slab steel does not appear when not checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Auto unselected so go to next page
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs are not there
        await expect(page.locator('input[name="costs.slabSteel"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.slabSteel"]')).toHaveCount(0);
    });

    test('Check that Slab steel appears and has the correct values when checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Select slab steel
        await page.getByTestId("Slab Options").click();
        await page.locator('input[name="slabOptions.slabSteel"]').click();
        await page.getByTestId("next-button").click();

        //Check that slab steel minimum and unit costs are correct
        await expect(page.locator('input[name="costs.slabSteel"]')).toHaveValue("2");
        await expect(page.locator('input[name="minimums.slabSteel"]')).toHaveValue("53");
    });
});