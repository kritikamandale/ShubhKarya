import { test, expect, type Page } from '@playwright/test';
async function top(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(() => window.scrollY + (document.querySelector('main')?.scrollTop || 0))
    )
    .toBe(0);
}
test('brand, anchors and route history', async ({ page, isMobile }) => {
  test.setTimeout(120000);
  await page.goto('/');
  await expect(page.locator('.hero-copy h1')).toHaveCSS('color', 'rgb(255, 250, 241)');
  await expect(page.locator('.hero-copy em')).toHaveCSS('color', 'rgb(250, 212, 129)');
  for (const href of [
    '/#occasions',
    '/vendors',
    '/#how',
    '/about',
    '/',
    '/track-event',
    '/login',
  ]) {
    await page.evaluate(() => window.scrollTo(0, 350));
    if (isMobile && href != '/track-event')
      await page.getByRole('button', { name: 'Menu' }).click();
    await page
      .locator('header a[href="' + href + '"]:visible')
      .last()
      .click();
    await page.waitForURL(href);
    if (href.includes('#')) {
      await expect
        .poll(() =>
          page
            .locator(href.slice(1))
            .evaluate((el) =>
              // WebKit rounds fractional scroll offsets to device pixels.
              Math.abs(
                el.getBoundingClientRect().top -
                  document.querySelector('header')!.getBoundingClientRect().bottom - 10
              )
            )
        )
        .toBeLessThanOrEqual(1);
    } else await top(page);
  }
  await page.goBack();
  await expect(page).toHaveURL(/track-event/);
  await page.goForward();
  await expect(page).toHaveURL(/login/);
  await page.getByRole('link', { name: 'Create an account' }).click();
  await page.waitForURL('/register');
  await top(page);
  await page.goto('/');
  async function followFooter(href: string) {
    const link = page.locator(`footer a[href="${href}"]`);
    const group = page.locator('footer nav').filter({ has: page.locator(`a[href="${href}"]`) });
    const toggle = group.getByRole('button', { expanded: false });
    if (isMobile && await toggle.isVisible()) await toggle.click();
    await link.click();
  }
  await followFooter('/pricing');
  await page.waitForURL('/pricing');
  await top(page);
  await followFooter('/#faq');
  await page.waitForURL('/#faq');
  await expect(page.locator('#faq')).toBeInViewport();
});
test('vendor account lifecycle and server permissions', async ({
  page,
  context,
  playwright,
  baseURL,
}) => {
  test.setTimeout(120000);
  const email = 'vendor-' + Date.now() + '@example.test',
    password = 'LocalTest#436';
  const data = {
    fullName: 'Test Vendor',
    phone: '87' + String(Date.now()).slice(-8),
    email,
    password,
    role: 'vendor',
    terms: true,
  };
  const post = (action: string, body: unknown) =>
    page.request.post('/api/auth/' + action, { data: body });
  for (const invalid of [
    { terms: false },
    { role: 'super_admin' },
    { email: 'bad' },
    { phone: '' },
  ])
    expect((await post('register', { ...data, ...invalid })).status()).toBe(400);
  await page.goto('/register?role=vendor');
  await expect(page.locator('select')).toHaveValue('vendor');
  await page.getByLabel('Full name').fill(data.fullName);
  await page.getByLabel('Phone', { exact: false }).fill(data.phone);
  await page.getByLabel('Email').fill(email);
  await page.locator('#password').fill(password);
  await page.locator('#confirmation').fill(password);
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByRole('status')).toContainText('Account created', { timeout: 20000 });
  expect((await post('register', data)).status()).toBe(409);
  expect((await post('login', { email, password: 'incorrect' })).status()).toBe(401);
  await page.getByLabel('Email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(page.locator('#password')).toHaveAttribute('type', 'text');
  await page.getByRole('button', { name: 'Sign In' }).click();
  await page.waitForURL('/vendor/dashboard');
  await top(page);
  await context.clearCookies({ name: 'milap_session' });
  await page.reload();
  await expect(page).toHaveURL(/vendor\/dashboard/);
  expect((await page.request.get('/api/users/me')).status()).toBe(200);
  expect((await page.request.get('/api/admin/stats')).status()).toBe(403);
  await page.goto('/host/dashboard');
  await expect(page).toHaveURL('/');
  expect((await post('refresh', {})).status()).toBe(200);
  const previous = await playwright.request.newContext({
    baseURL,
    ignoreHTTPSErrors: baseURL === 'https://127.0.0.1:3198',
    storageState: await context.storageState(),
  });
  await page.goto('/vendor/dashboard');
  await page.getByRole('button', { name: 'User menu' }).click();
  await page.getByText('Log out', { exact: true }).click();
  await page.waitForURL('/login');
  expect((await previous.get('/api/users/me')).status()).toBe(401);
  expect((await previous.post('/api/auth/refresh')).status()).toBe(401);
  await previous.dispose();
});
