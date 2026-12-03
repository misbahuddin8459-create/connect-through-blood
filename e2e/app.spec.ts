import {expect, test} from '@playwright/test';

const ALL_ROUTES = [
  '/',
  '/find-blood',
  '/become-donor',
  '/post-request',
  '/compatibility',
  '/about',
];

test.describe('Connect Through Blood E2E', () => {
  test('renders all 6 pages with zero console errors and no horizontal overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    for (const route of ALL_ROUTES) {
      await page.goto(route);
      await expect(page.locator('h1').first()).toBeVisible();
      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(hasOverflow).toBe(false);
    }

    expect(errors).toEqual([]);
  });

  test('applies scroll-linked parallax transforms on Home and reveals Find Blood contacts', async ({
    page,
  }) => {
    await page.goto('/');
    const layer = page.locator('.parallax-motion-layer').first();
    const initialTransform = await layer.evaluate((el) => el.style.transform);

    await page.evaluate(() => window.scrollTo(0, 700));
    await page.waitForTimeout(200);

    const scrolledTransform = await layer.evaluate((el) => el.style.transform);
    expect(scrolledTransform).toContain('translate3d(');
    expect(scrolledTransform).not.toBe(initialTransform);

    await page.goto('/find-blood');
    await expect(page.getByText('Kavita Sharma')).toBeVisible();
    await page.getByRole('button', {name: 'Reveal Contact'}).first().click();
    await expect(page.getByText(/\+91/)).toBeVisible();
  });

  test('supports Compatibility Hub matrix interaction and Help Chatbot across routes', async ({
    page,
  }) => {
    await page.goto('/compatibility');
    await page.getByRole('button', {name: 'AB+'}).click();
    await expect(page.getByText(/Compatible Donors for AB\+ Recipient/i)).toBeVisible();

    await page.getByRole('button', {name: /Open Help Assistant/i}).click();
    const dialog = page.getByRole('dialog', {
      name: /Connect Through Blood Assistant/i,
    });
    await expect(dialog).toBeVisible();

    await page.getByPlaceholder(/Ask about compatibility/i).fill('Can O- donate to A+?');
    await page.getByRole('button', {name: /Send message/i}).click();
    await expect(dialog.getByText(/Yes — O- red blood cells/i)).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
  });
});
