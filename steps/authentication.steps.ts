import { expect } from '@playwright/test';
import { Then, When } from '../support/fixtures';

When('the visitor presses the {string} button', async ({ authPage }, name: string) => {
  await authPage.button(name).click();
});

When('the visitor selects the {string} tab', async ({ authPage }, name: string) => {
  await authPage.tab(name).click();
});

Then('the {string} field is displayed', async ({ authPage }, label: string) => {
  await expect(authPage.field(label)).toBeVisible();
  await expect(authPage.field(label)).toBeEditable();
});

Then('the {string} field is empty', async ({ authPage }, label: string) => {
  await expect(authPage.field(label)).toHaveValue('');
});

Then('the {string} field is masked', async ({ authPage }, label: string) => {
  await expect(authPage.field(label)).toHaveAttribute('type', 'password');
});

Then('the {string} field is readable', async ({ authPage }, label: string) => {
  await expect(authPage.field(label)).toHaveAttribute('type', 'text');
});

Then('the {string} button is displayed', async ({ authPage }, name: string) => {
  await expect(authPage.button(name)).toBeVisible();
});

Then('the {string} tab is selected', async ({ authPage }, name: string) => {
  await expect(authPage.tab(name)).toHaveAttribute('aria-selected', 'true');
});

Then('the {string} checkbox is not ticked', async ({ authPage }, name: string) => {
  await expect(authPage.checkbox(name)).toBeVisible();
  await expect(authPage.checkbox(name)).not.toBeChecked();
});
