import data from '../../test-data/checkout.json' with { type: 'json' };
import { expect, test } from '../../fixtures/test';

test.describe('Dates and time', { tag: '@interactions' }, () => {
  test('countdown reaches midnight on a controlled clock', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-23T23:58:30+05:30') });
    await page.goto('./');
    await page.clock.pauseAt(new Date('2026-12-23T23:59:00+05:30'));
    await expect(page.getByTestId('countdown')).toHaveText('00:01:00');
    await page.clock.runFor(45_000);
    await expect(page.getByTestId('countdown')).toHaveText('00:00:15');
  });

  test('date picker refuses today', async ({ cart, fillCart, page }) => {
    await page.clock.setFixedTime(new Date('2026-12-23T10:00:00+05:30'));
    await fillCart({ rice: 1 });
    await cart.fill(data.valid);
    await page.getByLabel('Delivery date').fill('2026-12-23');
    await cart.placeOrder.click();
    await expect(page.getByText('Choose a date from tomorrow onwards')).toBeVisible();
    await page.getByLabel('Delivery date').fill('2026-12-26');
    await cart.placeOrder.click();
    await expect(page.getByRole('main')).toContainText('arrives on 2026-12-26');
  });
});
