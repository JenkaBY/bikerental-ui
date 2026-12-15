import { expect, test as base, type Page, type Response } from '@playwright/test';

export const API_ORIGIN = 'http://localhost:8080';

export const APP_URLS = {
  gateway: 'http://localhost:4200/',
  admin: 'http://localhost:4201/globex/admin/',
  operator: 'http://localhost:4202/globex/operator/',
  platform: 'http://localhost:4203/platform/',
} as const;

export const CLIENT_IDS = {
  admin: 'bike-rental-admin',
  operator: 'bike-rental-operator',
  platform: 'bike-rental-platform',
} as const;

export type AppName = keyof typeof APP_URLS;
export type AuthApp = keyof typeof CLIENT_IDS;

export const USERS = {
  admin: { role: 'ADMIN', user: 'dev.admin.globex' },
  operator: { role: 'OPERATOR', user: 'dev.operator.globex.1' },
  platform: { role: 'PLATFORM_MANAGER', user: 'dev.platform' },
} as const;

/**
 * Console messages that are known, benign noise. Every entry needs a reason.
 */
const CONSOLE_ALLOWLIST: readonly { pattern: RegExp; reason: string }[] = [
  {
    pattern: /^Failed to load resource: the server responded with a status of \d{3}/,
    reason:
      'Chromium echoes every non-2xx fetch as a console error; HTTP failures are asserted separately via response tracking, where 401/403/5xx are judged on their own.',
  },
  {
    pattern: /Angular is running in development mode/,
    reason:
      'Informational banner from the dev server build (logged at info/warn level by some versions).',
  },
];

export interface ExpectedResponse {
  status: number;
  urlPattern: RegExp;
}

interface Diagnostics {
  consoleErrors: string[];
  pageErrors: string[];
  badResponses: string[];
  apiRequests: { method: string; url: string; status: number }[];
  expectResponse: (expected: ExpectedResponse) => void;
}

function isApi(url: string): boolean {
  return url.startsWith(`${API_ORIGIN}/api/`) || url.startsWith(`${API_ORIGIN}/oauth2/`);
}

/**
 * Fails a test on any console error, uncaught page error, API response >= 500, or
 * 401/403 from the backend API that the test did not declare via `expectResponse`.
 */
export const test = base.extend<{ diagnostics: Diagnostics }>({
  diagnostics: [
    async ({ page }, use) => {
      const expected: ExpectedResponse[] = [];
      const diagnostics: Diagnostics = {
        consoleErrors: [],
        pageErrors: [],
        badResponses: [],
        apiRequests: [],
        expectResponse: (e) => expected.push(e),
      };

      page.on('console', (message) => {
        if (message.type() !== 'error') {
          return;
        }
        const text = message.text();
        if (CONSOLE_ALLOWLIST.some(({ pattern }) => pattern.test(text))) {
          return;
        }
        diagnostics.consoleErrors.push(text);
      });
      page.on('pageerror', (error) => diagnostics.pageErrors.push(error.message));
      page.on('response', (response: Response) => {
        const url = response.url();
        if (!isApi(url)) {
          return;
        }
        const status = response.status();
        diagnostics.apiRequests.push({ method: response.request().method(), url, status });
        const declared = expected.some((e) => e.status === status && e.urlPattern.test(url));
        const unexpected = status >= 500 || status === 401 || status === 403;
        if (unexpected && !declared) {
          diagnostics.badResponses.push(`${status} ${response.request().method()} ${url}`);
        }
      });

      await use(diagnostics);

      expect(diagnostics.pageErrors, 'uncaught page errors').toEqual([]);
      expect(diagnostics.consoleErrors, 'console errors').toEqual([]);
      expect(diagnostics.badResponses, 'unexpected 5xx / 401 / 403 API responses').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export interface DevLoginOptions {
  user: string;
  role: string;
  accessTtl?: string;
  refreshTtl?: string;
}

/**
 * Backend dev-only endpoint that establishes a session and redirects back to the app. It is
 * called directly (not through the app's `?devLogin=` parameter) because the app sends the
 * redirect without the trailing slash that the backend's registered redirect URIs require.
 */
export function devSessionUrl(app: AuthApp, options: DevLoginOptions): string {
  const query = new URLSearchParams({
    clientId: CLIENT_IDS[app],
    roles: options.role,
    username: options.user,
    redirect: APP_URLS[app],
  });
  if (options.accessTtl) {
    query.set('accessTokenTtl', options.accessTtl);
  }
  if (options.refreshTtl) {
    query.set('refreshTokenTtl', options.refreshTtl);
  }
  return `${API_ORIGIN}/api/dev/auth/session?${query.toString()}`;
}

/**
 * Signs in through the dev-only session endpoint and waits until the app is back on its own
 * origin without an OIDC `code` in the URL (the silent authorize round-trip has completed) and,
 * by default, until the app shell (account menu) is rendered.
 */
export async function devLogin(
  page: Page,
  app: AuthApp,
  options: Partial<DevLoginOptions> & { awaitShell?: boolean } = {},
): Promise<void> {
  const { awaitShell = true, ...login } = options;
  await page.goto(devSessionUrl(app, { ...USERS[app], ...login }));
  const origin = new URL(APP_URLS[app]).origin;
  await page.waitForURL(
    (url) =>
      url.origin === origin && !url.searchParams.has('code') && !url.searchParams.has('state'),
    { timeout: 30_000 },
  );
  if (awaitShell) {
    await page.getByRole('button', { name: 'Account menu' }).waitFor({ timeout: 30_000 });
  }
}

export async function openAs(page: Page, app: AuthApp, path: string): Promise<void> {
  await devLogin(page, app);
  if (path !== '') {
    await page.goto(new URL(path, APP_URLS[app]).toString());
  }
}

export function uniqueName(prefix: string): string {
  return `${prefix} ${Date.now().toString(36)}`;
}
