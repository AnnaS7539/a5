import { expect, test } from '@playwright/test';

test('opens Today by default and navigates between the three tabs', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL('/today');

  for (const name of ['History', 'Settings', 'Today']) {
    await page.locator('ion-tab-button').filter({ hasText: name }).click();
    await expect(page).toHaveURL(`/${name.toLowerCase()}`);
    await expect(page.locator('ion-title:visible').first()).toHaveText(name);
  }

  await page.goto('/tabs/history');
  await expect(page).toHaveURL('/history');
  await expect(page.locator('ion-title:visible').first()).toHaveText('History');
});
