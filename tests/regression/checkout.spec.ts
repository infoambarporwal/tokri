import data from '../../test-data/checkout.json' with { type: 'json' };
import { expect, test } from '../../fixtures/test';

test.describe('Checkout', { tag: '@regression' }, () => {
  // One test per bad input in test-data/checkout.json
  for (const bad of data.invalid) {
    test(`refuses the order when ${bad.case}`, async ({ cart, fillCart, page }) => {
      await fillCart({ rice: 1 });
      await cart.fill(data.valid);
      await page.getByLabel(bad.field).fill(bad.value);
      await cart.placeOrder.click();
      await expect(page.getByText(bad.message)).toBeVisible();
      await expect(page.getByLabel(bad.field)).toBeFocused();
      await expect(cart.orderId).toBeHidden();
    });
  }

  test('end to end: shop, pay, then see the order on the dashboard', async ({ shop, cart, dashboard, page }) => {
    await test.step('add two items', async () => {
      await shop.goto();
      await shop.add('Basmati rice');
      await shop.add('Toor dal');
      await expect(shop.cartCount).toHaveText('2');
    });

    await test.step('apply a discount code', async () => {
      await shop.openTab('Cart');
      page.once('dialog', (d) => d.accept('TOKRI10'));
      await cart.couponButton.click();
      await expect(cart.discount).toHaveText('−₹70');
      await expect(cart.total).toHaveText('₹628');
    });

    await test.step('fill the form and place the order', async () => {
      await cart.fill(data.valid);
      await page.getByLabel('Time slot').selectOption({ label: '5 to 7 pm' });
      await page.getByRole('radio', { name: 'Cash on delivery' }).check();
      await page.getByRole('checkbox', { name: /Replace sold-out items/ }).check();
      await cart.placeOrder.click();
      await expect(page.getByRole('heading', { name: 'Order placed' })).toBeVisible();
      await expect(page.getByRole('main')).toContainText('₹628 by Cash');
      await expect(cart.cartCount).toHaveText('0');
    });

    const id = await cart.orderId.innerText();
    await test.step('find it on the dashboard', async () => {
      await cart.openTab('Dashboard');
      await dashboard.login('manager', 'basket123');
      const row = dashboard.rows.filter({ hasText: id });
      await expect(row).toContainText('Asha Rao');
      await expect(row).toContainText('Packing');
      await expect(row).toContainText('₹628');
    });
  });
});
