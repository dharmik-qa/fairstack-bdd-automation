import type { Locator, Page } from '@playwright/test';

export function parseDollars(text: string): number {
  const match = text.replace(/,/g, '').match(/\$(\d+(?:\.\d+)?)/);
  if (!match) {
    throw new Error(`No dollar amount found in "${text}"`);
  }
  return Number(match[1]);
}

export class PricingPage {
  readonly priceTable: Locator;
  readonly calculator: Locator;
  readonly calculatorTotal: Locator;
  readonly faqItems: Locator;

  constructor(page: Page) {
    this.priceTable = page.getByTestId('pricing-table');
    this.calculator = page.getByTestId('cost-calculator');
    this.calculatorTotal = this.calculator.locator('#calc-total');
    this.faqItems = page.getByRole('main').first().locator('details');
  }

  /** Models listed under one media type of the price table. */
  priceEntries(category: string): Locator {
    return this.priceTable
      .getByText(category, { exact: true })
      .locator('xpath=..')
      .locator('[data-catalog-entry]');
  }

  get allPriceEntries(): Locator {
    return this.priceTable.locator('[data-catalog-entry]');
  }

  // The sliders have no accessible name, so they are addressed by their id suffix.
  slider(name: string): Locator {
    return this.calculator.locator(`#calc-${name}`);
  }

  lineTotal(name: string): Locator {
    return this.calculator.locator(`#calc-${name}-total`);
  }

  async sumOfLineTotals(): Promise<number> {
    const ids = await this.calculator
      .getByRole('slider')
      .evaluateAll((sliders) => sliders.map((slider) => slider.id));
    let sum = 0;
    for (const id of ids) {
      sum += parseDollars(await this.calculator.locator(`#${id}-total`).innerText());
    }
    return sum;
  }

  async total(): Promise<number> {
    return parseDollars(await this.calculatorTotal.innerText());
  }

  faqItem(position: number): Locator {
    return this.faqItems.nth(position - 1);
  }
}
