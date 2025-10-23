import { test, expect } from '@playwright/test';
// npx playwright test tests/e2e/Costs-PDF/Costs-PDFCreator.int.spec.ts

test.describe('Validating Cost and PDF creation interactions', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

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