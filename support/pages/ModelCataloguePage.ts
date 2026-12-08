import type { Locator, Page } from '@playwright/test';

export type CategoryCount = {
  category: string;
  advertised: number;
  listed: number;
};

export class ModelCataloguePage {
  readonly heading: Locator;
  readonly search: Locator;
  readonly cards: Locator;
  readonly categoryLinks: Locator;

  constructor(page: Page) {
    const main = page.getByRole('main');
    this.heading = page.getByRole('heading', { level: 1 });
    this.search = main.getByRole('searchbox');
    this.cards = main.locator('a[href^="/models/"]');
    this.categoryLinks = main.locator('a[href^="#"]');
  }

  get visibleCards(): Locator {
    return this.cards.filter({ visible: true });
  }

  /** The model name sits between the badge row and the description of a card. */
  cardName(card: Locator): Locator {
    return card.locator(':scope > div').nth(1);
  }

  async visibleNames(): Promise<string[]> {
    const names = await this.cardName(this.visibleCards).allInnerTexts();
    return names.map((name) => name.trim());
  }

  async headingCount(): Promise<number> {
    const match = (await this.heading.innerText()).match(/\d+/);
    return match ? Number(match[0]) : Number.NaN;
  }

  /** Compares the count on each category shortcut with the cards in the section it jumps to. */
  async categoryCounts(): Promise<CategoryCount[]> {
    return this.categoryLinks.evaluateAll((links) =>
      links.map((link) => {
        const sectionId = (link.getAttribute('href') ?? '').slice(1);
        const section = document.getElementById(sectionId);
        return {
          category: sectionId,
          advertised: Number(link.querySelector('span')?.textContent?.trim()),
          listed: section ? section.querySelectorAll('a[href^="/models/"]').length : -1,
        };
      }),
    );
  }
}
