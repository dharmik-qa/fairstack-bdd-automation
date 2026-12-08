import { env } from './env';
import { After, Before } from './fixtures';

Before({ name: 'skip signed-in scenarios without credentials', tags: '@auth' }, ({ $testInfo }) => {
  $testInfo.skip(!env.hasCredentials, 'E2E_EMAIL and E2E_PASSWORD are not set');
});

Before(
  { name: 'skip data-changing scenarios unless allowed', tags: '@writes' },
  ({ $testInfo }) => {
    $testInfo.skip(
      !env.allowWrites,
      '@writes scenarios need ALLOW_WRITES=true and a BASE_URL other than production',
    );
  },
);

// The site shows no cookie banner today. Should one be introduced, optional cookies are
// declined as soon as it appears so that it cannot cover the controls under test.
Before({ name: 'decline the cookie banner if one appears' }, async ({ page }) => {
  const declineButton = page
    .getByRole('dialog', { name: /cookie|consent/i })
    .getByRole('button', { name: /reject|decline|necessary/i });
  await page.addLocatorHandler(declineButton, async (button) => {
    await button.click();
  });
});

After({ name: 'record where a failed scenario ended' }, async ({ page, $testInfo }) => {
  if ($testInfo.status !== $testInfo.expectedStatus) {
    await $testInfo.attach('final-address', { body: page.url(), contentType: 'text/plain' });
  }
});
