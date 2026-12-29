import { expect, test } from '../../fixtures/test';

test.describe('Shop filters', { tag: '@regression' }, () => {
  test.beforeEach(async ({ shop }) => shop.goto());

  test('sorts by price in both directions', async ({ shop }) => {
    await shop.sort.selectOption('low');
    const low = await shop.prices();
    expect(low).toEqual([...low].sort((a, b) => a - b));
    await shop.sort.selectOption({ label: 'Price, high to low' });
    expect(await shop.prices()).toEqual([...low].reverse());
  });

  test('combines aisle, brand and dietary filters', async ({ shop, page }) => {
    await test.step('choose an aisle', async () => {
      await shop.category.selectOption('Staples');
      await expect(shop.resultCount).toHaveText('4 items');
    });
    await test.step('narrow by diet', async () => {
      await shop.diet.selectOption(['Gluten free', 'High protein']);
      await expect(shop.names).toHaveText(['Toor dal']);
    });
    await test.step('a brand with no match shows guidance', async () => {
      await shop.brandButton.click();
      await page.getByLabel('Gauri').check();
      await expect(page.getByText('Nothing matches.')).toBeVisible();
    });
    await test.step('clear everything', async () => {
      await page.getByRole('button', { name: 'Clear filters' }).click();
      await expect(shop.products).toHaveCount(20);
    });
  });

  test('price slider limits the results', async ({ shop }) => {
    await shop.maxPrice.fill('50');
    await expect(shop.products).toHaveCount(9);
    expect(Math.max(...(await shop.prices()))).toBeLessThanOrEqual(50);
  });

  test('a sold-out item cannot be added', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Sold out, Coconut' })).toBeDisabled();
  });
});
