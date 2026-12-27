import { defineConfig, devices } from '@playwright/test';

const APP = 'http://localhost:4221';
const STORYBOOK = 'http://localhost:4222';

// A browser that is already on this computer, instead of the one Playwright downloads.
const executablePath = process.env.BROWSER_PATH;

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
    launchOptions: { executablePath },
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: 'stories.test.ts',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
      },
    },
    {
      name: 'phone',
      testIgnore: 'stories.test.ts',
      use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } },
    },
    {
      name: 'stories',
      testMatch: 'stories.test.ts',
      use: { ...devices['Desktop Chrome'], baseURL: STORYBOOK },
    },
  ],
  webServer: [
    {
      command: 'yarn vite build && yarn preview --strictPort',
      url: APP,
      timeout: 180_000,
      reuseExistingServer: false,
    },
    {
      command:
        'yarn build:storybook && yarn vite preview --outDir storybook-static --port 4222 --strictPort',
      url: STORYBOOK,
      timeout: 180_000,
      reuseExistingServer: false,
    },
  ],
});
