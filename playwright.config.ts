import { defineConfig, devices } from '@playwright/test';

const apps = {
  gateway: { url: 'http://localhost:4200/', script: 'start:gateway' },
  admin: { url: 'http://localhost:4201/admin/', script: 'start:admin' },
  operator: { url: 'http://localhost:4202/operator/', script: 'start:operator' },
  platform: { url: 'http://localhost:4203/platform/', script: 'start:platform' },
} as const;

export default defineConfig({
  testDir: './e2e/tests',
  globalSetup: './e2e/global-setup.ts',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  retries: process.env['CI'] ? 1 : 0,
  workers: process.env['CI'] ? 2 : 3,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'gateway',
      testMatch: '**/gateway.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4200' },
    },
    {
      name: 'admin',
      testMatch: '**/admin-*.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4201' },
    },
    {
      name: 'operator',
      testMatch: '**/operator-*.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4202' },
    },
    {
      name: 'platform',
      testMatch: '**/platform-*.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4203' },
    },
    {
      name: 'auth',
      testMatch: '**/auth.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4201' },
    },
  ],
  webServer: Object.values(apps).map(({ url, script }) => ({
    command: `npm run ${script}`,
    url,
    reuseExistingServer: true,
    timeout: 180_000,
    stdout: 'ignore' as const,
    stderr: 'pipe' as const,
  })),
});
