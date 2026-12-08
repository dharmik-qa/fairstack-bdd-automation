import { expect } from '@playwright/test';
import { env } from '../support/env';
import { Then, When } from '../support/fixtures';
import { escapeRegExp } from '../support/text';

When('the robots file is requested', async ({ request, world }) => {
  const response = await request.get('/robots.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  world.robotsFile = await response.text();
});

Then('the meta description is at least {int} characters long', async ({ seo }, minimum: number) => {
  const description = seo.meta('description');
  await expect(description).toHaveCount(1);
  expect(((await description.getAttribute('content')) ?? '').trim().length).toBeGreaterThanOrEqual(
    minimum,
  );
});

Then('the canonical link points to the current address', async ({ seo, site }) => {
  await expect(seo.canonical).toHaveCount(1);
  await expect(seo.canonical).toHaveAttribute(
    'href',
    new URL(site.currentPath(), env.baseUrl).href,
  );
});

Then('the Open Graph title matches the browser tab title', async ({ page, seo }) => {
  await expect(seo.openGraph('title')).toHaveAttribute('content', await page.title());
});

Then('the Open Graph address matches the canonical link', async ({ seo }) => {
  const canonical = (await seo.canonical.getAttribute('href')) ?? '';
  await expect(seo.openGraph('url')).toHaveAttribute('content', canonical);
});

Then(
  'the Open Graph {string} tag is {string}',
  async ({ seo }, property: string, value: string) => {
    await expect(seo.openGraph(property)).toHaveAttribute('content', value);
  },
);

Then('the Open Graph image is an absolute https address', async ({ seo }) => {
  await expect(seo.openGraph('image')).toHaveAttribute('content', /^https:\/\/\S+$/);
});

Then('the Open Graph image is served as an image', async ({ request, seo }) => {
  const imageUrl = (await seo.openGraph('image').getAttribute('content')) ?? '';
  expect(new URL(imageUrl).origin).toBe(env.baseUrl);
  const response = await request.head(imageUrl);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toMatch(/^image\//);
});

Then('the Twitter card type is {string}', async ({ seo }, type: string) => {
  await expect(seo.meta('twitter:card')).toHaveAttribute('content', type);
});

Then('the document language is {string}', async ({ page }, language: string) => {
  await expect(page.locator('html')).toHaveAttribute('lang', language);
});

Then(
  'the structured data includes a(n) {string} named {string}',
  async ({ seo }, type: string, name: string) => {
    const items = await seo.structuredData();
    expect(items).toContainEqual(expect.objectContaining({ '@type': type, name }));
  },
);

Then('the robots file allows crawling of the {string} path', async ({ world }, path: string) => {
  expect(world.robotsFile).toMatch(new RegExp(`^Allow:\\s*${escapeRegExp(path)}\\s*$`, 'm'));
});

Then(
  'the sitemap named in the robots file lists at least {int} entry/entries',
  async ({ request, world }, minimum: number) => {
    const sitemapUrl = world.robotsFile?.match(/^Sitemap:\s*(\S+)\s*$/m)?.[1] ?? '';
    expect(new URL(sitemapUrl).origin).toBe(env.baseUrl);

    const response = await request.get(sitemapUrl);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('xml');
    const entries = (await response.text()).match(/<loc>[^<]+<\/loc>/g) ?? [];
    expect(entries.length).toBeGreaterThanOrEqual(minimum);
  },
);
