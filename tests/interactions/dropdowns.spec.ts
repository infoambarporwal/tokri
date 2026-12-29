import { expect, test } from '../../fixtures/test';

test.describe('Dropdowns and multi-select', { tag: '@interactions' }, () => {
  test.beforeEach(async ({ shop }) => shop.goto());

  test('dropdown: pick by label, by value and by position', async ({ shop }) => {
    await shop.category.selectOption({ label: 'Dairy' });
    await expect(shop.names).toHaveText(['Toned milk', 'Fresh curd', 'Paneer', 'Farm eggs']);
    await shop.sort.selectOption('high');
    await expect(shop.names.first()).toHaveText('Paneer');
    await shop.category.selectOption({ index: 1 });
    await expect(shop.category).toHaveValue('Vegetables');
  });

  test('dropdown: lists every aisle', async ({ shop }) => {
    await expect(shop.category.locator('option')).toHaveText(['All aisles', 'Vegetables', 'Fruit', 'Dairy', 'Staples', 'Snacks and drinks']);
  });

  test('multi-select list: choose several, then clear', async ({ shop }) => {
    await shop.diet.selectOption(['Vegan', 'Organic']);
    await expect(shop.diet).toHaveValues(['Vegan', 'Organic']);
    await expect(shop.names).toHaveText(['Tomatoes', 'Brinjal', 'Alphonso mangoes']);
    await shop.diet.selectOption([]);
    await expect(shop.products).toHaveCount(20);
  });

  test('custom multi-select: tick several brands', async ({ shop, page }) => {
    await shop.brandButton.click();
    const brands = page.getByRole('group', { name: 'Brands' });
    await brands.getByLabel('Gauri').check();
    await brands.getByLabel('Morning Oven').check();
    await expect(shop.brandButton).toHaveText('2 brands');
    await expect(shop.products).toHaveCount(5);
    await brands.getByLabel('Gauri').uncheck();
    await expect(shop.brandButton).toHaveText('Morning Oven');
    await page.keyboard.press('Escape');
    await expect(brands).toBeHidden();
  });
});
