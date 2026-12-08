import type { Locator, Page } from '@playwright/test';

/** Controls shared by the sign-in, sign-up and password reset pages. */
export class AuthPage {
  constructor(private readonly page: Page) {}

  // "Password" also appears in the label of the show/hide button, hence the exact match.
  field(label: string): Locator {
    return this.page.getByLabel(label, { exact: true });
  }

  button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  tab(name: string): Locator {
    return this.page.getByRole('tab', { name, exact: true });
  }

  checkbox(name: string): Locator {
    return this.page.getByRole('checkbox', { name });
  }

  /** Used by the session setup only. Scenarios never submit this form. */
  async signIn(email: string, password: string): Promise<void> {
    await this.field('Email').fill(email);
    await this.field('Password').fill(password);
    await this.button('Sign in').click();
  }
}
