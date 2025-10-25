import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/project-type-int/ProjectType_SlabOptions.int.spec.ts

/**
 * Integration test suite for project type selection and slab options defaults.
 * Tests that selecting different project types automatically sets appropriate
 * default values for slab options including pump requirement, thickness,
 * steel reinforcement, and concrete specification.
 */
test.describe('Integration testing project type selection - slab options', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Path project type slab defaults
     * Verifies "Path" sets: pump checked, thickness 75mm, steel unchecked, spec N25.
     */
    test("Check that Path has the elements appearing with the correct value", async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("75");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).not.toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N25");
    });

    /**
     * Test: Patio project type slab defaults
     * Verifies "Patio" sets: pump checked, thickness 150mm, steel checked, spec N25.
     */
    test("Check that Patio has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Patio");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("150");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N25");
    });

    /**
     * Test: Driveway (passenger vehicles) slab defaults
     * Verifies "Driveway - passenger vehicles" sets: pump checked, thickness 150mm, steel checked, spec N25.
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
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("150");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N25");
    });

    /**
     * Test: Driveway (commercial vehicles) slab defaults
     * Verifies "Driveway - commercial vehicles" sets: pump checked, thickness 200mm, steel checked, spec N32.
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
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("200");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N32");
    });

    /**
     * Test: Garage slab (passenger vehicles) slab defaults
     * Verifies "Garage slab - passenger vehicles" sets: pump checked, thickness 150mm, steel checked, spec N32.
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
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("150");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N32");
    });

    /**
     * Test: Garage slab (commercial vehicles) slab defaults
     * Verifies "Garage slab - commercial vehicles" sets: pump checked, thickness 200mm, steel checked, spec N32.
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
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("200");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N32");
    });

    /**
     * Test: Other project type slab defaults
     * Verifies "Other" sets: pump checked, thickness 100mm, steel unchecked, spec N25.
     */
    test("Check that Other has the elements appearing with the correct value", async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Other");
        
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Slab Options (Optional)').click();

        //Check if slab pump is clicked
        await expect(page.locator('input[name="pump required"]')).toBeChecked();

        //Validate slab thickness default input
        await expect(page.locator('input[name="slabOptions.slabThickness"]')).toHaveValue("100");

        //Validate slab steel default input
        await expect(page.locator('input[name="slabOptions.slabSteel"]')).not.toBeChecked();

        // Validate slab concrete spec default input
        await expect(page.locator('select[name="slabOptions.concreteSpec"]')).toHaveValue("N25");
    });
})