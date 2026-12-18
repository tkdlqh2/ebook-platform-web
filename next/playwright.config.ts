import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';
if (existsSync('.env.e2e.local')) process.loadEnvFile('.env.e2e.local');
const api = process.env.E2E_SUPABASE_URL || 'http://127.0.0.1:54321';
const parsed = new URL(api);
if (parsed.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname))
  throw new Error('E2E_SUPABASE_URL must be a disposable loopback Supabase instance.');
const key = process.env.E2E_SUPABASE_ANON_KEY;
if (!key) throw new Error('Set E2E_SUPABASE_ANON_KEY from the local Supabase status; hosted keys are not needed.');
export default defineConfig({
  testDir: './tests/e2e', fullyParallel: false, workers: 1, retries: 0,
  timeout: 45000, expect: { timeout: 15000 }, forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: 'http://127.0.0.1:4386', trace: 'retain-on-failure', browserName: 'chromium', headless: true },
  webServer: { command: "node node_modules/next/dist/bin/next dev --hostname 127.0.0.1 --port 4386 --webpack", url: 'http://127.0.0.1:4386/', timeout: 600000, reuseExistingServer: false,
    env: { NEXT_PUBLIC_SUPABASE_URL: api, NEXT_PUBLIC_SUPABASE_ANON_KEY: key, NEXT_PUBLIC_SUPABASE_KEY: key, NEXT_TELEMETRY_DISABLED: '1' } },
});
