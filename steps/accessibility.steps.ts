import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Then, When } from '../support/fixtures';

When(
  'the page is scanned for accessibility violations',
  async ({ accessibility, site, world, $testInfo }) => {
    // The heading only exists once the page has rendered, so the scan sees the real content.
    await expect(site.mainHeading).toBeVisible();
    world.axeResults = await accessibility.scan();
    await $testInfo.attach('axe-results.json', {
      body: JSON.stringify(world.axeResults, null, 2),
      contentType: 'application/json',
    });
  },
);

Then('no violations of {string} impact are reported', async ({ world }, impact: string) => {
  const offending = (world.axeResults?.violations ?? [])
    .filter((violation) => violation.impact === impact)
    .map((violation) => `${violation.id} (${violation.nodes.length} elements)`);
  expect(world.axeResults).toBeDefined();
  expect(offending, `${impact} violations`).toEqual([]);
});

Then('no violations are reported for the rules:', async ({ world }, table: DataTable) => {
  const rules = table.raw().map(([rule]) => rule);
  const offending = (world.axeResults?.violations ?? [])
    .filter((violation) => rules.includes(violation.id))
    .map((violation) => `${violation.id} (${violation.nodes.length} elements)`);
  expect(world.axeResults).toBeDefined();
  expect(offending).toEqual([]);
});

Then('the {string} link has keyboard focus', async ({ page }, name: string) => {
  await expect(page.getByRole('link', { name, exact: true })).toBeFocused();
});

Then('the fragment in the address identifies the main landmark', async ({ page }) => {
  const fragment = new URL(page.url()).hash;
  await expect(page.locator(`main${fragment}`)).toBeVisible();
});
