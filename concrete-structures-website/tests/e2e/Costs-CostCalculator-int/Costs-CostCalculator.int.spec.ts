import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/Costs-CostCalculator-int/Costs-CostCalculator.int.spec.ts

test.describe('Modifying various minimum and unit costs to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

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

    test('Modifying formwork costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.formwork"]').fill("25")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1892");

        await page.locator('input[name="costs.formwork"]').fill("1");
        //Validating minimum cost update
        await page.locator('input[name="minimums.formwork"]').fill("20")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1632");
    });

    test('Modifying slab concrete costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcrete"]').fill("1000")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1710");

        await page.locator('input[name="costs.slabConcrete"]').fill("400");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcrete"]').fill("20")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1665");
    });

    test('Modifying slab concrete pump costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcretePump"]').fill("500")
        await page.locator('input[name="minimums.slabConcretePump"]').fill("20");
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1192");

        await page.locator('input[name="costs.slabConcretePump"]').fill("20");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcretePump"]').fill("200")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("892");
    });

    test('Modifying footings concrete pump costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.footingsConcretePump"]').fill("200")
        await page.locator('input[name="minimums.footingsConcretePump"]').fill("20");
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1392");

        await page.locator('input[name="costs.footingsConcretePump"]').fill("20");
        //Validating minimum cost update
        await page.locator('input[name="minimums.footingsConcretePump"]').fill("100")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1292");
    });

    test('Modifying trowelled finish costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcreteFinish"]').fill("50")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1707");

        await page.locator('input[name="costs.slabConcreteFinish"]').fill("3");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcreteFinish"]').fill("25")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1682");
    });

    test('Modifying Brushed finish costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Brushed");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcreteFinish"]').fill("60")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1717");

        await page.locator('input[name="costs.slabConcreteFinish"]').fill("3");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcreteFinish"]').fill("25")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1682");
    });

    test('Modifying Stamped finish costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Stamped");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcreteFinish"]').fill("70")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1727");

        await page.locator('input[name="costs.slabConcreteFinish"]').fill("4");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcreteFinish"]').fill("25")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1682");
    });

    test('Modifying Exposed aggregate finish costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("exposedAggregate");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcreteFinish"]').fill("70")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1727");

        await page.locator('input[name="costs.slabConcreteFinish"]').fill("5");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcreteFinish"]').fill("25")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1682");
    });

    test('Modifying coloured concrete costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('input[name="cosmeticOptions.colouredConcrete"]').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabConcreteColoured"]').fill("40")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1732");

        await page.locator('input[name="costs.slabConcreteColoured"]').fill("20");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabConcreteColoured"]').fill("30")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1722");
    });

    test('Modifying poly liner 10 mm costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId('Poly Liner Options').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("10");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.polyLiner"]').fill("60")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1752");

        await page.locator('input[name="costs.polyLiner"]').fill("2");
        //Validating minimum cost update
        await page.locator('input[name="minimums.polyLiner"]').fill("100")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1792");
    });

    test('Modifying poly liner 15 mm costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId('Poly Liner Options').click();
        await page.locator('input[name="polyLinerOptions.polyLiner"]').click();
        await page.locator('select[name="polyLinerOptions.polyLinerSpec"]').selectOption("15");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.polyLiner"]').fill("60")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1752");

        await page.locator('input[name="costs.polyLiner"]').fill("2");
        //Validating minimum cost update
        await page.locator('input[name="minimums.polyLiner"]').fill("100")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1792");
    });

    test('Modifying slab steel costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId("Slab Options").click();
        await page.locator('input[name="slabOptions.slabSteel"]').click();
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabSteel"]').fill("60")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1807");

        await page.locator('input[name="costs.slabSteel"]').fill("2");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabSteel"]').fill("100")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1847");
    });

    test('Modifying bar chairs costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId("Slab Options").click();
        await page.locator('input[name="slabOptions.slabSteel"]').click();
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.slabSteel"]').fill("56")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1803");

        await page.locator('input[name="costs.slabSteel"]').fill("0.5");
        //Validating minimum cost update
        await page.locator('input[name="minimums.slabSteel"]').fill("30")
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1777");
    });

    test('Modifying footings concrete costs', async ({page}) => {
        //Note footings steel is added on anyway whether selected or not
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId('Footings Options').click();
        await page.locator('input[name="footingsOptions.footingsRequired"]').click();
        await page.locator('input[name="footingsOptions.footingsWidth"]').fill("1000");
        await page.locator('input[name="footingsOptions.footingsDepth"]').fill("1000");
        await page.getByTestId("next-button").click();

        //Validating unit cost update
        await page.locator('input[name="costs.footingsConcrete"]').fill("200");
        await page.locator('input[name="minimums.footingsConcrete"]').fill("30");
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("2546");

        await page.locator('input[name="costs.footingsConcrete"]').fill("1");
        //Validating minimum cost update
        await page.locator('input[name="minimums.footingsConcrete"]').fill("30");
        await page.getByTestId("submit").click();
        await expect(page.getByTestId("backend-total")).toHaveValue("1776");
    });
});