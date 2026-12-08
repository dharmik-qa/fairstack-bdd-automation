import { defineParameterType } from 'playwright-bdd';
import type { Region } from './pages/SitePage';

// Lets steps name a part of the page without quotes: "the header", "the main content".
defineParameterType({
  name: 'region',
  regexp: /header|footer|main content|page/,
  transformer: (value: string) => value as Region,
});
