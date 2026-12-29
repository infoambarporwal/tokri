import { expect, test } from '../../fixtures/test';

const PRODUCTS = '**/data/products.json';

test.describe('Network control', { tag: '@api' }, () => {
  test('replaces the product list with mock data', async ({ shop, page }) => {
    await page.route(PRODUCTS, (route) => route.fulfill({ json: [{ id: 'mango', name: 'Test mango', unit: '1 piece', price: 1, mrp: 2, category: 'Fruit', brand: 'Mock', diet: ['Vegan'], about: 'Mocked.', stock: 5 }] }));
    await shop.goto();
    await expect(shop.names).toHaveText(['Test mango']);
  });

  test('changes one field of the real response', async ({ shop, page }) => {
    await page.route(PRODUCTS, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      json.find((p: { id: string }) => p.id === 'milk').stock = 0;
      await route.fulfill({ response, json });
    });
    await shop.goto();
    await expect(page.getByRole('button', { name: 'Sold out, Toned milk' })).toBeDisabled();
  });

  test('shows a helpful message when the server fails', async ({ page }) => {
    await page.route(PRODUCTS, (route) => route.fulfill({ status: 500 }));
    await page.goto('./shop.html');
    await expect(page.getByRole('alert')).toHaveText('We could not load the shop. Refresh the page to try again.');
  });

  test('shows a loading state on a slow network', async ({ shop, page }) => {
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route(PRODUCTS, async (route) => { await held; await route.continue(); });
    await page.goto('./shop.html');
    await expect(shop.resultCount).toHaveText('Loading items');
    release();
    await expect(shop.resultCount).toHaveText('20 items');
  });

  test('recovers after going offline', async ({ page, context, shop }) => {
    await shop.goto();
    await context.setOffline(true);
    await expect(page.reload()).rejects.toThrow();
    await context.setOffline(false);
    await shop.goto();
    await expect(shop.products).toHaveCount(20);
  });

  test('waits for one particular response', async ({ page }) => {
    const [response] = await Promise.all([page.waitForResponse(PRODUCTS), page.goto('./shop.html')]);
    expect(response.status()).toBe(200);
    expect(await response.json()).toHaveLength(20);
  });
});
