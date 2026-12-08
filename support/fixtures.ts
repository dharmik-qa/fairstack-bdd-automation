import './parameterTypes';
import type { Response } from '@playwright/test';
import { test as base, createBdd } from 'playwright-bdd';
import { env } from './env';
import type { LinkResult } from './LinkChecker';
import { LinkChecker } from './LinkChecker';
import type { AxeResults } from './pages/AccessibilityScanner';
import { AccessibilityScanner } from './pages/AccessibilityScanner';
import { AuthPage } from './pages/AuthPage';
import { Footer } from './pages/Footer';
import { HeaderNav } from './pages/HeaderNav';
import { ModelCataloguePage } from './pages/ModelCataloguePage';
import { PricingPage } from './pages/PricingPage';
import { SeoInspector } from './pages/SeoInspector';
import { SitePage } from './pages/SitePage';

/** State one step leaves behind for the steps that follow it in the same scenario. */
export type World = {
  response: Response | null;
  linkResults: LinkResult[];
  axeResults?: AxeResults;
  robotsFile?: string;
  modelCount?: number;
  modelName?: string;
  modelPath?: string;
};

type Fixtures = {
  world: World;
  site: SitePage;
  header: HeaderNav;
  footer: Footer;
  pricingPage: PricingPage;
  catalogue: ModelCataloguePage;
  authPage: AuthPage;
  seo: SeoInspector;
  accessibility: AccessibilityScanner;
  linkChecker: LinkChecker;
};

const ANALYTICS_HOSTS =
  /(^|\.)(posthog\.com|sentry\.io|cloudflareinsights\.com|licdn\.com|linkedin\.com|oribi\.io|ads-twitter\.com|twitter\.com|t\.co)$/;

const READ_METHODS = ['GET', 'HEAD', 'OPTIONS'];

export const test = base.extend<Fixtures>({
  context: async ({ context }, use, testInfo) => {
    // Keep test traffic out of the site's analytics, advertising and error reporting.
    if (env.blockAnalytics) {
      await context.route(
        (url) => ANALYTICS_HOSTS.test(url.hostname),
        (route) => route.abort(),
      );
    }
    // Signed-out scenarios are read-only: nothing they do may reach the server as a write.
    if (!testInfo.tags.includes('@auth')) {
      await context.route(
        (url) => url.origin === env.baseUrl,
        async (route) => {
          const request = route.request();
          if (READ_METHODS.includes(request.method())) {
            await route.fallback();
          } else {
            testInfo.annotations.push({
              type: 'blocked write',
              description: `${request.method()} ${new URL(request.url()).pathname}`,
            });
            await route.abort('blockedbyclient');
          }
        },
      );
    }
    await use(context);
  },

  // eslint-disable-next-line no-empty-pattern
  world: async ({}, use) => {
    await use({ response: null, linkResults: [] });
  },

  site: async ({ page }, use) => {
    await use(new SitePage(page));
  },
  header: async ({ page }, use) => {
    await use(new HeaderNav(page));
  },
  footer: async ({ page }, use) => {
    await use(new Footer(page));
  },
  pricingPage: async ({ page }, use) => {
    await use(new PricingPage(page));
  },
  catalogue: async ({ page }, use) => {
    await use(new ModelCataloguePage(page));
  },
  authPage: async ({ page }, use) => {
    await use(new AuthPage(page));
  },
  seo: async ({ page }, use) => {
    await use(new SeoInspector(page));
  },
  accessibility: async ({ page }, use) => {
    await use(new AccessibilityScanner(page));
  },
  linkChecker: async ({ request }, use) => {
    await use(new LinkChecker(request));
  },
});

export const { Given, When, Then, Before, After } = createBdd(test);
