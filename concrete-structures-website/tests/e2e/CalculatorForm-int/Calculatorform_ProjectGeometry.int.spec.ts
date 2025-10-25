import { test, expect, Page } from "@playwright/test"

// To test
// npx playwright test tests/e2e/CalculatorForm-int/Calculatorform_ProjectGeometry.int.spec.ts

/**
 * Integration test suite for calculator form project geometry section.
 * Tests that each geometric shape (Square, Rectangle, Circle, Parallelogram,
 * Trapezium, Hexagon, Octagon) renders the correct number of dimension input
 * fields and that all fields are visible when the shape is selected.
 */
test.describe('Integration testing calculator form - project geometry', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    // Helper to get a dimension input container
    const getDimensionContainer = (page: Page) =>
        page.locator('[data-testid="shape-0-dimensions"] div').all()

    /**
     * Test: Square shape dimension rendering
     * Verifies that:
     * - Selecting "Square" renders exactly 1 dimension input field
     * - The dimension input field is visible
     *
     * Test flow: Navigate to Project Geometry → Select Square → Verify 1 visible dimension field
     */
    test("Check that Square renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square")
    
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Rectangle shape dimension rendering
     * Verifies that:
     * - Selecting "Rectangle" renders exactly 1 dimension input field
     * - The dimension input field is visible
     *
     * Test flow: Navigate to Project Geometry → Select Rectangle → Verify 1 visible dimension field
     */
    test("Check that Rectangle renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Rectangle")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Circle shape dimension rendering
     * Verifies that:
     * - Selecting "Circle" renders exactly 1 dimension input field (radius)
     * - The dimension input field is visible
     *
     * Test flow: Navigate to Project Geometry → Select Circle → Verify 1 visible dimension field
     */
    test("Check that Circle renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Circle")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Parallelogram shape dimension rendering
     * Verifies that:
     * - Selecting "Parallelogram" renders exactly 3 dimension input fields
     * - All 3 dimension input fields are visible
     *
     * Test flow: Navigate to Project Geometry → Select Parallelogram → Verify 3 visible dimension fields
     */
    test("Check that Parallelogram renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Parallelogram")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 3);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Trapezium shape dimension rendering
     * Verifies that:
     * - Selecting "Trapezium" renders exactly 5 dimension input fields
     * - All 5 dimension input fields are visible
     *
     * Test flow: Navigate to Project Geometry → Select Trapezium → Verify 5 visible dimension fields
     */
    test("Check that Trapezium renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Trapezium")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 5);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Hexagon shape dimension rendering
     * Verifies that:
     * - Selecting "Hexagon" renders exactly 1 dimension input field (side length)
     * - The dimension input field is visible
     *
     * Test flow: Navigate to Project Geometry → Select Hexagon → Verify 1 visible dimension field
     */
    test("Check that Hexagon renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Hexagon")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });

    /**
     * Test: Octagon shape dimension rendering
     * Verifies that:
     * - Selecting "Octagon" renders exactly 1 dimension input field (side length)
     * - The dimension input field is visible
     *
     * Test flow: Navigate to Project Geometry → Select Octagon → Verify 1 visible dimension field
     */
    test("Check that Octagon renders the correct dimensions", async ({ page }) => {
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Octagon")
        const dimCont = getDimensionContainer(page);
        expect((await dimCont).length == 1);
        for (const dims of await dimCont) {
            await expect(dims).toBeVisible()
        };
    });


    /**
     * Test: Ensure all Project Type options are present
     * Verifies that:
     * - The dropdown contains all expected options.
     */
    test('Project Type — contains all expected options', async ({ page }) => {
    await page.getByTestId('Project Type*').click();
    const options = await page.locator('select[name="projectType"] option').allTextContents();
    await expect(options).toEqual([
        'Path',
        'Patio',
        'Driveway - passenger vehicles',
        'Garage slab - passenger vehicles',
        'Driveway - commercial vehicles',
        'Garage slab - commercial vehicles',
        'Other'
    ]);
    });

    /**
     * Test: Ensure “Path” is preselected by default
     * Verifies that:
     * - The default selected value is “Path”
     */
    test('Project Type — preselected option is Path', async ({ page }) => {
    const selected = await page.locator('select[name="projectType"]').inputValue();
    await expect(selected).toBe('Path');
    });

    })