import { defineConfig, devices } from '@playwright/test';

const APP = 'http://localhost:3456';

export default defineConfig({
  testDir: './e2e',
  forbidOnly: !!process.env.CI,
  use: {
    ...devices['Desktop Firefox'],
    baseURL: APP,
    // The PWA worker would otherwise answer requests before the tests can stub them.
    serviceWorkers: 'block',
    trace: 'retain-on-failure'
  },
  webServer: [
    { command: 'node e2e/fake-tmdb.mjs', port: 4567 },
    {
      command: 'npm run build && node .output/server/index.mjs',
      url: APP,
      timeout: 180_000,
      env: { PORT: '3456', NUXT_TMDB_API_BASE_URL: 'http://localhost:4567', NUXT_TMDB_API_KEY: 'fake' }
    }
  ]
});
