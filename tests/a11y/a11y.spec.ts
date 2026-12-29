import AxeBuilder from '@axe-core/playwright';
import { AUTH_FILE, expect, test } from '../../fixtures/test';

test.describe('Accessibility', { tag: '@a11y' }, () => {
  test.use({ storageState: AUTH_FILE });

  for (const [name, url, ready] of [['Home', './', '.item'], ['Shop', './shop.html', '.item'], ['Cart', './cart.html', '.line'], ['Help', './help.html', 'iframe'], ['Dashboard', './dashboard.html', '#orders td'], ['Test runner', './tests.html', '.suites strong']]) {
    test(`${name} page has no WCAG A or AA violations`, async ({ page, fillCart }, info) => {
      await fillCart({ milk: 1 });
      await page.goto(url);
      await page.locator(ready).first().waitFor();
      const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      await info.attach('axe-results', { body: JSON.stringify(violations, null, 2), contentType: 'application/json' });
      expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`)).toEqual([]);
    });
  }

  test('navigation has the expected structure', async ({ page }) => {
    await page.goto('./shop.html');
    await expect(page.getByRole('navigation', { name: 'Main' })).toMatchAriaSnapshot(`
      - navigation "Main":
        - link "Home"
        - link "Shop"
        - link /Cart \\d+/
        - link "Help"
        - link "Dashboard"
        - link "Test runner"
    `);
  });
});
