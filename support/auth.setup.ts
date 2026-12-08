import { expect, test as setup } from '@playwright/test';
import { env } from './env';
import { AuthPage } from './pages/AuthPage';

setup.skip(() => !env.hasCredentials, 'E2E_EMAIL and E2E_PASSWORD are not set');

setup('sign in and save the session', async ({ page }) => {
  const authPage = new AuthPage(page);

  await page.goto('/login');
  await authPage.signIn(env.email, env.password);

  await expect(page).not.toHaveURL(/\/login/);
  await expect(authPage.button('Sign in')).toBeHidden();

  await page.context().storageState({ path: env.authFile });
});
