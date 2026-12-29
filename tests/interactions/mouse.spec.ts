import { expect, test } from '../../fixtures/test';

test.describe('Mouse', { tag: '@interactions' }, () => {
  test.beforeEach(async ({ shop }) => shop.goto());

  test('drag and drop an item into the basket', async ({ shop }) => {
    await shop.picture('Tomatoes').dragTo(shop.basket);
    await expect(shop.basket).toHaveText('Tomatoes is in your cart');
    await expect(shop.cartCount).toHaveText('1');
  });

  test('hover shows product details', async ({ shop }) => {
    const tip = shop.product('Brinjal').getByRole('tooltip', { includeHidden: true });
    await expect(tip).toBeHidden();
    await shop.picture('Brinjal').hover();
    await expect(tip).toBeVisible();
    await expect(tip).toContainText('right for bharta');
  });

  test('right-click opens a quick-add menu', async ({ shop, page }) => {
    await shop.picture('Onions').click({ button: 'right' });
    await page.getByRole('menu').getByRole('menuitem', { name: 'Add 5' }).click();
    await expect(shop.cartCount).toHaveText('5');
    await expect(page.getByRole('menu')).toBeHidden();
  });

  test('scrolls to an item far down the page', async ({ shop }) => {
    const honey = shop.product('Forest honey');
    await expect(honey).not.toBeInViewport();
    await honey.scrollIntoViewIfNeeded();
    await expect(honey).toBeInViewport();
  });
});
