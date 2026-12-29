import { expect, test } from '../../fixtures/test';

test.describe('Sanity', { tag: '@sanity' }, () => {
  const tabs = [
    { tab: 'Home', url: /\/(index(\.html)?)?$/, heading: 'The week’s groceries, home by evening' },
    { tab: 'Shop', url: /shop/, heading: 'Shop' },
    { tab: 'Cart', url: /cart/, heading: 'Your cart' },
    { tab: 'Help', url: /help/, heading: 'Help' },
    { tab: 'Dashboard', url: /dashboard/, heading: 'Store dashboard' },
    { tab: 'Test runner', url: /tests/, heading: 'Run the Playwright tests' },
  ];

  for (const { tab, url, heading } of tabs) {
    test(`${tab} tab opens without errors`, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

      await page.goto(tab === 'Home' ? './shop.html' : './');
      await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: tab }).click();

      await expect(page).toHaveURL(url);
      await expect(page).toHaveTitle(/Tokri/);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeAttached();
      await expect(page.getByRole('link', { name: tab, exact: tab !== 'Cart' })).toHaveAttribute('aria-current', 'page');
      expect(errors).toEqual([]);
    });
  }

  test('shop shows the full product list', async ({ shop }) => {
    await shop.goto();
    await expect(shop.products).toHaveCount(20);
    await expect(shop.resultCount).toHaveText('20 items');
  });

  test('an item can be added to the cart', async ({ shop }) => {
    await shop.goto();
    await shop.add('Tomatoes');
    await expect(shop.toast).toHaveText('Tomatoes added to cart');
    await expect(shop.cartCount).toHaveText('1');
  });

  test('manager can sign in to the dashboard', async ({ dashboard }) => {
    await dashboard.goto();
    await dashboard.login('manager', 'basket123');
    await expect(dashboard.kpi('sales')).toContainText('₹');
  });
});
