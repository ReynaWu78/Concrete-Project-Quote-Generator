import { chromium, FullConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

export default async function globalSetup(config: FullConfig) {
  const { baseURL } = config.projects[0].use;
  const browser = await chromium.launch();
  const page = await browser.newPage();

  // Go to Payload admin login
  await page.goto(`${baseURL}/admin/login`);

  await page.getByLabel(/email/i).fill(process.env.PAYLOAD_ADMIN_EMAIL!);
  await page.getByLabel(/password/i).fill(process.env.PAYLOAD_ADMIN_PASSWORD!);
  await page.getByRole('button', {name: 'Login'}).click();

  // Confirm we’re in (adjust selector to something visible post-login)
 //await page.getByText(/Default Values/i).waitFor();

  // Save session for all tests
  await page.context().storageState({ path: 'storageState.json' });
  await browser.close();
}