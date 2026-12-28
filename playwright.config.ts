import { defineConfig, devices } from '@playwright/test';

const localTLS = !process.env.PLAYWRIGHT_BASE_URL && process.env.PLAYWRIGHT_LOCAL_TLS === '1';
const localURL = localTLS ? 'https://127.0.0.1:3198' : 'http://localhost:3000';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [['html', { outputFolder: 'playwright-report' }], ['list']],

  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL ?? localURL,
    ignoreHTTPSErrors: localTLS,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 13'] },
    },
  ],

  // Spin up Next.js dev server before tests
  webServer: process.env.PLAYWRIGHT_BASE_URL
    ? undefined
    : {
        command: localTLS
          ? 'node tests/serve-https.mjs'
          : process.env.CI
            ? 'npm run start'
            : 'npm run dev',
        url: localURL,
        ignoreHTTPSErrors: localTLS,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
