import type { Locator, Page } from '@playwright/test';
import { escapeRegExp } from '../text';

export class HeaderNav {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Main navigation' });
  }

  /** Product menus are native disclosure widgets, so the summary element is the trigger. */
  menuTrigger(name: string): Locator {
    return this.root
      .locator('summary')
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) });
  }

  /**
   * The home page toggles its menu with a button; the marketing pages use a label bound to
   * a hidden checkbox. Both carry the same accessible label, so one locator serves both.
   */
  get mobileMenuToggle(): Locator {
    return this.root.locator('[aria-label="Toggle menu"]');
  }
}
