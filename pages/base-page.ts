import type { Locator, Page } from '@playwright/test';

export class BasePage {
  readonly nav: Locator;
  readonly cartCount: Locator;
  readonly toast: Locator;
  constructor(readonly page: Page) {
    this.nav = page.getByRole('navigation', { name: 'Main' });
    this.cartCount = page.getByTestId('cart-count');
    this.toast = page.locator('.toast');
  }
  async openTab(name: string) { await this.nav.getByRole('link', { name }).click(); }
}
