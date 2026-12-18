const { test, expect } = require('@playwright/test');

for (const width of [390, 1280]) {
  test(`public home and login have no horizontal overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route('**/api/v1/public/tournaments**', (route) =>
      route.fulfill({ json: { items: [] } }),
    );
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Play. Compete. Win.' }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await page.goto('/login');
    await expect(page.getByLabel('Email')).toBeVisible();
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
  });
}
