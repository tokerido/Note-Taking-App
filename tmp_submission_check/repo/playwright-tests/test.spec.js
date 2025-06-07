import { test, expect } from '@playwright/test';

test('check note and pagination button', async ({ page }) => {
  await page.goto('http://localhost:3000');
  const notes = page.locator('.note');
  await expect(notes).toHaveCount(10); // for example
  await expect(page.locator('button[name="first"]')).toBeVisible();
});
