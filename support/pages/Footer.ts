import type { Locator, Page } from '@playwright/test';

export class Footer {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('contentinfo');
  }

  /**
   * Unique same-site link paths in the footer, leaving out the signed-in app area, which
   * only answers with a redirect to sign-up for a visitor.
   */
  async publicPaths(): Promise<string[]> {
    const hrefs = await this.root
      .getByRole('link')
      .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));

    const paths = hrefs
      .filter((href) => href.startsWith('/') && !href.startsWith('//'))
      .map((href) => href.split(/[?#]/)[0])
      .filter((path) => path !== '/app' && !path.startsWith('/app/'));

    return [...new Set(paths)];
  }
}
