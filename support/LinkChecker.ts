import type { APIRequestContext } from '@playwright/test';

export type LinkResult = {
  path: string;
  status: number;
};

export class LinkChecker {
  constructor(private readonly request: APIRequestContext) {}

  /** Requests the paths one at a time to keep the load on the site low. */
  async check(paths: string[]): Promise<LinkResult[]> {
    const results: LinkResult[] = [];
    for (const path of paths) {
      const response = await this.request.get(path);
      results.push({ path, status: response.status() });
      await response.dispose();
    }
    return results;
  }
}
