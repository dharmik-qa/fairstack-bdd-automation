import { expect } from '@playwright/test';
import { Then, When } from '../support/fixtures';

When(
  'the signed-in user opens the address {string}',
  async ({ page, site, world }, path: string) => {
    world.response = await site.open(path);
    // A visitor without a session is redirected by the app once it has loaded, so let it settle.
    await page.waitForLoadState('networkidle');
  },
);

Then('the user is not sent to the sign-in or sign-up page', async ({ authPage, site }) => {
  expect(['/login', '/register']).not.toContain(site.currentPath());
  await expect(authPage.button('Sign in')).toBeHidden();
  await expect(authPage.button('Create account')).toBeHidden();
});

Then('the user is still within {string}', async ({ site }, path: string) => {
  expect(site.currentPath().startsWith(path)).toBe(true);
});
