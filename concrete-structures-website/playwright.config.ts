import { defineConfig, devices } from '@playwright/test'

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
import 'dotenv/config'

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: 'html',
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // baseURL: 'http://localhost:3000',

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    baseURL: 'http://localhost:3000',
    storageState: 'storageState.json',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    reuseExistingServer: true,
    url: 'http://localhost:3000',
  },

  globalSetup: './tests/global-setup.ts',
})
// playwright.config.ts
// import { defineConfig } from '@playwright/test';

// export default defineConfig({
//   testDir: './tests/e2e',
//   use: { baseURL: 'http://localhost:3000' },

//   webServer: {
//     command: 'npm run start:test',
//     url: 'http://localhost:3000',
//     reuseExistingServer: !process.env.CI,
//   },
// });

// import { defineConfig, devices } from '@playwright/test'
// import * as dotenv from 'dotenv';
// dotenv.config({ path: '.env.test' });
// /**
//  * Read environment variables from file.
//  * https://github.com/motdotla/dotenv
//  */
// import 'dotenv/config';

// /**
//  * See https://playwright.dev/docs/test-configuration.
//  */
// export default defineConfig({
//   testDir: './tests/e2e',
//   /* Fail the build on CI if you accidentally left test.only in the source code. */
//   forbidOnly: !!process.env.CI,
//   /* Retry on CI only */
//   retries: process.env.CI ? 2 : 0,
//   /* Opt out of parallel tests on CI. */
//   workers: process.env.CI ? 1 : undefined,
//   /* Reporter to use. See https://playwright.dev/docs/test-reporters */
//   reporter: 'html',
//   /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
//   use: {
//     /* Base URL to use in actions like `await page.goto('/')`. */
//     // baseURL: 'http://localhost:3000',

//     /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
//     baseURL: 'http://localhost:3000',
//     headless: true,
//     trace: 'on-first-retry',
//   },
//   projects: [
//     {
//       name: 'chromium',
//       use: { ...devices['Desktop Chrome'] },
//     },
//   ],
//   webServer: {
//     command: 'npm run start:test',
//     port: 3000,
//     reuseExistingServer: !process.env.CI,
//     stdout: 'pipe',
//     stderr: 'pipe',
//     url: 'http://localhost:3000',
//   },
//   fullyParallel: false,
// })
