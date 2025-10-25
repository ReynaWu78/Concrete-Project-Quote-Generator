import { test, expect } from "@playwright/test"

// To test
// npx playwright test tests/e2e/project-type-int/ProjectType_FootingsOptions.int.spec.ts

/**
 * Integration test suite for project type selection and footings options defaults.
 * Tests that selecting different project types automatically sets appropriate
 * default values for footings options. Some project types disable footings entirely,
 * while others (garage slabs) enable footings with specific default values for
 * width, depth, steel reinforcement, and concrete specification.
 */
test.describe('Integration testing project type selection - footings options', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    /**
     * Test: Path project type disables footings
     * Verifies that:
     * - "Path" project type unchecks the "footings required" option
     * - Footings-related fields (pump required) do not appear
     *
     * Test flow: Navigate to form → Select Square → Navigate to Footings Options → Verify footings disabled
     */
    test('Check that Path removes footings', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();
 
        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    /**
     * Test: Patio project type disables footings
     * Verifies that "Patio" project type unchecks footings and hides related fields.
     */
    test('Check that Patio removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Patio");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    /**
     * Test: Driveway (passenger vehicles) project type disables footings
     * Verifies that "Driveway - passenger vehicles" unchecks footings and hides related fields.
     */
    test('Check that Driveway - passenger vehicles removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - passenger vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    /**
     * Test: Driveway (commercial vehicles) project type disables footings
     * Verifies that "Driveway - commercial vehicles" unchecks footings and hides related fields.
     */
    test('Check that Driveway - commercial vehicles removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - commercial vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    /**
     * Test: Other project type disables footings
     * Verifies that "Other" project type unchecks footings and hides related fields.
     */
    test('Check that Other removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Other");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    /**
     * Test: Garage slab (passenger vehicles) enables footings with defaults
     * Verifies that "Garage slab - passenger vehicles" sets:
     * - Footings required: checked
     * - Pump required: checked
     * - Width: 300mm, Depth: 300mm
     * - Steel: checked, Concrete spec: N32
     */
    test('Check that Garage slab - passenger vehicles has the elements appearing with the correct values', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - passenger vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).toBeChecked();

        //Validate footings - pump default input
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toBeChecked();

        //Validate footings width default input
        await expect(page.locator('input[name="footingsOptions.footingsWidth"]')).toHaveValue("300");

        //Validate footings depth default input
        await expect(page.locator('input[name="footingsOptions.footingsDepth"]')).toHaveValue("300");

        //Validate footings steel default input
        await expect(page.locator('input[name="footingsOptions.footingsSteel"]')).toBeChecked();

        //Validate footings concrete spec default input
        await expect(page.locator('select[name="footingsOptions.concreteSpec"]')).toHaveValue("N32");
    });

    /**
     * Test: Garage slab (commercial vehicles) enables footings with defaults
     * Verifies that "Garage slab - commercial vehicles" sets:
     * - Footings required: checked
     * - Pump required: checked
     * - Width: 400mm, Depth: 300mm
     * - Steel: checked, Concrete spec: N32
     */
    test('Check that Garage slab - commercial vehicles has the elements appearing with the correct values', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type*').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - commercial vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry*').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options (Optional)').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).toBeChecked();

        //Validate footings - pump default input
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toBeChecked();

        //Validate footings width default input
        await expect(page.locator('input[name="footingsOptions.footingsWidth"]')).toHaveValue("400");

        //Validate footings depth default input
        await expect(page.locator('input[name="footingsOptions.footingsDepth"]')).toHaveValue("300");

        //Validate footings steel default input
        await expect(page.locator('input[name="footingsOptions.footingsSteel"]')).toBeChecked();

        //Validate footings concrete spec default input
        await expect(page.locator('select[name="footingsOptions.concreteSpec"]')).toHaveValue("N32");
    });
})