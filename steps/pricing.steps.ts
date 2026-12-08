import { expect } from '@playwright/test';
import type { DataTable } from 'playwright-bdd';
import { Then, When } from '../support/fixtures';

When(
  'the visitor sets the {string} slider to its minimum',
  async ({ page, pricingPage }, name: string) => {
    const slider = pricingPage.slider(name);
    await slider.focus();
    await page.keyboard.press('Home');
    await expect(slider).toHaveValue((await slider.getAttribute('min')) ?? '0');
  },
);

When('the visitor expands question {int} in the FAQ', async ({ pricingPage }, position: number) => {
  await pricingPage.faqItem(position).locator('summary').click();
});

Then(
  'the price table lists at least {int} model(s) under each media type:',
  async ({ pricingPage }, minimum: number, table: DataTable) => {
    for (const [category] of table.raw()) {
      await expect(
        pricingPage.priceEntries(category).nth(minimum - 1),
        `model ${minimum} under ${category}`,
      ).toBeVisible();
    }
  },
);

Then('every model in the price table shows a dollar price', async ({ pricingPage }) => {
  const entries = await pricingPage.allPriceEntries.allInnerTexts();
  expect(entries.length).toBeGreaterThan(0);
  for (const entry of entries) {
    expect(entry).toMatch(/\$\d+(\.\d+)?/);
  }
});

Then('the calculator total equals the sum of its line totals', async ({ pricingPage }) => {
  await expect(async () => {
    expect(await pricingPage.total()).toBeCloseTo(await pricingPage.sumOfLineTotals(), 2);
  }).toPass({ timeout: 5_000 });
});

Then(
  'the {string} line total is {string}',
  async ({ pricingPage }, name: string, amount: string) => {
    await expect(pricingPage.lineTotal(name)).toHaveText(amount);
  },
);

Then('the FAQ lists at least {int} questions', async ({ pricingPage }, minimum: number) => {
  await expect.poll(() => pricingPage.faqItems.count()).toBeGreaterThanOrEqual(minimum);
});

Then('question {int} in the FAQ is collapsed', async ({ pricingPage }, position: number) => {
  await expect(pricingPage.faqItem(position)).toHaveJSProperty('open', false);
  await expect(pricingPage.faqItem(position).locator('p')).toBeHidden();
});

Then('question {int} in the FAQ shows its answer', async ({ pricingPage }, position: number) => {
  await expect(pricingPage.faqItem(position)).toHaveJSProperty('open', true);
  await expect(pricingPage.faqItem(position).locator('p')).toBeVisible();
  await expect(pricingPage.faqItem(position).locator('p')).not.toBeEmpty();
});
