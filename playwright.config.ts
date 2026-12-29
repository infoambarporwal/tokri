import { defineConfig, devices } from '@playwright/test';

const port = process.env.PORT ?? '4173';
// Set BASE_URL to run the same tests against the deployed site.
// It may include a folder, as on GitHub Pages. The closing slash keeps that folder in every test address.
const baseURL = (process.env.BASE_URL || `http://localhost:${port}`).replace(/\/*$/, '/');
const live = Boolean(process.env.LIVE); // set by server.mjs when a run starts from the website
const everyday = [/visual\//, /demo\//, /auth\.setup/];

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  timeout: 30_000,
  expect: { timeout: 7_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01 } },
  snapshotPathTemplate: '{testDir}/visual/screenshots/{platform}/{arg}{ext}',
  reporter: [
    live ? ['./reporters/live-reporter.ts'] : ['list'],
    ['html', { open: 'never' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    ['json', { outputFile: 'test-results/results.json' }],
  ],
  use: {
    baseURL,
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    trace: process.env.TRACE === 'on' ? 'on' : 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    launchOptions: { slowMo: Number(process.env.SLOWMO ?? 0) },
  },
  projects: [
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: everyday, dependencies: ['setup'] },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /sanity\// },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: everyday, dependencies: ['setup'] },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: everyday, dependencies: ['setup'] },
    { name: 'visual', use: { ...devices['Desktop Chrome'] }, testMatch: /visual\// },
    { name: 'failure-demo', use: { ...devices['Desktop Chrome'] }, testMatch: /demo\//, retries: 0 },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: 'node server.mjs', url: `http://localhost:${port}`, env: { PORT: port }, reuseExistingServer: true },
});
