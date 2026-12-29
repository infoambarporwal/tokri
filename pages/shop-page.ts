import type { Page } from '@playwright/test';
import { BasePage } from './base-page';

export class ShopPage extends BasePage {
  readonly search = this.page.getByRole('combobox', { name: 'Search for groceries' });
  readonly suggestions = this.page.getByRole('listbox', { name: 'Suggestions' });
  readonly products = this.page.getByTestId('product');
  readonly names = this.products.getByRole('heading');
  readonly resultCount = this.page.getByTestId('result-count');
  readonly category = this.page.getByLabel('Aisle', { exact: true });
  readonly sort = this.page.getByLabel('Sort by');
  readonly diet = this.page.getByLabel('Dietary needs');
  readonly brandButton = this.page.locator('#brand-button');
  readonly maxPrice = this.page.getByRole('slider');
  readonly basket = this.page.getByTestId('drop-basket');
  constructor(page: Page) { super(page); }

  async goto(query = '') {
    await this.page.goto('./shop.html' + (query ? `?q=${encodeURIComponent(query)}` : ''));
    await this.products.first().waitFor();
  }
  product(name: string) { return this.page.getByRole('article', { name }); }
  picture(name: string) { return this.product(name).locator('.stand'); }
  async add(name: string) { await this.page.getByRole('button', { name: `Add to cart, ${name}` }).click(); }
  async prices() { return (await this.products.getByTestId('price').allInnerTexts()).map((t) => Number(t.split('₹')[1].replace(/\D/g, ''))); }
}
