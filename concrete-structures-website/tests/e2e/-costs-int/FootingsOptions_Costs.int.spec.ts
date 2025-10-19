import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/-costs-int/FootingsOptions_Costs.int.spec.ts

// Note that footings pump and footings steel appear regardless - this is an artefact of the excel model
// But in my opinion its a bug but whatever

//This is checking the correct values appear for various costs
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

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

    test('Check that footings associated costs appear when checked and have valid default values', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Select Footings Required
        await page.getByTestId('Footings Options').click();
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