import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/Costs-PDF/Costs-PDFCreator.int.spec.ts

test.describe('Validating Cost and PDF creation interactions', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Option to download report not present without submission
     * Verifies that:
     * - Before submitting, the option to download a cost report is not visible
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate to form → Select Square → Input 1000 mm × 1000 mm → Choose Trowelled → Check that download report button is absent
     */
    test('Option to download report not present without submission', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Check that the button is not there
        await expect(page.getByTestId("report")).toHaveCount(0);
    });

    /**
     * Test: Download report button appears upon clicking submit
     * Verifies that:
     * - After submitting the project, the option to download a cost report becomes visible
     * - Using a 1000 mm × 1000 mm Square slab with Trowelled finish
     *
     * Test flow: Navigate to form → Select Square → Input 1000 mm × 1000 mm → Choose Trowelled → Submit → Verify download report button is visible
     */
    test('Download report button appears upon clicking submit', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1000");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options*').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();
        await page.getByTestId("submit").click();

        //Check that the button is there
        await expect(page.getByTestId("report")).toBeVisible();
    })
});