import { test, expect, Page } from "@playwright/test"

// To test
// npm test run test:inte
// npx playwright test tests/e2e/Calculatorform_ProjectGeometry.int.spec.ts

test.describe('Integration testing calculator form - project geometry', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    // Helper to get a dimension input container
    const getDimensionContainer = (page: Page) =>
        page.locator('[data-testid="shape-0-dimensions"] div').all()

    test("Check that Square renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square")
    
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Rectangle renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Rectangle")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Circle renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Circle")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Parallelogram renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Parallelogram")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 3);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Trapezium renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Trapezium")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 5);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Hexagon renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Hexagon")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    test("Check that Octagon renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Octagon")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });
})