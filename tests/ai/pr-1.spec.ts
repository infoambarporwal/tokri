// @ts-nocheck
// Written by AI from its review of pull request #1, then run and reviewed before it was added.
import { expect, test } from '../../fixtures/test';

test.describe('AI test cases from PR 1', { tag: '@ai' }, () => {
  test("TC1 Chat controls are disabled on initial HTML render", async ({ page }) => {
    await page.route('**/js/chat.js', (route) => route.abort());
    await page.goto('./chat.html');
    await expect(page.getByLabel('Your message')).toBeDisabled();
    await expect(page.getByRole('button', { name: 'Send' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'End chat' })).toBeDisabled();
  });

  test("TC3 Send a chat message and receive automatic response", async ({ page }) => {
    await page.goto('./chat.html');
    const msgInput = page.getByLabel('Your message');
    await expect(msgInput).toBeEnabled();
    await msgInput.fill('Where is my order?');
    await page.getByRole('button', { name: 'Send' }).click();
    const messages = page.getByRole('log', { name: 'Messages' });
    await expect(messages).toContainText('Where is my order?');
    await expect(msgInput).toHaveValue('');
    await expect(messages).toContainText('Thanks. This is a demo, so an automatic reply is all we have.');
  });
});
