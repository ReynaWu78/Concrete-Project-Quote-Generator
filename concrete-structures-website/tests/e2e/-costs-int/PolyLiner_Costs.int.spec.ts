import { test, expect } from "@playwright/test"

// To test
// npm test run test:inte
// npx playwright test tests/e2e/-costs-int/PolyLiner_Costs.int.spec.ts

//This is checking the correct values appear for various costs
test.describe('Integration testing poly liner specs - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    test('Check that poly liner does not appear when not checked', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Note on Path poly liner is automatically unselected so we can continue
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs are not there
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveCount(0);
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveCount(0);
    });

    test('Check that correct minimum and unit costs appear when poly liner selected with 10 mm spec', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for the specific test
        await page.getByTestId('Poly Liner Options').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("10");
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs for 10 mm poly liner are correct
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveValue("2");
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveValue("51");
    });

    test('Check that correct minimum and unit costs appear when poly liner selected with 15 mm spec', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup for the specific test
        await page.getByTestId('Poly Liner Options').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("15");
        await page.getByTestId("next-button").click();

        //Check the minimum and unit costs for 10 mm poly liner are correct
        await expect(page.locator('input[name="costs.polyLiner"]')).toHaveValue("3");
        await expect(page.locator('input[name="minimums.polyLiner"]')).toHaveValue("52");
    });
});