import { AUTH_FILE, expect, test } from '../../fixtures/test';

test.describe('Dashboard sign-in', { tag: '@regression' }, () => {
  for (const [user, pass] of [['manager', 'wrong'], ['someone', 'basket123'], ['', '']]) {
    test(`refuses "${user}" with password "${pass}"`, async ({ dashboard, page }) => {
      await dashboard.goto();
      await dashboard.login(user, pass);
      await expect(page.getByRole('alert')).toHaveText('That username and password do not match');
      await expect(dashboard.kpi('sales')).toBeHidden();
    });
  }
});

test.describe('Dashboard', { tag: '@regression' }, () => {
  test.use({ storageState: AUTH_FILE }); // already signed in, thanks to auth.setup.ts
  test.beforeEach(async ({ dashboard }) => dashboard.goto());

  test('headline numbers match orders.json', async ({ dashboard, request }) => {
    const orders: { daysAgo: number; status: string; total: number }[] = await (await request.get('./data/orders.json')).json();
    const recent = orders.filter((o) => o.daysAgo < 14);
    const good = recent.filter((o) => o.status !== 'Cancelled');
    const sales = good.reduce((sum, o) => sum + o.total, 0);
    await expect(dashboard.kpi('orders')).toHaveText(String(recent.length));
    await expect(dashboard.kpi('sales')).toHaveText('₹' + sales.toLocaleString('en-IN'));
    await expect(dashboard.kpi('cancelled')).toHaveText(String(recent.length - good.length));
  });

  test('changing the date range redraws the numbers and chart', async ({ dashboard, page }) => {
    const bars = page.locator('#sales .bar-mark');
    await expect(bars).toHaveCount(14);
    const before = await dashboard.kpi('orders').innerText();
    await dashboard.range.selectOption({ label: 'Last 30 days' });
    await expect(bars).toHaveCount(30);
    expect(Number(await dashboard.kpi('orders').innerText())).toBeGreaterThan(Number(before));
  });

  test('table sorts by total', async ({ dashboard, page }) => {
    const header = page.getByRole('columnheader', { name: 'Total' });
    const totals = async () => (await dashboard.column(5)).map((t) => Number(t.replace(/\D/g, '')));
    await header.getByRole('button').click();
    await expect(header).toHaveAttribute('aria-sort', 'ascending');
    const up = await totals();
    expect(up).toEqual([...up].sort((a, b) => a - b));
    await header.getByRole('button').click();
    await expect(header).toHaveAttribute('aria-sort', 'descending');
    const down = await totals();
    expect(down).toEqual([...down].sort((a, b) => b - a));
  });

  test('table filters by status and customer', async ({ dashboard }) => {
    await dashboard.status.selectOption('Delivered');
    expect(new Set(await dashboard.column(4))).toEqual(new Set(['Delivered']));
    const [name] = await dashboard.column(3);
    await dashboard.customer.fill(name.toUpperCase());
    expect(new Set(await dashboard.column(3))).toEqual(new Set([name]));
    await dashboard.customer.fill('nobody by this name');
    await expect(dashboard.rows).toHaveText(['No orders match.']);
  });

  test('table pages forward and back', async ({ dashboard, page }) => {
    await expect(dashboard.pageLabel).toHaveText(/^Page 1 of/);
    await expect(page.getByRole('button', { name: 'Previous' })).toBeDisabled();
    const first = await dashboard.column(1);
    await page.getByRole('button', { name: 'Next' }).click();
    await expect(dashboard.pageLabel).toHaveText(/^Page 2 of/);
    expect(await dashboard.column(1)).not.toEqual(first);
  });

  test('sign out returns to the sign-in form', async ({ dashboard, page }) => {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(dashboard.signIn).toBeVisible();
    await page.reload();
    await expect(dashboard.signIn).toBeVisible();
  });
});
