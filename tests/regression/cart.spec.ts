import { expect, test } from '../../fixtures/test';

test.describe('Cart', { tag: '@regression' }, () => {
  test('starts empty and points to the shop', async ({ cart, page }) => {
    await cart.goto();
    await expect(page.getByText('Your cart is empty.')).toBeVisible();
    await page.getByRole('link', { name: 'Go to the shop' }).click();
    await expect(page).toHaveURL(/shop/);
  });

  test('changing a quantity updates every total', async ({ cart, fillCart, page }) => {
    await fillCart({ atta: 1, milk: 2 });
    await expect.soft(cart.subtotal).toHaveText('₹377');
    await expect.soft(cart.delivery).toHaveText('₹30');
    await expect.soft(cart.total).toHaveText('₹407');

    await page.getByRole('button', { name: 'One more Whole wheat atta' }).click();
    await expect.soft(cart.line('Whole wheat atta').getByTestId('line-total')).toHaveText('₹530');
    await expect.soft(cart.delivery).toHaveText('Free');
    await expect.soft(cart.total).toHaveText('₹642');
    await expect.soft(cart.cartCount).toHaveText('4');
  });

  test('items survive a page reload', async ({ shop, cart, page }) => {
    await shop.goto();
    await shop.add('Paneer');
    await cart.goto();
    await page.reload();
    await expect(cart.lines).toHaveCount(1);
    await expect(cart.quantity('Paneer')).toHaveValue('1');
  });

  for (const { code, says } of [
    { code: 'NOPE', says: '“NOPE” is not a code we recognise' },
    { code: 'first50', says: 'Spend ₹300 or more to use FIRST50' },
  ]) {
    test(`discount code ${code} is refused with a reason`, async ({ cart, fillCart, page }) => {
      await fillCart({ milk: 1 });
      page.once('dialog', (d) => d.accept(code));
      await cart.couponButton.click();
      await expect(page.locator('#coupon-error')).toHaveText(says);
      await expect(cart.discount).toBeHidden();
    });
  }
});
