import { expect, test } from '../../fixtures/test';

type Product = { id: string; name: string; price: number; mrp: number; stock: number; diet: string[] };

test.describe('JSON data', { tag: '@api' }, () => {
  test('products.json is served and well formed', async ({ request }) => {
    const res = await request.get('./data/products.json');
    await expect(res).toBeOK();
    expect(res.headers()['content-type']).toContain('application/json');
    const products: Product[] = await res.json();
    expect(products).toHaveLength(20);
    expect(new Set(products.map((p) => p.id)).size).toBe(20);
    for (const p of products) {
      expect(p).toEqual(expect.objectContaining({ name: expect.any(String), price: expect.any(Number), diet: expect.any(Array) }));
      expect(p.price, `${p.name} costs no more than its MRP`).toBeLessThanOrEqual(p.mrp);
    }
  });

  test('every ordered item exists, and totals add up', async ({ request }) => {
    const products: Product[] = await (await request.get('./data/products.json')).json();
    const orders: { id: string; total: number; items: { id: string; qty: number }[] }[] = await (await request.get('./data/orders.json')).json();
    const price = new Map(products.map((p) => [p.id, p.price]));
    for (const order of orders) expect(order.items.reduce((sum, i) => sum + price.get(i.id)! * i.qty, 0), order.id).toBe(order.total);
  });

  test('the page shows exactly what the JSON says', async ({ shop, request }) => {
    const products: Product[] = await (await request.get('./data/products.json')).json();
    await shop.goto();
    await expect(shop.names).toHaveText(products.map((p) => p.name));
    expect(await shop.prices()).toEqual(products.map((p) => p.price));
  });

  test('a missing file returns 404', async ({ request }) => {
    expect((await request.get('./data/nothing-here.json')).status()).toBe(404);
  });
});
