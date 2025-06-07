import { test, expect, defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './playwright-tests',
  timeout: 10000,
  use: {
    headless: true,
  },
});
