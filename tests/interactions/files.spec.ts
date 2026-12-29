import { readFile } from 'node:fs/promises';
import data from '../../test-data/checkout.json' with { type: 'json' };
import { AUTH_FILE, expect, test } from '../../fixtures/test';

test.describe('Upload and download', { tag: '@interactions' }, () => {
  test('uploads a shopping list from disk', async ({ shop, page }) => {
    await shop.goto();
    await page.getByLabel('Upload a shopping list').setInputFiles('test-data/shopping-list.txt');
    await expect(page.locator('#list-result')).toHaveText('Added 3 of 4 items from shopping-list.txt');
    await expect(shop.cartCount).toHaveText('3');
  });

  test('uploads a file made inside the test', async ({ shop, page }) => {
    await shop.goto();
    await page.getByLabel('Upload a shopping list').setInputFiles({ name: 'quick.txt', mimeType: 'text/plain', buffer: Buffer.from('paneer\n') });
    await expect(page.locator('#list-result')).toHaveText('Added 1 of 1 items from quick.txt');
  });

  test('downloads the invoice and checks what is in it', async ({ cart, fillCart, page }) => {
    await fillCart({ chai: 2 });
    await cart.fill(data.valid);
    await cart.placeOrder.click();
    const waiting = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download invoice' }).click();
    const file = await waiting;
    expect(file.suggestedFilename()).toMatch(/^invoice-TK-\d+\.txt$/);
    const text = await readFile(await file.path(), 'utf8');
    expect(text).toContain('Assam chai x 2  Rs 490');
    expect(text).toContain('Total: Rs 520');
  });

  test.describe('signed in', () => {
    test.use({ storageState: AUTH_FILE });
    test('exports the filtered orders as CSV', async ({ dashboard, page }) => {
      await dashboard.goto();
      await dashboard.status.selectOption('Cancelled');
      const waiting = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Export orders as CSV' }).click();
      const [header, ...rows] = (await readFile(await (await waiting).path(), 'utf8')).split('\n');
      expect(header).toBe('Order,Date,Customer,Status,Total');
      expect(rows).toHaveLength(Number(await dashboard.kpi('cancelled').innerText()));
    });
  });
});
