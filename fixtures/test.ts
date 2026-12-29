import { test as base, expect } from '@playwright/test';
import { CartPage } from '../pages/cart-page';
import { DashboardPage } from '../pages/dashboard-page';
import { ShopPage } from '../pages/shop-page';

type Fixtures = {
  shop: ShopPage;
  cart: CartPage;
  dashboard: DashboardPage;
  /** Put items in the cart without clicking through the shop. */
  fillCart: (items: Record<string, number>) => Promise<void>;
  /** The welcome offer is off by default, so it cannot cover the page. Popup tests turn it on. */
  welcomeOffer: boolean;
};

export const test = base.extend<Fixtures>({
  welcomeOffer: [false, { option: true }],
  page: async ({ page, welcomeOffer }, use) => {
    if (!welcomeOffer) await page.addInitScript(() => localStorage.setItem('tokri.offerSeen', 'true'));
    await use(page);
  },
  shop: async ({ page }, use) => use(new ShopPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  dashboard: async ({ page }, use) => use(new DashboardPage(page)),
  fillCart: async ({ page }, use) => use(async (items) => {
    await page.goto('./cart.html');
    await page.evaluate((cart) => localStorage.setItem('tokri.cart', JSON.stringify(cart)), items);
    await page.reload();
  }),
});
export { expect };
export const AUTH_FILE = '.auth/manager.json';
