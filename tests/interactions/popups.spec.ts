import { expect, test } from '../../fixtures/test';

test.describe('Popups, tabs and windows', { tag: '@interactions' }, () => {
  test.describe('welcome offer', () => {
    test.use({ welcomeOffer: true });

    test('popup opens on the first visit only', async ({ page }) => {
      await page.goto('./');
      const popup = page.getByRole('dialog', { name: '10% off your first basket' });
      await expect(popup).toBeVisible();
      await popup.getByRole('button', { name: 'Save the code' }).click();
      await expect(popup).toBeHidden();
      await page.clock.install();
      await page.reload();
      await page.clock.runFor(5_000);
      await expect(popup).toBeHidden();
    });

    test('an unexpected popup is closed automatically', async ({ page }) => {
      const close = page.getByRole('button', { name: 'No thanks' });
      await page.addLocatorHandler(close, () => close.click());
      await page.goto('./');
      await page.waitForFunction(() => document.querySelector<HTMLDialogElement>('#offer')?.open);
      // The popup covers this button. Playwright runs the handler first, then clicks.
      await page.getByRole('button', { name: 'Add to cart, Brinjal' }).click();
      await expect(page.getByTestId('cart-count')).toHaveText('1');
    });
  });

  test('link that opens a new tab', async ({ page, context }) => {
    await page.goto('./');
    const [recipe] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: 'Open the recipe in a new tab' }).click()]);
    await expect(recipe.getByRole('heading', { name: 'Baingan bharta' })).toBeVisible();
    expect(context.pages()).toHaveLength(2);
    await recipe.close();
    await expect(page.getByRole('heading', { name: 'Cooking tonight?' })).toBeVisible();
  });

  test('chat window talks to the page that opened it', async ({ page }) => {
    await page.goto('./help.html');
    const popup = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Open chat window' }).click();
    const chat = await popup;
    await chat.getByLabel('Your message').fill('Is my order on the way?');
    await chat.keyboard.press('Enter');
    await expect(chat.getByRole('log')).toContainText('This is a demo');
    await chat.getByRole('button', { name: 'End chat' }).click();
    await expect(page.locator('#chat-status')).toHaveText('Chat ended');
    expect(chat.isClosed()).toBe(true);
  });
});
