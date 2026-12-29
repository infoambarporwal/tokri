import { expect, test } from '../../fixtures/test';

test.describe('Frames and shadow DOM', { tag: '@interactions' }, () => {
  test.beforeEach(async ({ page }) => { await page.goto('./help.html'); });

  test('works inside a frame', async ({ page }) => {
    const finder = page.frameLocator('iframe[title="Store finder"]');
    await finder.getByLabel('City').selectOption({ label: 'Mumbai' });
    await expect(finder.locator('#result')).toContainText('Bandra West store');
  });

  test('works inside a frame within a frame', async ({ page }) => {
    const finder = page.frameLocator('iframe[title="Store finder"]');
    await finder.getByLabel('City').selectOption({ label: 'Pune' });
    const slots = finder.frameLocator('iframe[title="Delivery slots"]');
    await slots.getByLabel('4 to 6 pm').check();
    await expect(slots.locator('#picked')).toHaveText('Slot held: 4 to 6 pm');
  });

  test('reaches into a shadow DOM component', async ({ page }) => {
    const card = page.locator('loyalty-card');
    await card.getByLabel('Mobile number').fill('9876543210');
    await card.getByRole('button', { name: 'Check points' }).click();
    await expect(card.getByRole('status')).toHaveText('You have 310 points');
  });

  test.describe('with location allowed', () => {
    test.use({ geolocation: { latitude: 28.6, longitude: 77.2 }, permissions: ['geolocation'] });
    test('uses a pretend location to find the nearest store', async ({ page }) => {
      const finder = page.frameLocator('iframe[title="Store finder"]');
      await finder.getByRole('button', { name: 'Use my location' }).click();
      await expect(finder.locator('#result')).toContainText('Hauz Khas store');
    });
  });
});
