import { defineConfig, devices } from '@playwright/test';

const APP = 'http://localhost:4221';
const STORYBOOK = 'http://localhost:4222';

// A Chromium that is already on this computer, instead of the one Playwright downloads.
const launchOptions = { executablePath: process.env.BROWSER_PATH };

/** Runs against real builds, never the development server. */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: APP,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: 'stories.test.ts',
      use: {
        ...devices['Desktop Chrome'],
        launchOptions,
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'phone',
      testIgnore: 'stories.test.ts',
      use: {
        ...devices['Pixel 7'],
        launchOptions,
        viewport: { width: 390, height: 844 },
      },
    },
    {
      name: 'safari',
      testIgnore: 'stories.test.ts',
      use: {
        ...devices['Desktop Safari'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'iphone',
      testIgnore: 'stories.test.ts',
      use: devices['iPhone 15'],
    },
    {
      name: 'firefox',
      testIgnore: 'stories.test.ts',
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: { executablePath: process.env.FIREFOX_PATH },
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'stories',
      testMatch: 'stories.test.ts',
      use: { ...devices['Desktop Chrome'], launchOptions, baseURL: STORYBOOK },
    },
  ],
  webServer: [
    {
      command: 'yarn vite build && yarn preview --strictPort',
      url: APP,
      timeout: 400_000,
      reuseExistingServer: false,
    },
    {
      command: 'yarn build:storybook && node e2e/serveStorybook.mjs 4222',
      url: STORYBOOK,
      timeout: 400_000,
      reuseExistingServer: false,
    },
  ],
});
