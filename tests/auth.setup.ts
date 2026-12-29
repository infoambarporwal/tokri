import { AUTH_FILE, expect, test as setup } from '../fixtures/test';

// Signs in once and saves the session, so dashboard tests start signed in.
setup('sign in and save the session', async ({ dashboard, page }) => {
  await dashboard.goto();
  await dashboard.login('manager', 'basket123');
  await expect(dashboard.kpi('sales')).toBeVisible();
  await page.context().storageState({ path: AUTH_FILE });
});
