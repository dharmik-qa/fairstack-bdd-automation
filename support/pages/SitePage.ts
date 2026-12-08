import type { Locator, Page, Response } from '@playwright/test';
import { pathFor } from '../routes';

export type Region = 'header' | 'footer' | 'main content' | 'page';

type LandmarkRole = 'navigation' | 'main' | 'contentinfo';

/** Behaviour shared by every page of the site: opening addresses and locating its regions. */
export class SitePage {
  constructor(private readonly page: Page) {}

  async open(path: string): Promise<Response | null> {
    return this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async openPage(pageName: string): Promise<Response | null> {
    return this.open(pathFor(pageName));
  }

  get mainHeading(): Locator {
    return this.page.getByRole('heading', { level: 1 });
  }

  landmark(role: string, name?: string): Locator {
    return this.page.getByRole(role as LandmarkRole, name ? { name, exact: true } : undefined);
  }

  region(region: Region): Locator {
    switch (region) {
      case 'header':
        return this.page.getByRole('navigation', { name: 'Main navigation' });
      case 'footer':
        return this.page.getByRole('contentinfo');
      case 'main content':
        // Some marketing pages nest a second main element; the outer one holds everything.
        return this.page.getByRole('main').first();
      case 'page':
        return this.page.locator('body');
    }
  }

  /** Footers repeat a few links, so the first one with the given name is used. */
  link(region: Region, name: string): Locator {
    return this.region(region).getByRole('link', { name, exact: true }).first();
  }

  currentPath(): string {
    return new URL(this.page.url()).pathname;
  }

  async scrollsHorizontally(): Promise<boolean> {
    return this.page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
  }
}
