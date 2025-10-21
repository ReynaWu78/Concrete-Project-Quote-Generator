import { chromium, FullConfig } from '@playwright/test';
import * as dotenv from 'dotenv'
dotenv.config({path: '.env.test'});

export default async function globalSetup(config: FullConfig) {
  const baseURL = (config.projects?.[0]?.use as any)?.baseURL ?? 'http://localhost:3000';
  const browser = await chromium.launch();
  const context = await browser.newContext({ baseURL })
  const page = await context.newPage();

  // Go to Payload admin login
  await page.goto(`${baseURL}/admin/login`);

  await page.getByLabel(/email/i).fill(process.env.PAYLOAD_ADMIN_EMAIL!);
  await page.getByLabel(/password/i).fill(process.env.PAYLOAD_ADMIN_PASSWORD!);
  await page.getByRole('button', {name: 'Login'}).click();

  await page.waitForURL('**/admin**', {waitUntil: 'networkidle'});

  await page.getByText("Default Values");

  const cookies = await context.cookies();
  if (!cookies.length) {
    throw new Error('No cookies after login - check selectors, baseURL, or auth flow')
  }

  // Save session for all tests
  await page.context().storageState({ path: 'storageState.json' });
  await browser.close();
}