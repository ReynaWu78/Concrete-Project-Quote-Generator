import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/-ProjectCosts-int/ProjectType-ProjectCosts.int.spec.ts

test.describe('Modifying Project types to verify project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Base cost for Path project type
     * Verifies that:
     * - Selecting a 1 mm × 1 mm Square Path with Trowelled finish results in the expected base total ($1692)
     *
     * Test flow: Navigate to form - Select Path - Square - Input 1 mm - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Path', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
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
     * Test: Base cost for Patio project type
     * Verifies that:
     * - Selecting Patio with 1 mm × 1 mm Square and Trowelled finish calculates correct total ($1800)
     *
     * Test flow: Navigate to form - Select Patio - Square - Input 1 mm - Choose Trowelled - Submit - Verify total
     */
    test('Checking base cost for Patio', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Patio");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1800");
    });

    /**
     * Test: Base cost for Driveway - passenger vehicles
     * Verifies that:
     * - Selecting this type with 1 mm × 1 mm Square Trowelled finish computes total ($1851)
     *
     * Test flow: Navigate to form - Select Driveway (passenger) - Square - Input 1 mm - Trowelled - Submit - Verify total
     */
    test('Checking base cost for Driveway - passenger vehicles', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - passenger vehicles");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1851");
    });

    /**
     * Test: Base cost for Driveway - commercial vehicles
     * Verifies that:
     * - Selecting this type with 1 mm × 1 mm Square Trowelled finish computes total ($1851)
     *
     * Test flow: Navigate to form - Select Driveway (commercial) - Square - Input 1 mm - Trowelled - Submit - Verify total
     */
    test('Checking base cost for Driveway - commercial vehicles', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - commercial vehicles");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("1851");
    });

    /**
     * Test: Base cost for Other project type
     * Verifies that:
     * - Selecting Other with 1 mm × 1 mm Square Trowelled finish computes default total ($1692)
     *
     * Test flow: Navigate to form - Select Other → Square - Input 1 mm - Trowelled - Submit - Verify total
     */
    test('Checking base cost for Other', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Other");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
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
     * Test: Base cost for Garage slab - passenger vehicles
     * Verifies that:
     * - Selecting this type with 1 mm × 1 mm Square Trowelled finish computes higher total ($2019)
     *
     * Test flow: Navigate to form - Select Garage slab (passenger) - Square - Input 1 mm - Trowelled - Submit - Verify total
     */
    test('Checking base cost for Garage slab - passenger vehicles', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - passenger vehicles");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("2019");
    });

    /**
     * Test: Base cost for Garage slab - commercial vehicles
     * Verifies that:
     * - Selecting this type with 1 mm × 1 mm Square Trowelled finish computes higher total ($2019)
     *
     * Test flow: Navigate to form - Select Garage slab (commercial) - Square - Input 1 mm - Trowelled - Submit - Verify total
     */
    test('Checking base cost for Garage slab - commercial vehicles', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - commercial vehicles");
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        //Check default
        await expect(page.getByTestId("backend-total")).toHaveValue("2019");
    });
})
