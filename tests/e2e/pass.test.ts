import { test, expect } from '@playwright/test';
test('homepage and mobile navigation', async ({ page, isMobile }) => {
  await page.goto('/');
  await expect(page.locator('.story')).toHaveCount(14);
  expect(
    await page.evaluate(
      () =>
        document.body.scrollWidth <= document.documentElement.clientWidth + 1 &&
        Array.from(document.querySelectorAll('header,main,footer,.story,.discovery')).every(
          (el) => el.getBoundingClientRect().right <= innerWidth + 1
        )
    )
  ).toBeTruthy();
  if (isMobile) await page.getByRole('button', { name: 'Menu' }).click();
  await page.locator('header nav').getByText('Explore Occasions').click();
  await expect(page).toHaveURL(/#occasions$/);
  await page.locator('.discovery select[name=occasion]').selectOption('haldi');
  await page.locator('.discovery input[name=city]').fill('Jaipur');
  await page.locator('.discovery button').click();
  await expect(page).toHaveURL(/occasion=haldi.*city=Jaipur/);
});
test('create, export and track an event with separate public and vendor sessions', async ({
  page,
  browser,
  baseURL,
}, info) => {
  test.skip(
    !process.env.SK_TEST_HOST || !process.env.SK_TEST_PASSWORD || !process.env.SK_TEST_VENDOR,
    'Requires isolated host and vendor fixtures'
  );
  test.setTimeout(120000);
  const password = process.env.SK_TEST_PASSWORD;
  const login = await page.request.post('/api/auth/login', {
    data: { email: process.env.SK_TEST_HOST, password },
  });
  expect(login.ok()).toBeTruthy();
  await page.goto('/host/events/new?occasion=haldi');
  const next = page.getByRole('button', { name: /Continue/ });
  await next.click();
  await page.locator('input[name=title]').fill('Private Haldi');
  await next.click();
  await page.locator('input[name=eventDate]').fill('2032-04-22');
  await next.click();
  await page
    .getByText(/Budget/)
    .last()
    .waitFor();
  await page.waitForTimeout(800);
  await next.click();
  const response = page.waitForResponse(
    (r) => r.url().endsWith('/api/events') && r.request().method() === 'POST'
  );
  await page.getByRole('button', { name: /Save Draft/ }).click();
  const res = await response;
  expect(res.status()).toBe(201);
  const { event } = await res.json();
  expect(event.passCode).toMatch(/^SK-WED-32-[A-F0-9]{24}$/);
  await expect(page.locator('.stationery code')).toHaveText(event.passCode, { timeout: 25000 });
  await page.screenshot({ path: info.outputPath('pass.png') });
  const download = page.waitForEvent('download', { timeout: 30000 });
  await page.getByText('Download PDF').click();
  await (await download).saveAs(info.outputPath('pass.pdf'));
  const qr = await page.getByLabel('Track event', { exact: true }).getAttribute('href');
  expect(qr).toBe(baseURL + '/track-event#' + event.passCode);
  const updated = page.waitForResponse((r) => r.request().method() === 'PATCH');
  await page.getByLabel('Planning started').click();
  expect((await updated).ok()).toBeTruthy();
  await expect(page.getByText(/29% of milestones/).first()).toBeVisible();
  const visitor = await browser.newPage({ baseURL, ignoreHTTPSErrors: baseURL === 'https://127.0.0.1:3198' });
  await visitor.goto(qr!);
  await expect(visitor.getByLabel('Planning started')).toBeChecked();
  const summary = await (
    await visitor.request.post('/api/track-event', { data: { id: event.passCode } })
  ).json();
  expect(Object.keys(summary).sort()).toEqual(['percent', 'status', 'steps']);
  expect(JSON.stringify(summary)).not.toContain('Private Haldi');
  const api = '/api/events/' + event.id;
  expect((await visitor.request.get(api)).status()).toBe(401);
  expect(
    (
      await visitor.request.post('/api/auth/login', {
        data: { email: process.env.SK_TEST_VENDOR, password },
      })
    ).ok()
  ).toBeTruthy();
  expect((await visitor.request.get(api)).status()).toBe(403);
  expect((await visitor.request.get(api + '/vendors')).status()).toBe(404);
  expect((await visitor.request.get(api + '/documents')).status()).toBe(404);
  expect((await visitor.request.patch(api, { data: { milestones: [] } })).status()).toBe(403);
  expect((await visitor.request.get('/api/admin/stats')).status()).toBe(403);
  await visitor.close();
});
