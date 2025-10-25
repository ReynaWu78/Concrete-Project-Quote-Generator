import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/Costs-CostCalculator-int/Costs-CostCalculator.int.spec.ts

test.describe('Modifying various minimum and unit costs to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base case with no slab modifications
     * Verifies that:
     * - A 1000 mm × 1000 mm (1 m × 1 m) Square slab with Trowelled finish produces the expected default total ($1692)
     *
     * Test flow: Navigate to form - Select Square - Input 1000 mm × 1000 mm - Choose Trowelled - Submit - Verify total
     */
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

    /**
     * Test: Modifying formwork costs
     * Verifies that:
     * - Updating unit cost and minimum cost for formwork affects the total as expected
     * - Based on a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Update formwork unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying slab concrete costs
     * Verifies that:
     * - Changing unit cost and minimum cost for slab concrete affects the total as expected
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Update slab concrete unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying slab concrete pump costs
     * Verifies that:
     * - Changing unit cost and minimum cost for slab concrete pumping affects the total correctly
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Update pump cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying footings concrete pump costs
     * Verifies that:
     * - Updating unit cost and minimum cost for footings concrete pump reflects in total correctly
     * - Based on a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Update footings pump cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying Trowelled finish costs
     * Verifies that:
     * - Updating unit cost and minimum cost for Trowelled finish affects total as expected
     * - Using a 1000 mm × 1000 mm Square slab
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying Brushed finish costs
     * Verifies that:
     * - Changing unit cost and minimum cost for Brushed finish updates total correctly
     * - Using a 1000 mm × 1000 mm Square slab
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Brushed finish - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying Stamped finish costs
     * Verifies that:
     * - Updating unit and minimum costs for Stamped finish affects total correctly
     * - Using a 1000 mm × 1000 mm Square slab
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Stamped finish - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying Exposed aggregate finish costs
     * Verifies that:
     * - Changing unit and minimum costs for Exposed Aggregate finish affects total as expected
     * - Using a 1000 mm × 1000 mm Square slab
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Exposed Aggregate finish - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying coloured concrete costs
     * Verifies that:
     * - Updating unit and minimum costs for coloured concrete affects total correctly
     * - Based on a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable coloured concrete - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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

    /**
     * Test: Modifying poly liner 10 mm costs
     * Verifies that:
     * - Changing unit and minimum costs for 10 mm poly liner reflects correctly in total
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable poly liner - Select 10 mm - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
    test('Modifying poly liner 10 mm costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId('Poly Liner Options (Optional)').click();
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

    /**
     * Test: Modifying poly liner 15 mm costs
     * Verifies that:
     * - Updating unit and minimum costs for 15 mm poly liner affects total as expected
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable poly liner - Select 15 mm - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
    test('Modifying poly liner 15 mm costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId('Poly Liner Options (Optional)').click();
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

    /**
     * Test: Modifying slab steel costs
     * Verifies that:
     * - Changing unit and minimum costs for slab steel updates total correctly
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable slab steel - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
    test('Modifying slab steel costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId("Slab Options (Optional)").click();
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

    /**
     * Test: Modifying bar chairs costs
     * Verifies that:
     * - Updating unit and minimum costs for bar chairs reflects in total correctly
     * - Based on a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable slab steel/bar chairs - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
    test('Modifying bar chairs costs', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");

        //Setup
        await page.getByTestId("Slab Options (Optional)").click();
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

    /**
     * Test: Modifying footings concrete costs
     * Verifies that:
     * - Changing unit and minimum costs for footings concrete affects total correctly
     * - Footings steel is always included whether selected or not
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate - Select Square - Input 1000 mm - Trowelled finish - Enable footings - Input footings width/depth 1000 mm - Update unit cost - Submit - Verify total - Update minimum cost - Submit - Verify total
     */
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
        await page.getByTestId('Footings Options (Optional)').click();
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
        /**
     * Performance (Weak)
     * Verifies backend can handle small decimal precision values correctly
     * Test flow:
     *  - Use Circle radius 0.1mm
     *  - Select Trowelled finish
     *  - Submit and verify finite numeric backend total
     */
    test('Performance (Weak) — Tiny decimals', async ({ page }) => {
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption('Circle');
      const dims = page.locator('[data-testid="shape-0-dimensions"] div');
      await dims.nth(0).locator('input').fill('0.1');
      await page.getByTestId('next-button').click();

      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption('Trowelled');
      await page.getByTestId('next-button').click();

      await page.getByTestId('submit').click();

      await expect(page.getByTestId("backend-total")).toHaveValue("1692");
    });

    /**
     * Performance (Normal)
     * Verifies backend stability for large decimal dimensions
     * Test flow:
     *  - Use Rectangle 10000 mm × 10000 mm
     *  - Select Trowelled finish
     *  - Submit and ensure finite backend total
     */
    test('Performance (Normal) — Large decimals', async ({ page }) => {
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption('Rectangle');
      const dims = page.locator('[data-testid="shape-0-dimensions"] div');
      await dims.nth(0).locator('input').fill('10000');
      await dims.nth(1).locator('input').fill('10000');
      await page.getByTestId('next-button').click();

      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption('Trowelled');
      await page.getByTestId('next-button').click();

      await page.getByTestId('submit').click();

      await expect(page.getByTestId("backend-total")).toHaveValue("6004860");
    });

    /**
     * Performance (Strong)
     * Ensures backend handles extremely massive numbers gracefully
     * Test flow:
     *  - Use Circle radius 10000000 mm
     *  - Select Trowelled finish
     *  - Submit and ensure finite backend total
     */
    test('Performance (Strong) — Massive inputs', async ({ page }) => {
      await page.getByTestId('Project Geometry*').click();
      await page.locator('select[name="shapes.0.shape"]').selectOption('Circle');
      const dims = page.locator('[data-testid="shape-0-dimensions"] div');
      await dims.nth(0).locator('input').fill('10000000');
      await page.getByTestId('next-button').click();

      await page.getByTestId('Cosmetic Options*').click();
      await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption('Trowelled');
      await page.getByTestId('next-button').click();
      await page.getByTestId('submit').click();
      await expect(page.getByTestId("backend-total")).toHaveValue("10367445752.40553");
    });

});