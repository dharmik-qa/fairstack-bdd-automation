import type { Locator, Page } from '@playwright/test';

type StructuredDataItem = Record<string, unknown>;

export class SeoInspector {
  readonly canonical: Locator;

  constructor(private readonly page: Page) {
    this.canonical = page.locator('head link[rel="canonical"]');
  }

  meta(name: string): Locator {
    return this.page.locator(`head meta[name="${name}"]`);
  }

  openGraph(property: string): Locator {
    return this.page.locator(`head meta[property="og:${property}"]`);
  }

  /** Every JSON-LD item on the page, with top-level arrays flattened. */
  async structuredData(): Promise<StructuredDataItem[]> {
    const blocks = await this.page.locator('script[type="application/ld+json"]').allTextContents();
    return blocks.flatMap((block) => {
      const parsed: unknown = JSON.parse(block);
      return (Array.isArray(parsed) ? parsed : [parsed]) as StructuredDataItem[];
    });
  }
}
