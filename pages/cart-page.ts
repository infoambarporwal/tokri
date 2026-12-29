import type { Page } from '@playwright/test';
import { BasePage } from './base-page';

export type Customer = { name: string; phone: string; pin: string; address: string };

export class CartPage extends BasePage {
  readonly lines = this.page.getByTestId('cart-line');
  readonly subtotal = this.page.getByTestId('subtotal');
  readonly discount = this.page.getByTestId('discount');
  readonly delivery = this.page.getByTestId('delivery');
  readonly total = this.page.getByTestId('total');
  readonly couponButton = this.page.getByRole('button', { name: 'Use a discount code' });
  readonly placeOrder = this.page.getByRole('button', { name: 'Place order' });
  readonly orderId = this.page.getByTestId('order-id');
  constructor(page: Page) { super(page); }

  async goto() { await this.page.goto('./cart.html'); }
  line(name: string) { return this.page.getByRole('group', { name, exact: true }); }
  quantity(name: string) { return this.page.getByLabel(`Quantity of ${name}`); }
  async fill(c: Customer) {
    await this.page.getByLabel('Full name').fill(c.name);
    await this.page.getByLabel('Mobile number').fill(c.phone);
    await this.page.getByLabel('PIN code').fill(c.pin);
    await this.page.getByLabel('Address').fill(c.address);
    // The page only allows dates from tomorrow, and publishes that limit in `min`.
    const date = this.page.getByLabel('Delivery date');
    await date.fill((await date.getAttribute('min'))!);
  }
}
