import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/ProjectGeometry-ProjectCosts.int.spec.ts

test.describe('Modifying Project geometry checking to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base cost for Square shape
     * Verifies that:
     * - A 1000 mm Square with Trowelled finish produces the expected base total ($1692)
     *
     * Test flow: Navigate to form - Select Square - Input 1000 mm - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Square', async ({ page }) => {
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
     * Test: Base cost for Rectangle shape
     * Verifies that:
     * - A 1000×1000 Rectangle with Trowelled finish results in the same expected total ($1692)
     *
     * Test flow: Navigate to form - Select Rectangle - Input both dimensions - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Rectangle', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Rectangle");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(1).locator("input").fill("1000");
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
     * Test: Base cost for Parallelogram shape
     * Verifies that:
     * - A 1000×1000×1000 Parallelogram with Trowelled finish produces expected total ($1692)
     *
     * Test flow: Navigate to form - Select Parallelogram - Input required three dimensions - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Parallelogram', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Parallelogram");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(1).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(2).locator("input").fill("1000");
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
     * Test: Base cost for Trapezium shape
     * Verifies that:
     * - A 1000×1000×1000×1000×1000 Trapezium yields expected total ($1692)
     *
     * Test flow: Navigate to form - Select Trapezium - Input five dimensions - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Trapezium', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Trapezium");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(1).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(2).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(3).locator("input").fill("1000");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(4).locator("input").fill("1000");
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
     * Test: Base cost for Hexagon shape
     * Verifies that:
     * - A 1000 mm Hexagon correctly computes fractional area and total cost ($1712.9422863405994)
     *
     * Test flow: Navigate to form - Select Hexagon - Input side/radius - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Hexagon', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Hexagon");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1712.9422863405994");
    });

    /**
     * Test: Base cost for Octagon shape
     * Verifies that:
     * - An Octagon with side 1000 yields expected higher total due to surface area ($1779.8528137423857)
     *
     * Test flow: Navigate to form - Select Octagon - Input 1000 - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Octagon', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Octagon");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1779.8528137423857");
    });

    /**
     * Test: Base cost for Circle shape
     * Verifies that:
     * - A circle with diameter/radius input 1000 yields expected total ($1729.2477796076937)
     *
     * Test flow: Navigate to form - Select Circle - Input 1000 - Choose Trowelled - Submit - Verify total 
     */
    test('Checking base cost for Circle', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Circle");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1729.2477796076937");
    });
})