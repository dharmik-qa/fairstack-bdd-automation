# fairstack-bdd-automation

Behaviour-driven end-to-end tests for the public website of [FairStack](https://fairstack.ai),
written in Gherkin and run with [Playwright Test](https://playwright.dev) through
[playwright-bdd](https://vitalets.github.io/playwright-bdd/).

The suite exercises the pages a signed-out visitor can see, and those scenarios are read-only:
they never sign up, sign in, submit a form, start a generation or pay for anything. A small set
of signed-in scenarios is included but stays switched off until test credentials are supplied.

## Table of contents

- [What the suite covers](#what-the-suite-covers)
- [How it works](#how-it-works)
- [A feature and the steps behind it](#a-feature-and-the-steps-behind-it)
- [Tag strategy](#tag-strategy)
- [Getting started](#getting-started)
- [Running the tests](#running-the-tests)
- [Reports](#reports)
- [Configuration](#configuration)
- [Read-only safeguards](#read-only-safeguards)
- [Signed-in scenarios](#signed-in-scenarios)
- [Folder layout](#folder-layout)
- [Conventions](#conventions)
- [Continuous integration](#continuous-integration)
- [Licence](#licence)

## What the suite covers

| Area           | Feature file                                    | What is checked                                                                                               |
| -------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Home page      | `features/navigation/home-page.feature`         | Landmarks, single main heading, header links, the sign-up call to action                                      |
| Header         | `features/navigation/header-navigation.feature` | Header links open their pages from the home page and from a marketing page, product menus reveal their links  |
| Footer         | `features/navigation/footer-navigation.feature` | Company, legal and social links, every public footer link answers without a 4xx or 5xx, the not-found page    |
| Mobile         | `features/navigation/mobile-navigation.feature` | Collapsed menu and its toggle on both header variants, no horizontal scrolling, sign-in form on a phone       |
| Pricing        | `features/pricing/pricing.feature`              | Sign-up call to action, per-model price table, cost calculator arithmetic, FAQ disclosure                     |
| Catalogue      | `features/catalogue/model-catalogue.feature`    | Counts in the heading and category shortcuts match the cards listed, search filter, model page                |
| Authentication | `features/authentication/sign-in-page.feature`  | Sign-in fields and controls, password reveal toggle, tab switch, password reset request form                  |
| Authentication | `features/authentication/sign-up-page.feature`  | Sign-up fields and controls, redirect of a signed-out visitor from the app to sign-up                         |
| Legal          | `features/legal/legal-pages.feature`            | Terms, privacy policy and acceptable use policy: heading, date line, numbered sections, footer links          |
| SEO            | `features/seo/metadata.feature`                 | Title, description, canonical link, Open Graph and Twitter tags, structured data, robots file and sitemap     |
| Accessibility  | `features/accessibility/accessibility.feature`  | axe scan (WCAG 2.1 A and AA) of key pages, skip link for keyboard users                                       |
| Signed-in app  | `features/app/signed-in-session.feature`        | Optional: a saved session can open app pages without being sent back to sign-in (skipped without credentials) |

That is 38 scenarios for the public site (35 on desktop Chromium, 3 on the mobile project),
counting each row of a Scenario Outline, plus 4 optional signed-in scenarios.

Two notes on what is deliberately not asserted:

- The accessibility gate is "no violations of critical impact" on the home, model catalogue and
  sign-in pages. The pricing page is held to a set of naming rules instead, because its
  calculator sliders have no label and axe rates that as critical. The full axe result of every
  scan is attached to the report, so the remaining findings stay visible.
- Marketing copy is not compared word for word. Assertions prefer roles, labels, landmarks,
  addresses and relationships between values on the page (for example, the calculator total
  equals the sum of its lines).

## How it works

1. Behaviour is described in `features/**/*.feature` using Gherkin.
2. `bddgen` (from playwright-bdd) turns every feature file into a Playwright spec file under
   `.features-gen/`. That folder is build output and is not committed.
3. Playwright Test runs those specs. Each Gherkin step is matched to a step definition in
   `steps/*.steps.ts`.
4. Step definitions stay thin. They delegate to small helper classes in `support/pages/` and
   share state through fixtures defined in `support/fixtures.ts`.

The npm scripts always run `bddgen` before `playwright test`, so the specs never go stale.

## A feature and the steps behind it

A scenario from `features/pricing/pricing.feature`:

```gherkin
@regression
Feature: Pricing

  Background:
    Given a visitor is on the "pricing" page

  Scenario: The cost calculator keeps its total in step with the sliders
    Then the calculator total equals the sum of its line totals
    When the visitor sets the "images" slider to its minimum
    Then the "images" line total is "$0.00"
    And the calculator total equals the sum of its line totals
```

The steps that back it, from `steps/navigation.steps.ts` and `steps/pricing.steps.ts`:

```ts
Given('a visitor is on the {string} page', async ({ site, world }, pageName: string) => {
  world.response = await site.openPage(pageName);
  expect(world.response?.status(), `status of the ${pageName} page`).toBeLessThan(400);
});

When(
  'the visitor sets the {string} slider to its minimum',
  async ({ page, pricingPage }, name: string) => {
    const slider = pricingPage.slider(name);
    await slider.focus();
    await page.keyboard.press('Home');
    await expect(slider).toHaveValue((await slider.getAttribute('min')) ?? '0');
  },
);

Then('the calculator total equals the sum of its line totals', async ({ pricingPage }) => {
  await expect(async () => {
    expect(await pricingPage.total()).toBeCloseTo(await pricingPage.sumOfLineTotals(), 2);
  }).toPass({ timeout: 5_000 });
});

Then(
  'the {string} line total is {string}',
  async ({ pricingPage }, name: string, amount: string) => {
    await expect(pricingPage.lineTotal(name)).toHaveText(amount);
  },
);
```

`site`, `pricingPage` and `world` are fixtures. `pricingPage` is an instance of
`support/pages/PricingPage.ts`, which knows where the calculator lives on the page:

```ts
slider(name: string): Locator {
  return this.calculator.locator(`#calc-${name}`);
}

async total(): Promise<number> {
  return parseDollars(await this.calculatorTotal.innerText());
}
```

## Tag strategy

Tags are set on a feature or on a single scenario and can be combined on the command line.

| Tag           | Meaning                                                                                | Where it runs                                |
| ------------- | -------------------------------------------------------------------------------------- | -------------------------------------------- |
| `@smoke`      | Quick health check: a few scenarios per area                                           | `chromium`, and `mobile` when also `@mobile` |
| `@regression` | The complete public suite                                                              | `chromium`, and `mobile` when also `@mobile` |
| `@mobile`     | Behaviour that only exists on a phone-sized screen                                     | `mobile` project only (Pixel 7 profile)      |
| `@seo`        | Search and sharing metadata                                                            | `chromium`                                   |
| `@a11y`       | Accessibility scans and keyboard access                                                | `chromium`                                   |
| `@auth`       | Needs a signed-in session; skipped unless `E2E_EMAIL` and `E2E_PASSWORD` are set       | `chromium-auth` project only                 |
| `@writes`     | Reserved for scenarios that create or change data; skipped on production in every case | Only with `ALLOW_WRITES=true` off production |

## Getting started

Requirements: Node.js 20 or newer.

```bash
npm install
npx playwright install chromium
cp .env.example .env   # optional, the defaults target https://fairstack.ai
```

## Running the tests

| Command                   | What it runs                                           |
| ------------------------- | ------------------------------------------------------ |
| `npm test`                | Everything: desktop Chromium and the mobile project    |
| `npm run test:chromium`   | Desktop Chromium only                                  |
| `npm run test:mobile`     | The `@mobile` scenarios on the mobile project          |
| `npm run test:smoke`      | Scenarios tagged `@smoke`                              |
| `npm run test:regression` | Scenarios tagged `@regression`                         |
| `npm run test:seo`        | Scenarios tagged `@seo`                                |
| `npm run test:a11y`       | Scenarios tagged `@a11y`                               |
| `npm run test:auth`       | The signed-in scenarios (needs credentials, see below) |
| `npm run test:headed`     | Desktop Chromium with a visible browser window         |
| `npm run test:list`       | Lists every scenario without running anything          |

Any other tag expression works with `--grep`, as long as `bddgen` has run first:

```bash
npx bddgen && npx playwright test --grep "@seo|@a11y"
npx bddgen && npx playwright test --project=chromium --grep @smoke --grep-invert @a11y
npx bddgen && npx playwright test features/pricing
```

Other useful scripts: `npm run lint`, `npm run lint:fix`, `npm run typecheck`.

## Reports

Every run writes three reports. None of them is committed.

| Report          | Location                       | Open with                         |
| --------------- | ------------------------------ | --------------------------------- |
| Playwright HTML | `playwright-report/index.html` | `npm run report`                  |
| Cucumber HTML   | `cucumber-report/index.html`   | Any browser                       |
| Cucumber JSON   | `cucumber-report/report.json`  | Any tool that reads Cucumber JSON |

A failed scenario also leaves a screenshot, a trace and the address it ended on in
`test-results/`. Accessibility scenarios attach the full axe result as `axe-results.json`.

## Configuration

Settings are read from the environment, or from a `.env` file in the project root.

| Variable          | Default                | Purpose                                                                  |
| ----------------- | ---------------------- | ------------------------------------------------------------------------ |
| `BASE_URL`        | `https://fairstack.ai` | Site under test                                                          |
| `E2E_EMAIL`       | empty                  | Test account email for the `@auth` scenarios                             |
| `E2E_PASSWORD`    | empty                  | Test account password for the `@auth` scenarios                          |
| `ALLOW_WRITES`    | `false`                | Lets `@writes` scenarios run, and only when `BASE_URL` is not production |
| `BLOCK_ANALYTICS` | `true`                 | Stops analytics, advertising and error-reporting beacons during a run    |

The run is deliberately gentle on the live site: three workers, no retries locally and one
retry on CI.

## Read-only safeguards

- No scenario types into or submits the sign-in, sign-up, password reset, support or prompt
  forms. Form pages are only inspected.
- For every signed-out scenario, any request to the site that is not a `GET`, `HEAD` or
  `OPTIONS` is aborted in the browser and noted on the test as a `blocked write` annotation.
  A step added by mistake therefore cannot change anything on the server.
- Requests to third-party analytics, advertising and error-reporting hosts are blocked, so test
  traffic does not show up in the site's statistics.
- Footer links are checked one request at a time, and links to other sites are compared by
  address only, never requested.
- If a cookie banner is ever introduced, a hook declines optional cookies.

## Signed-in scenarios

The `@auth` scenarios are optional. With `E2E_EMAIL` and `E2E_PASSWORD` set, the `auth-setup`
project signs in once through the sign-in form and saves the session to `.auth/user.json`;
the `chromium-auth` project then reuses that session. Without both variables the setup and
every `@auth` scenario are reported as skipped.

Use a dedicated test account. The saved session file and `.env` are ignored by version control.

These scenarios only read app pages. Anything that would create or change data must be tagged
`@writes`, which keeps it from running against production.

## Folder layout

```text
fairstack-bdd-automation/
├── .github/workflows/bdd.yml   CI: lint, typecheck, list scenarios; live run on demand
├── features/                   Gherkin feature files, one folder per area
│   ├── accessibility/
│   ├── app/                    Signed-in scenarios (@auth)
│   ├── authentication/
│   ├── catalogue/
│   ├── legal/
│   ├── navigation/
│   ├── pricing/
│   └── seo/
├── steps/                      Step definitions (*.steps.ts)
├── support/
│   ├── pages/                  Helper classes the steps delegate to
│   ├── auth.setup.ts           Signs in once and saves the session for @auth scenarios
│   ├── env.ts                  Environment configuration (BASE_URL, credentials, flags)
│   ├── fixtures.ts             Fixtures: helpers, scenario state, request guards
│   ├── hooks.ts                Before and After hooks
│   ├── LinkChecker.ts          Sequential status check for a list of paths
│   ├── parameterTypes.ts       Custom Gherkin parameter type for page regions
│   ├── routes.ts               Page names used in features, mapped to paths
│   └── text.ts                 Small text helper
├── .env.example
├── eslint.config.mjs
├── playwright.config.ts        Projects, reporters and the BDD configuration
└── tsconfig.json
```

Folders written by a run (`.features-gen/`, `test-results/`, `playwright-report/`,
`cucumber-report/`) are listed in `.gitignore`.

## Conventions

- Gherkin is written in the third person and describes behaviour, not clicks:
  `Given a visitor is on the "pricing" page`, `When the visitor opens the mobile menu`,
  `Then the footer shows the following links:`.
- Steps are parameterised (`{string}`, `{int}`, and `{region}` for header, footer, main content
  or page) so that one definition serves many scenarios.
- Feature files are kebab-case, step files end in `.steps.ts`, helper classes live in
  PascalCase files.
- Locators prefer roles, labels and landmarks. Test ids and element ids are used only where the
  page offers no accessible name, and the helper says why.
- TypeScript is formatted with Prettier (two spaces, single quotes, semicolons, trailing commas,
  100 columns) and linted with ESLint and typescript-eslint.

To add a page to the `Given a visitor is on the "…" page` step, add its name and path to
`support/routes.ts`.

## Continuous integration

`.github/workflows/bdd.yml` has two jobs:

- On every push and pull request: install, lint, typecheck, `npx bddgen` and
  `npx playwright test --list`. `bddgen` fails when a step has no definition, so this proves
  that every feature file is runnable without touching the live site.
- On manual dispatch: the live suite on Chromium, with the Playwright HTML report and the
  Cucumber report uploaded as artifacts.

## Licence

[MIT](LICENSE)
