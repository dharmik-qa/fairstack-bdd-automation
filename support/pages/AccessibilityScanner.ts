import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export type AxeResults = Awaited<ReturnType<AxeBuilder['analyze']>>;

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export class AccessibilityScanner {
  constructor(private readonly page: Page) {}

  async scan(): Promise<AxeResults> {
    return new AxeBuilder({ page: this.page }).withTags(WCAG_TAGS).analyze();
  }
}
