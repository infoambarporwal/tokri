import cases from '../../test-data/search.json' with { type: 'json' };
import { expect, test } from '../../fixtures/test';

test.describe('Auto-suggestions', { tag: '@regression' }, () => {
  test.beforeEach(async ({ shop }) => shop.goto());

  // One test per row of test-data/search.json
  for (const { type, expect: names } of cases) {
    test(`typing "${type}" suggests ${names.join(', ')}`, async ({ shop }) => {
      await shop.search.pressSequentially(type, { delay: 30 });
      await expect(shop.suggestions.getByRole('option').locator('span')).toHaveText(names);
    });
  }

  test('clicking a suggestion filters the shop', async ({ shop }) => {
    await shop.search.pressSequentially('pan');
    await shop.suggestions.getByRole('option', { name: 'Paneer' }).click();
    await expect(shop.search).toHaveValue('Paneer');
    await expect(shop.names).toHaveText(['Paneer']);
  });

  test('a suggestion can be picked with the arrow keys', async ({ shop, page }) => {
    await shop.search.pressSequentially('fruit');
    await expect(shop.suggestions).toBeVisible();
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('ArrowDown');
    await expect(shop.suggestions.getByRole('option', { selected: true })).toContainText('Alphonso mangoes');
    await page.keyboard.press('Enter');
    await expect(shop.names).toHaveText(['Alphonso mangoes']);
  });

  test('says so when nothing matches, and Escape closes the list', async ({ shop, page }) => {
    await shop.search.pressSequentially('pizza');
    await expect(shop.suggestions).toHaveText('No items match “pizza”');
    await page.keyboard.press('Escape');
    await expect(shop.suggestions).toBeHidden();
    await expect(shop.search).toHaveAttribute('aria-expanded', 'false');
  });

  test('searching from Home lands on filtered results', async ({ page, shop }) => {
    await page.goto('./');
    await shop.search.fill('milk');
    await shop.suggestions.getByRole('option', { name: 'Toned milk' }).click();
    await expect(page).toHaveURL(/shop(\.html)?\?q=Toned%20milk/);
    await expect(shop.names).toHaveText(['Toned milk']);
  });
});
