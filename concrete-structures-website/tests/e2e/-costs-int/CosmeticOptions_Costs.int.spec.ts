import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/-costs-int/CosmeticOptions_Costs.int.spec.ts

/**
 * Integration test suite for cosmetic options and their associated costs.
 * Tests that the correct cost fields (unit costs and minimums) appear based on
 * cosmetic option selections (colored concrete, surface finish types).
 * Each test navigates through the form to verify cost values match expected defaults.
 */
test.describe('Integration testing cosmetic options - costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Trowelled surface finish costs without colored concrete
     * Verifies that:
     * - When colored concrete is NOT checked, its cost fields do not appear
     * - Surface finish "Trowelled" displays correct unit cost ($3/m²)
     * - Surface finish "Trowelled" displays correct minimum cost ($35)
     *
     * Test flow: Navigate to form - Select square shape - Choose Trowelled finish - Verify costs
     */
    test('Check that coloured concrete does not appear when not checked and that surface finish trowelled has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Check that coloured concrete is not there
        await expect(page.locator('input[name="minimums.slabConcreteColoured"]')).toHaveCount(0);

        //Check that Surface finish Trowelled has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("3");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("35");
    });

    /**
     * Test: Brushed surface finish costs with colored concrete
     * Verifies that:
     * - When colored concrete IS checked, its cost fields appear with correct values
     * - Colored concrete unit cost is $20/m²
     * - Colored concrete minimum cost is $20
     * - Surface finish "Brushed" displays correct unit cost ($3/m²)
     * - Surface finish "Brushed" displays correct minimum cost ($59)
     *
     * Test flow: Navigate to form - Select square shape - Enable colored concrete - Choose Brushed finish - Verify costs
     */
    test('Check that coloured concrete appears when checked and that surface finish brushed has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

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

    /**
     * Test: Stamped surface finish costs
     * Verifies that:
     * - Surface finish "Stamped" displays correct unit cost ($4/m²)
     * - Surface finish "Stamped" displays correct minimum cost ($60)
     *
     * Test flow: Navigate to form - Select square shape - Choose Stamped finish - Verify costs
     */
    test('Check that surface finish stamped has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Stamped");
        await page.getByTestId("next-button").click();

        //Check that Surface finish Stamped has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("4");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("60");
    });

    /**
     * Test: Exposed aggregate surface finish costs
     * Verifies that:
     * - Surface finish "Exposed aggregate" displays correct unit cost ($5/m²)
     * - Surface finish "Exposed aggregate" displays correct minimum cost ($61)
     *
     * Test flow: Navigate to form - Select square shape - Choose Exposed aggregate finish - Verify costs
     */
    test('Check that surface finish Exposed aggregate has the correct minimum and unit costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();

        //More test setup
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("exposedAggregate");
        await page.getByTestId("next-button").click();

        //Check that Surface finish Exposed aggregate has the correct unit and minimum cost
        await expect(page.locator('input[name="costs.slabConcreteFinish"]')).toHaveValue("5");
        await expect(page.locator('input[name="minimums.slabConcreteFinish"]')).toHaveValue("61");
    });
});