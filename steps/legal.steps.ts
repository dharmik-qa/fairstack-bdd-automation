import { expect } from '@playwright/test';
import { Then } from '../support/fixtures';
import { escapeRegExp } from '../support/text';

Then('the document has at least {int} numbered sections', async ({ site }, minimum: number) => {
  const sections = site
    .region('main content')
    .getByRole('heading', { level: 2 })
    .filter({ hasText: /^\s*\d+\.\s+\S/ });
  await expect.poll(() => sections.count()).toBeGreaterThanOrEqual(minimum);
});

Then('the document shows a(n) {string} line', async ({ site }, label: string) => {
  const dateLine = site
    .region('main content')
    .getByText(new RegExp(`^\\s*${escapeRegExp(label)}:\\s*\\S`));
  await expect(dateLine).toBeVisible();
});
