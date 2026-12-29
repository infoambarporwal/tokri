import { expect, test } from '../../fixtures/test';

test.describe('Keyboard', { tag: '@interactions' }, () => {
  test('slash jumps to search; select-all and delete clear it', async ({ shop, page }) => {
    await shop.goto();
    await page.keyboard.press('/');
    await expect(shop.search).toBeFocused();
    await page.keyboard.type('mango');
    await expect(shop.search).toHaveValue('mango');
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.press('Backspace');
    await expect(shop.search).toHaveValue('');
  });

  test('Tab reaches the skip link first, then the logo', async ({ page }) => {
    await page.goto('./');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Tokri', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  });

  test('arrow keys move the price slider', async ({ shop, page }) => {
    await shop.goto();
    await shop.maxPrice.focus();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(shop.maxPrice).toHaveValue('500');
    await page.keyboard.press('Home');
    await expect(shop.maxPrice).toHaveValue('50');
  });

  test('Enter saves a cart note and Escape abandons it', async ({ cart, fillCart, page }) => {
    await fillCart({ banana: 1 });
    const note = cart.line('Bananas').getByTestId('note');
    await note.dblclick();
    await page.keyboard.type('Not too ripe');
    await page.keyboard.press('Enter');
    await expect(note).toHaveText('Not too ripe');
    await note.dblclick();
    await page.keyboard.type(' please');
    await page.keyboard.press('Escape');
    await expect(note).toHaveText('Not too ripe');
  });
});
