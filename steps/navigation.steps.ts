import type { Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Given, Then, When } from '../support/fixtures';
import type { Region } from '../support/pages/SitePage';
import { escapeRegExp } from '../support/text';

/** Passes when the link is visible and leads to the path, whatever query string it carries. */
async function expectLinkTo(link: Locator, path: string): Promise<void> {
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute('href', new RegExp(`^${escapeRegExp(path)}(\\?.*)?$`));
}

Given('a visitor is on the {string} page', async ({ site, world }, pageName: string) => {
  world.response = await site.openPage(pageName);
  expect(world.response?.status(), `status of the ${pageName} page`).toBeLessThan(400);
});

When('a visitor opens the address {string}', async ({ site, world }, path: string) => {
  world.response = await site.open(path);
});

When(
  'the visitor follows the {string} link in the {region}',
  async ({ site }, name: string, region: Region) => {
    await site.link(region, name).click();
  },
);

When('the visitor opens the {string} menu in the header', async ({ header }, name: string) => {
  await header.menuTrigger(name).click();
});

When('the visitor opens the mobile menu', async ({ header }) => {
  await header.mobileMenuToggle.click();
});

When('the visitor presses the {string} key', async ({ page }, key: string) => {
  await page.keyboard.press(key);
});

When('the public links in the footer are requested', async ({ footer, linkChecker, world }) => {
  await expect(footer.root).toBeVisible();
  world.linkResults = await linkChecker.check(await footer.publicPaths());
});

Then('the server responds with status {int}', async ({ world }, status: number) => {
  expect(world.response?.status()).toBe(status);
});

Then('the visitor is on the address {string}', async ({ page }, path: string) => {
  await expect(page).toHaveURL((url) => url.pathname === path);
});

Then('the address carries the return path {string}', async ({ page }, returnPath: string) => {
  await expect(page).toHaveURL((url) => url.searchParams.get('next') === returnPath);
});

Then('the address ends with the fragment {string}', async ({ page }, fragment: string) => {
  await expect(page).toHaveURL((url) => url.hash === fragment);
});

Then('the page has a {string} landmark', async ({ site }, role: string) => {
  await expect(site.landmark(role).first()).toBeVisible();
});

Then(
  'the page has a {string} landmark named {string}',
  async ({ site }, role: string, name: string) => {
    await expect(site.landmark(role, name)).toBeVisible();
  },
);

Then(
  'the page has exactly {int} level {int} heading(s)',
  async ({ page }, count: number, level: number) => {
    await expect(page.getByRole('heading', { level })).toHaveCount(count);
  },
);

Then('the page heading is {string}', async ({ site }, text: string) => {
  await expect(site.mainHeading).toHaveText(text);
});

Then('the page heading contains {string}', async ({ site }, text: string) => {
  await expect(site.mainHeading).toContainText(text);
});

Then('the browser tab title contains {string}', async ({ page }, text: string) => {
  await expect(page).toHaveTitle(new RegExp(escapeRegExp(text)));
});

Then(
  'the {region} shows a {string} link to {string}',
  async ({ site }, region: Region, name: string, path: string) => {
    await expectLinkTo(site.link(region, name), path);
  },
);

Then(
  'the {region} shows the following links:',
  async ({ site }, region: Region, table: DataTable) => {
    for (const { link, path } of table.hashes()) {
      await expectLinkTo(site.link(region, link), path);
    }
  },
);

Then(
  'the {region} shows the following external links:',
  async ({ site }, region: Region, table: DataTable) => {
    for (const { link, url } of table.hashes()) {
      const externalLink = site.link(region, link);
      await expect(externalLink).toBeVisible();
      await expect(externalLink).toHaveAttribute('href', url);
      await expect(externalLink).toHaveAttribute('target', '_blank');
      await expect(externalLink).toHaveAttribute('rel', /noopener/);
    }
  },
);

Then(
  'the {region} does not show a {string} link',
  async ({ site }, region: Region, name: string) => {
    await expect(site.link(region, name)).toBeHidden();
  },
);

Then('at least {int} links were requested', async ({ world }, minimum: number) => {
  expect(world.linkResults.length).toBeGreaterThanOrEqual(minimum);
});

Then('none of the requested links responds with an error status', async ({ world }) => {
  const broken = world.linkResults.filter((result) => result.status >= 400);
  expect(broken, 'links answering with a 4xx or 5xx status').toEqual([]);
});

Then('the page does not scroll horizontally', async ({ site }) => {
  expect(await site.scrollsHorizontally()).toBe(false);
});
