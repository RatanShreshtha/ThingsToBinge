import { expect, test as base } from '@playwright/test';

// Every test gets a stubbed location lookup, no TMDB images, and fails on uncaught page errors.
const test = base.extend<{ country: string }>({
  country: 'IN',
  page: async ({ page, country }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.route('https://ipapi.co/**', (route) =>
      route.fulfill({ json: { country, languages: `en-${country}` } })
    );
    await page.route('https://image.tmdb.org/**', (route) => route.abort());

    await use(page);

    expect(errors).toEqual([]);
  }
});

const heading = (name: string) => ({ name, exact: true });

test('browses from home to a TV suggestion', async ({ page }) => {
  await page.goto('/');
  await page.locator('a.button', { hasText: 'TV' }).click();
  await expect(page.getByRole('heading', heading('tv genres'))).toBeVisible();

  await page.getByRole('link', { name: 'Sci-Fi & Fantasy' }).click();

  await expect(page.getByRole('heading', heading('Sci-Fi & Fantasy tv'))).toBeVisible();
  await expect(page.getByRole('article')).toContainText('Dark');
  await expect(page.getByRole('article')).toContainText('Release Date: 01 December, 2017');
  await expect(page.getByRole('article')).toContainText('Cast: Louis Hofmann');
  await expect(page.getByRole('article')).toContainText('Netflix');
  await expect(page.getByRole('article')).not.toContainText('Budget');
});

test('opens a movie suggestion from its URL', async ({ page }) => {
  await page.goto('/suggestion/Science%20Fiction/movie');

  await expect(page.getByRole('article')).toContainText('The Matrix');
  await expect(page.getByRole('article')).toContainText('Budget: $63,000,000');
});

test('refresh asks for another suggestion', async ({ page }) => {
  await page.goto('/suggestion/Science%20Fiction/tv');
  await expect(page.getByRole('article')).toContainText('Dark');

  const again = page.waitForRequest(/\/api\/suggestion\//);
  await page.getByRole('link', { name: 'Refresh' }).click();

  await again;
  await expect(page.getByRole('article')).toContainText('Dark');
});

test('shares a link to the suggested title', async ({ page, baseURL }) => {
  await page.addInitScript(() => {
    window.open = (url) => {
      document.body.dataset.shared = String(url);
      return null;
    };
  });
  await page.goto('/suggestion/Science%20Fiction/tv');
  await page.getByRole('link', { name: 'Share' }).click();

  const modal = page.locator('.modal.is-active');
  await modal.locator('.fa-facebook').click();
  await expect(page.locator('body')).toHaveAttribute(
    'data-shared',
    new RegExp(encodeURIComponent(`${baseURL}/share/tv/42`))
  );

  await modal.getByRole('button', { name: 'close' }).click();
  await expect(modal).toHaveCount(0);
});

test('shows a shared title', async ({ page }) => {
  await page.goto('/share/movie/603');

  await expect(page.getByRole('heading', heading('Shared To You'))).toBeVisible();
  await expect(page.getByRole('article')).toContainText('The Matrix');
});

test.describe('viewer in Germany', () => {
  test.use({ country: 'DE' });

  test('sees German watch providers', async ({ page }) => {
    await page.goto('/share/tv/42');

    await expect(page.getByRole('article')).toContainText('WOW');
    await expect(page.getByRole('article')).not.toContainText('Netflix');
  });
});

test('falls back to the default region when the location lookup is down', async ({ page }) => {
  await page.route('https://ipapi.co/**', (route) => route.abort());
  await page.goto('/share/tv/42');

  await expect(page.getByRole('article')).toContainText('Netflix');
});

test('shows an error when genres fail to load while browsing', async ({ page }) => {
  await page.route('**/api/genres/tv', (route) => route.fulfill({ status: 502 }));
  await page.goto('/');
  await page.locator('a.button', { hasText: 'TV' }).click();

  await expect(page.getByRole('heading', heading('Could not load genres'))).toBeVisible();
});

test('shows an error for a title that does not exist', async ({ page }) => {
  await page.goto('/share/tv/999');

  await expect(page.getByRole('heading', heading('Could not load this title'))).toBeVisible();

  await page.getByRole('button', { name: 'Home' }).click();
  await expect(page.getByRole('heading', heading('ThingsToBinge'))).toBeVisible();
});

for (const path of ['/genres/books', '/suggestion/Nope/tv', '/share/books/42']) {
  test(`shows the 404 page for ${path}`, async ({ page }) => {
    await page.goto(path);

    await expect(page.getByRole('heading', heading(`Page Not Found: ${path}`))).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(0);
  });
}

test('the API rejects unknown types, genres and ids', async ({ request }) => {
  for (const path of ['/api/genres/books', '/api/suggestion/Nope/tv', '/api/content/tv/abc']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test('a shared link has a preview, and credits the data sources', async ({ page, request }) => {
  const html = await (await request.get('/share/movie/603')).text();
  expect(html).toContain('<meta property="og:title" content="The Matrix">');

  await page.goto('/share/tv/42');
  await expect(page.getByRole('article')).toContainText('Data by JustWatch');
  await expect(page.getByText('not endorsed, certified, or otherwise approved by TMDB')).toBeVisible();
});

test('the mobile menu closes after navigating', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 800 });
  await page.goto('/');
  await page.getByRole('button', { name: 'menu' }).click();
  await page.getByRole('navigation').getByRole('link', { name: 'About' }).click();

  await expect(page.getByRole('heading', heading('ThingsToBinge'))).toBeVisible();
  await expect(page.locator('.navbar-menu')).not.toHaveClass(/is-active/);
});
