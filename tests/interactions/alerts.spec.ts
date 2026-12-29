import { expect, test } from '../../fixtures/test';

test.describe('JavaScript alerts', { tag: '@interactions' }, () => {
  test('alert: ordering more than ten shows a limit', async ({ cart, fillCart, page }) => {
    await fillCart({ milk: 10 });
    const messages: string[] = [];
    page.once('dialog', async (dialog) => { messages.push(`${dialog.type()}: ${dialog.message()}`); await dialog.accept(); });
    await page.getByRole('button', { name: 'One more Toned milk' }).click();
    expect(messages).toEqual(['alert: You can order up to 10 of one item.']);
    await expect(cart.quantity('Toned milk')).toHaveValue('10');
  });

  test('confirm: Cancel keeps the item, OK removes it', async ({ cart, fillCart, page }) => {
    await fillCart({ milk: 1, eggs: 1 });
    const remove = page.getByRole('button', { name: 'Remove Farm eggs' });

    page.once('dialog', (dialog) => dialog.dismiss());
    await remove.click();
    await expect(cart.lines).toHaveCount(2);

    page.once('dialog', (dialog) => { expect(dialog.message()).toContain('Remove Farm eggs'); return dialog.accept(); });
    await remove.click();
    await expect(cart.lines).toHaveCount(1);
  });

  test('prompt: typing a discount code applies it', async ({ cart, fillCart, page }) => {
    await fillCart({ rice: 1 });
    page.once('dialog', (dialog) => { expect(dialog.type()).toBe('prompt'); return dialog.accept('tokri10'); });
    await cart.couponButton.click();
    await expect(cart.discount).toHaveText('−₹54');
  });
});
