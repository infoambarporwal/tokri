import { expect, test } from '../../fixtures/test';

// Fails on purpose. Use it to show the error, screenshot, video and trace that Playwright keeps.
// It lives in its own project, so it never runs with the real suites.
test('FAILS ON PURPOSE: expects the wrong price for tomatoes', async ({ shop }) => {
  await shop.goto();
  await shop.add('Tomatoes');
  await expect(shop.product('Tomatoes').getByTestId('price')).toContainText('₹999', { timeout: 2_000 });
});
