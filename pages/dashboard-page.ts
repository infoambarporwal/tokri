import type { Page } from '@playwright/test';
import { BasePage } from './base-page';

export class DashboardPage extends BasePage {
  readonly username = this.page.getByLabel('Username');
  readonly password = this.page.getByLabel('Password');
  readonly signIn = this.page.getByRole('button', { name: 'Sign in' });
  readonly rows = this.page.locator('#orders tbody tr');
  readonly range = this.page.getByLabel('Show');
  readonly status = this.page.getByLabel('Status');
  readonly customer = this.page.getByLabel('Customer');
  readonly pageLabel = this.page.getByTestId('page-label');
  constructor(page: Page) { super(page); }

  async goto() { await this.page.goto('./dashboard.html'); }
  async login(user: string, password: string) {
    await this.username.fill(user);
    await this.password.fill(password);
    await this.signIn.click();
  }
  kpi(name: 'sales' | 'orders' | 'average' | 'cancelled') { return this.page.getByTestId(`kpi-${name}`); }
  /** Read one column of the visible table page. */
  async column(index: number) { return this.rows.locator(`td:nth-child(${index})`).allInnerTexts(); }
}
