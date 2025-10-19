import { test, expect } from '@playwright/test';
// Currently broken ignore
// npx playwright test tests/e2e/data-tests/ProjectType-ProjectCosts.int.spec.ts

test.describe('Project types checking against modifications to project costs', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    

    test('Checking that it works', async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Cosmetic Options').click();
        await page.locator('select[name="cosmeticOptions.surfaceFinish"]').selectOption("Trowelled");
        await page.getByTestId("next-button").click();

        //Click submit
        await page.getByTestId("submit").click();

        // const respPromise = page.waitForResponse(r => 
        //     r.url().includes('/api/validate') && r.ok()
        // );

        // const resp = await respPromise;
        // const data = await resp.json();

        // expect(data.valid).toBe(true);
        // expect(data.thing).toBe(4);

        await expect(page.getByTestId("backend-total")).toHaveValue("1962");

    });
})
