import { expect, test } from '../../fixtures/test';

// Screenshots differ between operating systems, so each one keeps its own set.
// First time on a new computer: npm run test:visual:update
test.describe('Visual', { tag: '@visual' }, () => {
  test.beforeEach(async ({ page }) => page.clock.setFixedTime(new Date('2026-12-23T10:00:00+05:30')));

  test('home page', async ({ page }) => {
    await page.goto('./');
    await page.locator('.item').first().waitFor();
    await expect(page).toHaveScreenshot('home.png', { fullPage: true, mask: [page.getByTestId('countdown')] });
  });

  test('one product on the shelf', async ({ shop }) => {
    await shop.goto();
    await expect(shop.product('Alphonso mangoes')).toHaveScreenshot('mango.png');
  });

  test('dashboard charts', async ({ dashboard, page }) => {
    await dashboard.goto();
    await dashboard.login('manager', 'basket123');
    await expect(page.locator('.charts')).toHaveScreenshot('charts.png');
  });
});
