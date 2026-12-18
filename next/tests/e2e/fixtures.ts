import { test as base, expect } from '@playwright/test';
export const test = base.extend<{ isolatedNetwork: void }>({
  isolatedNetwork: [async ({ context }, use) => {
    const unexpected: string[] = [];
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (!['http:', 'https:'].includes(url.protocol) || ['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname)) return route.continue();
      if (url.hostname.endsWith('.supabase.co') || route.request().method() !== 'GET') unexpected.push(url.origin);
      return route.abort('blockedbyclient');
    });
    await use();
    expect(unexpected, 'The app must not contact hosted APIs during E2E').toEqual([]);
  }, { auto: true }],
});
export { expect };
