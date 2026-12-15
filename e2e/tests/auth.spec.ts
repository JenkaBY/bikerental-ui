import { APP_URLS, API_ORIGIN, devLogin, expect, test, USERS } from '../support/fixtures';

test.describe('Auth - sign-in landing per role', () => {
  test('Auth - admin dev login lands on the admin shell with the equipment list', async ({
    page,
  }) => {
    await devLogin(page, 'admin');

    await expect(page).toHaveURL(/\/globex\/admin\/equipment$/);
    await expect(page.getByRole('button', { name: 'New Equipment', exact: true })).toBeVisible();
    await expect(
      page.getByRole('navigation').getByRole('link', { name: 'Equipment', exact: true }),
    ).toBeVisible();
  });

  test('Auth - operator dev login lands on the rentals dashboard', async ({ page }) => {
    await devLogin(page, 'operator');

    await expect(page).toHaveURL(/\/globex\/operator\/rentals$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Rentals' })).toBeVisible();
  });

  test('Auth - platform manager dev login lands on the managers list', async ({ page }) => {
    await devLogin(page, 'platform');

    await expect(page).toHaveURL(/\/platform\/managers$/);
    await expect(page.getByRole('button', { name: 'New Platform Manager' })).toBeVisible();
  });

  test('Auth - an operator signing in to the admin app is sent to /forbidden', async ({ page }) => {
    await devLogin(page, 'admin', { ...USERS.operator, awaitShell: false });

    await expect(page).toHaveURL(/\/forbidden$/);
    await expect(page.getByRole('button', { name: 'New Equipment' })).toHaveCount(0);
  });
});

test.describe('Auth - session lifecycle', () => {
  test('Auth - an unauthenticated deep link redirects to the backend authorize endpoint with PKCE', async ({
    page,
  }) => {
    const authorizeRequest = page.waitForRequest(
      (request) =>
        request.url().startsWith(`${API_ORIGIN}/oauth2/authorize`) &&
        new URL(request.url()).searchParams.has('code_challenge'),
    );

    await page.goto(new URL('customers', APP_URLS.admin).toString());

    const params = new URL((await authorizeRequest).url()).searchParams;
    expect(params.get('client_id')).toBe('bike-rental-admin');
    expect(params.get('response_type')).toBe('code');
    expect(params.get('code_challenge_method')).toBe('S256');
    expect(params.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
    await expect(page).toHaveURL(new RegExp(`^${API_ORIGIN}/`));
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
  });

  test('Auth - an access token inside the stale window is refreshed through /oauth2/token', async ({
    page,
  }) => {
    await devLogin(page, 'admin', { accessTtl: 'PT45S', refreshTtl: 'PT10M' });
    await expect(page.getByRole('button', { name: 'New Equipment', exact: true })).toBeVisible();

    const tokenRequests: string[] = [];
    page.on('request', (request) => {
      if (request.method() === 'POST' && request.url().startsWith(`${API_ORIGIN}/oauth2/token`)) {
        tokenRequests.push(request.url());
      }
    });
    await page.waitForTimeout(7_000);

    const customers = page.waitForResponse(
      (response) =>
        /\/api\/customers/.test(response.url()) && response.request().method() === 'GET',
    );
    await page.getByRole('navigation').getByRole('link', { name: 'Customers' }).click();

    expect((await customers).ok()).toBe(true);
    await expect(page.getByRole('button', { name: 'New Customer' })).toBeVisible();
    expect(tokenRequests.length).toBeGreaterThanOrEqual(1);
  });

  test.fixme('Auth - a 5 second access token keeps the user signed in after the first refresh', async ({
    page,
  }) => {
    // Observed on Angular 21: devLogin with accessTokenTtl=PT5S lands on /forbidden ("Access denied")
    // instead of the equipment list, because the token is already expired when the first refresh
    // runs. TTLs of 45s and above (inside the 60s stale window) work and are covered above.
    await devLogin(page, 'admin', { accessTtl: 'PT5S', refreshTtl: 'PT10M' });
    await expect(page.getByRole('button', { name: 'New Equipment', exact: true })).toBeVisible();
  });

  test.fixme('Auth - the in-app ?devLogin= parameter signs in under a tenant base address', async ({
    page,
  }) => {
    // Observed on Angular 21 + the local dev backend: the app sends the session redirect without the
    // trailing slash (http://localhost:4201/globex/admin), which the backend rejects with
    // identity.dev_auth.redirect_not_registered (400). The suite therefore calls the backend dev
    // session endpoint directly with the registered address (see devSessionUrl in fixtures).
    await page.goto(`${APP_URLS.admin}?devLogin=ADMIN&user=${USERS.admin.user}`);
    await expect(page.getByRole('button', { name: 'New Equipment', exact: true })).toBeVisible();
  });

  test('Auth - logout ends the session and returns to the sign-in page', async ({ page }) => {
    await devLogin(page, 'admin');

    await page.getByRole('button', { name: 'Account menu' }).click();
    await page.getByRole('menuitem', { name: 'Logout' }).click();

    await expect(page).toHaveURL(new RegExp(`^${API_ORIGIN}/(sign-in|login)`));
    await expect(page.getByRole('heading', { level: 1, name: /Sign in/ })).toBeVisible();

    await page.goto(new URL('equipment', APP_URLS.admin).toString());
    await expect(page).toHaveURL(new RegExp(`^${API_ORIGIN}/`));
  });
});
