import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/project-type-int/ProjectType_PolyLiner.int.spec.ts

/**
 * Integration test suite for project type selection and poly liner options defaults.
 * Tests that selecting different project types automatically sets appropriate
 * default values for poly liner options. Some project types disable poly liner,
 * while others enable it with specific specifications (10mm or 15mm).
 */
test.describe('Integration testing project type selection - poly liner options', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Path project type disables poly liner
     * Verifies "Path" unchecks poly liner and hides the spec dropdown.
     */
    test("Check that Path removes poly liner spec", async ({ page }) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.getByTestId('polyliner-check')).not.toBeChecked();

        //Check if text is not there
        await expect(page.getByText("Poly Liner Spec")).toHaveCount(0);
    });

    /**
     * Test: Patio project type disables poly liner
     * Verifies "Patio" unchecks poly liner and hides the spec dropdown.
     */
    test("Check that patio removes poly liner spec", async ({ page }) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Patio");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.getByTestId('polyliner-check')).not.toBeChecked();

        //Check if text is not there
        await expect(page.getByText("Poly Liner Spec")).toHaveCount(0);
    });

    /**
     * Test: Driveway (passenger vehicles) enables poly liner with 10mm spec
     * Verifies "Driveway - passenger vehicles" checks poly liner and sets spec to 10mm.
     */
    test("Check that Driveway - passenger vehicles has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - passenger vehicles");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is clicked
        await expect(page.getByTestId('polyliner-check')).toBeChecked();

        //Validate default input
        await expect(page.locator('select[name="polyLinerOptions.polyLinerSpec"]')).toHaveValue("10");
    });

    /**
     * Test: Garage slab (passenger vehicles) enables poly liner with 15mm spec
     * Verifies "Garage slab - passenger vehicles" checks poly liner and sets spec to 15mm.
     */
    test("Check that Garage slab - passenger vehicles has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - passenger vehicles");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is clicked
        await expect(page.getByTestId('polyliner-check')).toBeChecked();

        //Validate default input
        await expect(page.locator('select[name="polyLinerOptions.polyLinerSpec"]')).toHaveValue("15");
    });

    /**
     * Test: Driveway (commercial vehicles) enables poly liner with 10mm spec
     * Verifies "Driveway - commercial vehicles" checks poly liner and sets spec to 10mm.
     */
    test("Check that Driveway - commercial vehicles has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - commercial vehicles");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is clicked
        await expect(page.getByTestId('polyliner-check')).toBeChecked();

        //Validate default input
        await expect(page.locator('select[name="polyLinerOptions.polyLinerSpec"]')).toHaveValue("10");
    });

    /**
     * Test: Garage slab (commercial vehicles) enables poly liner with 15mm spec
     * Verifies "Garage slab - commercial vehicles" checks poly liner and sets spec to 15mm.
     */
    test("Check that Garage slab - commercial vehicles has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - commercial vehicles");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is clicked
        await expect(page.getByTestId('polyliner-check')).toBeChecked();

        //Validate default input
        await expect(page.locator('select[name="polyLinerOptions.polyLinerSpec"]')).toHaveValue("15");
    });

    /**
     * Test: Other project type disables poly liner
     * Verifies "Other" unchecks poly liner and hides the spec dropdown.
     */
    test("Check that Other removes poly liner spec", async ({ page }) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Other");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Poly Liner Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.getByTestId('polyliner-check')).not.toBeChecked();

        //Check if text is not there
        await expect(page.getByText("Poly Liner Spec")).toHaveCount(0);
    });
})