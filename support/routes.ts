/** Page names used in the feature files, mapped to the path each one lives at. */
const pagePaths: Record<string, string> = {
  home: '/',
  pricing: '/pricing',
  models: '/models',
  'sign-in': '/login',
  'sign-up': '/register',
  terms: '/terms',
  privacy: '/privacy',
  'acceptable use': '/acceptable-use',
};

export function pathFor(pageName: string): string {
  const path = pagePaths[pageName];
  if (path === undefined) {
    const known = Object.keys(pagePaths).join(', ');
    throw new Error(`Unknown page "${pageName}". Known pages: ${known}`);
  }
  return path;
}
