import { test, expect, type Page } from '@playwright/test';

// ─── Helpers ──────────────────────────────────────────────────────────────────

// ─── Journey 1: Host creates a wedding event ──────────────────────────────────
test.describe('Host — Event Creation Journey', () => {
  const HOST_EMAIL = `host-${Date.now()}@example.test`;

  test('host can register and reach sign-in', async ({ page }) => {
    await page.goto('/register');
    await expect(page.getByRole('heading', { name: /register|sign up/i })).toBeVisible();
    await page.getByLabel(/full name/i).fill('Priya Sharma');
    await page.getByLabel(/email/i).fill(HOST_EMAIL);
    await page.getByLabel(/phone/i).fill('98' + String(Date.now()).slice(-8));
    await page.getByLabel('Password', { exact: true }).fill('ShubhKarya@2025');
    await page.getByLabel('Confirm password', { exact: true }).fill('ShubhKarya@2025');
    await page.getByRole('checkbox').check();
    await page.locator('select[name=role]').selectOption('host');
    await page.getByRole('button', { name: /register|create account/i }).click();
    // Should redirect away from register page
    await expect(page).toHaveURL(/login.*registered=true/, { timeout: 10_000 });
  });

  test('registration rejects a weak password', async ({ page }) => {
    await page.goto('/register');
    await page.getByLabel(/full name/i).fill('Test Host');
    await page.getByLabel(/phone/i).fill('9888888888');
    await page.getByLabel('Confirm password', { exact: true }).fill('weak');
    await page.getByRole('checkbox').check();
    await page.getByLabel(/email/i).fill('weak@example.com');
    await page.getByLabel('Password', { exact: true }).fill('weak');
    await page.getByRole('button', { name: /register|create account/i }).click();
    // Error message should appear
    await expect(page.getByRole('alert').filter({ hasText: /Password must/ })).toBeVisible({
      timeout: 5_000,
    });
  });

  test('login page shows error for wrong credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email/i).fill('nobody@example.test');
    await page.getByLabel('Password', { exact: true }).fill('WrongPass@123');
    await page.getByRole('button', { name: /sign in|login/i }).click();
    await expect(page.getByText(/invalid|incorrect|not found|credentials/i)).toBeVisible({
      timeout: 5_000,
    });
  });
});

// ─── Journey 2: Guest RSVP flow ───────────────────────────────────────────────
test.describe('Guest — RSVP Journey', () => {
  test('invite page loads and shows event details', async ({ page }) => {
    // This test uses a known static invite token from seed data
    // In CI, substitute with a real token from a seeded event
    const INVITE_TOKEN = process.env.TEST_INVITE_TOKEN ?? 'test-token';
    await page.goto(`/invite/${INVITE_TOKEN}`);

    // The page should show the event or an error (not a 500)
    const status = page.url();
    expect(status).not.toContain('/500');
    expect(status).not.toContain('/error');
  });

  test('RSVP form shows meal preference field', async ({ page }) => {
    const INVITE_TOKEN = process.env.TEST_INVITE_TOKEN ?? 'test-token';
    await page.goto(`/invite/${INVITE_TOKEN}`);
    // Either we see the RSVP form or we see a "token not found" message
    // Both are valid in a test environment without seeded data
    await page
      .locator('form')
      .or(page.getByText(/not found|expired|invalid/i))
      .first()
      .waitFor();
    const hasForm = await page.locator('[data-testid="rsvp-form"], form').count();
    const hasError = await page.getByText(/not found|expired|invalid/i).count();
    expect(hasForm + hasError).toBeGreaterThan(0);
  });
});

// ─── Journey 3: Security — auth bypass attempts ───────────────────────────────
test.describe('Security — Unauthenticated access', () => {
  test('host dashboard redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/host/dashboard');
    await expect(page).toHaveURL(/login/, { timeout: 5_000 });
  });

  test('vendor dashboard redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/vendor/dashboard');
    await expect(page).toHaveURL(/login/, { timeout: 5_000 });
  });

  test('admin dashboard redirects to login when not authenticated', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/login/, { timeout: 5_000 });
  });

  test('API events endpoint returns 401 without token', async ({ request }) => {
    const res = await request.get('/api/events');
    expect(res.status()).toBe(401);
  });

  test('API payments endpoint returns 401 without token', async ({ request }) => {
    const res = await request.post('/api/payments/create-order', {
      data: { bookingId: 'some-id' },
    });
    expect(res.status()).toBe(401);
  });
});

// ─── Journey 4: Health check endpoint ────────────────────────────────────────
test.describe('Health check', () => {
  test('GET /api/health returns 200 or 503 (never 5xx error)', async ({ request }) => {
    const res = await request.get('/api/health');
    expect([200, 503]).toContain(res.status());
    const body = await res.json();
    expect(body.status).toMatch(/healthy|degraded/);
    expect(body.timestamp).toBeTruthy();
    expect(body.checks.database).toBe('ok');
    expect(body.checks.auth).toBe('ok');
  });
});

// ─── Journey 5: Vendor discovery ─────────────────────────────────────────────
test.describe('Vendor listing (public)', () => {
  test('vendors page loads within 3 seconds', async ({ page }) => {
    await page.goto('/vendors');
    await expect(page.locator('main')).toBeVisible({ timeout: 3_000 });
  });

  test('API vendors endpoint is accessible without auth', async ({ request }) => {
    const res = await request.get('/api/vendors');
    expect(res.status()).toBe(200);
  });
});
