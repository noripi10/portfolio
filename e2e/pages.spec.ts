import { test, expect } from '@playwright/test';

test.describe('index page', () => {
  test('displays main content', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/H\.S/i);
    const name = page.getByRole('heading', { level: 1, name: 'Hironori Sugiyama' });
    await expect(name).toBeVisible();
    await expect(name).toHaveText('Hironori Sugiyama');
    await expect(page.getByText('Gifu, Japan')).toBeVisible();
    await expect(page.getByText('Frontend Developer')).toBeVisible();
    await expect(page.getByRole('img', { name: "Hironori Sugiyama's avatar" })).toBeVisible();
  });

  test('places the photo below the bio when resized to a 625px mobile viewport', async ({ page }) => {
    await page.goto('/');
    const photo = page.getByRole('img', { name: 'Looking out over the ocean from a balcony' });
    const bio = page.getByText('On the side, I build small apps that make everyday tasks a little easier.');
    await expect(photo).toBeVisible();

    await page.setViewportSize({ width: 625, height: 1000 });
    await expect
      .poll(async () => {
        const photoTop = await photo.evaluate((el) => el.getBoundingClientRect().top);
        const bioBottom = await bio.evaluate((el) => el.getBoundingClientRect().bottom);
        return photoTop - bioBottom;
      })
      .toBeGreaterThanOrEqual(0);
  });
});

test.describe('blog page', () => {
  test('displays blog heading', async ({ page }) => {
    await page.goto('/blog');
    // page heading (nth(1) skips the nav link)
    await expect(page.getByText('Blog').nth(1)).toBeVisible();
  });
});

test.describe('development page', () => {
  test('displays development heading', async ({ page }) => {
    await page.goto('/development');
    // page heading (nth(1) skips the nav link)
    await expect(page.getByText('Development').nth(1)).toBeVisible();
  });
});

test.describe('navigation', () => {
  test('404 page is handled', async ({ page }) => {
    const response = await page.goto('/non-existent-page');
    // static export serves index.html for unknown routes or returns 404
    expect([200, 404]).toContain(response?.status());
  });
});
