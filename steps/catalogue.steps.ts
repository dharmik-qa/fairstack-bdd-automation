import { expect } from '@playwright/test';
import { Then, When } from '../support/fixtures';

When(
  'the visitor searches the catalogue for {string}',
  async ({ catalogue, world }, term: string) => {
    world.modelCount = await catalogue.visibleCards.count();
    await catalogue.search.fill(term);
  },
);

When('the visitor clears the catalogue search', async ({ catalogue }) => {
  await catalogue.search.clear();
});

When('the visitor opens the first model in the catalogue', async ({ catalogue, world }) => {
  const card = catalogue.cards.first();
  world.modelName = (await catalogue.cardName(card).innerText()).trim();
  world.modelPath = (await card.getAttribute('href')) ?? undefined;
  await card.click();
});

Then('the catalogue lists at least {int} models', async ({ catalogue }, minimum: number) => {
  await expect.poll(() => catalogue.cards.count()).toBeGreaterThanOrEqual(minimum);
});

Then('the number in the page heading equals the number of listed models', async ({ catalogue }) => {
  expect(await catalogue.headingCount()).toBe(await catalogue.cards.count());
});

Then('every category shortcut shows the number of models in its section', async ({ catalogue }) => {
  const counts = await catalogue.categoryCounts();
  expect(counts.length).toBeGreaterThan(0);
  for (const { category, advertised, listed } of counts) {
    expect(listed, `models listed in the "${category}" section`).toBe(advertised);
  }
  const advertisedTotal = counts.reduce((sum, { advertised }) => sum + advertised, 0);
  expect(advertisedTotal).toBe(await catalogue.cards.count());
});

Then('every listed model name contains {string}', async ({ catalogue }, term: string) => {
  await expect(async () => {
    const names = await catalogue.visibleNames();
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(name.toLowerCase()).toContain(term.toLowerCase());
    }
  }).toPass({ timeout: 5_000 });
});

Then('fewer models are listed than before the search', async ({ catalogue, world }) => {
  expect(await catalogue.visibleCards.count()).toBeLessThan(world.modelCount ?? 0);
});

Then('all models are listed again', async ({ catalogue, world }) => {
  await expect(catalogue.visibleCards).toHaveCount(world.modelCount ?? -1);
});

Then('the model page is headed with the name of that model', async ({ page, site, world }) => {
  await expect(page).toHaveURL((url) => url.pathname === world.modelPath);
  await expect(site.mainHeading).toHaveText(world.modelName ?? '');
});

Then('the model page shows a price per generation', async ({ site }) => {
  const price = site.region('main content').getByText(/\$\d+(\.\d+)?\s*\/\s*[a-z]/i);
  await expect(price.first()).toBeVisible();
});

Then('the model page offers a link to try the model after signing up', async ({ site, world }) => {
  const tryLink = site.link('main content', `Try ${world.modelName}`);
  await expect(tryLink).toBeVisible();
  await expect(tryLink).toHaveAttribute('href', /^\/register\?/);
});
