import { test, expect } from "@playwright/test"

// To test
// npm test run test:inte
// npx playwright test tests/e2e/project-type-int/ProjectType_FootingsOptions.int.spec.ts

//This is checking the default values are updated appropriately for each project type
test.describe('Integration testing project type selection - footings options', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("http://localhost:3000");
    });

    test('Check that Path removes footings', async ({page}) => {
        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();
 
        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    test('Check that Patio removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Patio");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    test('Check that Driveway - passenger vehicles removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - passenger vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    test('Check that Driveway - commercial vehicles removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Driveway - commercial vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    test('Check that Other removes footings', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Other");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
        //Check if option is not clicked
        await expect(page.locator('input[name="footingsOptions.footingsRequired"]')).not.toBeChecked();

        //Check if text is not there
        await expect(page.locator('input[name="footingsOptions.pumpRequired"]')).toHaveCount(0);
    });

    test('Check that Garage slab - passenger vehicles has the elements appearing with the correct values', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - passenger vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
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

    test('Check that Garage slab - commercial vehicles has the elements appearing with the correct values', async ({page}) => {
        //Initial work
        await page.getByTestId('Project Type').click();
        await page.locator('select[name="projectType"]').selectOption("Garage slab - commercial vehicles");

        //Unavoidable test setup
        await page.getByTestId('Project Geometry').click();
        await page.locator('select[name="shapes.0.shape"]').selectOption("Square");
        await page.locator('[data-testid="shape-0-dimensions"] div').nth(0).locator("input").fill("1");
        await page.getByTestId("next-button").click();
        await page.getByTestId('Footings Options').click();
        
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