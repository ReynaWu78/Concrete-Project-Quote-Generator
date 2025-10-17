import { test, expect } from "@playwright/test"

// To test
// npm test run test:inte
// npx playwright test tests/e2e/-costs-int/CosmeticOptions_Costs.int.spec.ts

//This is checking the correct values appear for various costs
test.describe('Integration testing cosmetic options - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    test('Check that coloured concrete does not appear when not checked and that surface finish trowelled has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Check that coloured concrete is not there
        await expect(page.locator('input[name="minimums.slabConcreteColoured"]')).toHaveCount(0);

        //Check that Surface finish Trowelled has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("3");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("35");
    });

    test('Check that coloured concrete appears when checked and that surface finish brushed has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();

        //More test setup
        await page.locator('input[name="cosmeticOptions.colouredConcrete"]').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Brushed");
        await page.getByTestId("next-button").click();

        //Check that coloured concrete has the correct unit and minimum costs
        await expect(page.locator('input[name="costs.slabConcreteColoured"]')).toHaveValue("20");
        await expect(page.locator('input[name="minimums.slabConcreteColoured"]')).toHaveValue("20");

        //Check that Surface finish Brushed has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("3");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("59");
    });

    test('Check that surface finish stamped has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Stamped");
        await page.getByTestId("next-button").click();

        //Check that Surface finish Stamped has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("4");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("60");
    });

    test('Check that surface finish Exposed aggregate has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("exposedAggregate");
        await page.getByTestId("next-button").click();

        //Check that Surface finish Exposed aggregate has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("5");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("61");
    });
});