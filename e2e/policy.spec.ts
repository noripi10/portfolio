import { test, expect } from '@playwright/test';

test.describe('app policy pages', () => {
  test('displays privacy policy', async ({ page }) => {
    await page.goto('/development/hashima-bus/privacy');
    await expect(page).toHaveTitle('プライバシーポリシー | はしまバス | H.S');
    await expect(page.getByRole('heading', { level: 1, name: 'プライバシーポリシー' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: '取得する情報と利用目的' })).toBeVisible();
    await expect(page.getByRole('link', { name: '利用規約' })).toHaveAttribute(
      'href',
      '/development/hashima-bus/terms'
    );
  });

  // Google Play に登録する、アカウント削除の案内先
  test('explains how to delete a nurie-maker account', async ({ page }) => {
    await page.goto('/development/nurie-maker/privacy');
    await expect(page.getByRole('heading', { level: 2, name: '4. アカウントの削除' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 3, name: '削除されるデータ' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'support@noripi10.dev' }).first()).toHaveAttribute(
      'href',
      'mailto:support@noripi10.dev'
    );
  });

  test('displays terms of use', async ({ page }) => {
    await page.goto('/development/memoris/terms');
    await expect(page).toHaveTitle('利用規約 | メモリス | H.S');
    await expect(page.getByRole('heading', { level: 2, name: '第4条（禁止事項）' })).toBeVisible();
  });

  for (const [app, appName] of [
    ['my-quiz', 'my クイズ'],
    ['geotask', 'GeoTask'],
    ['weatheris', 'ウェザリス'],
  ]) {
    test(`displays generic terms of use for ${app}`, async ({ page }) => {
      await page.goto(`/development/${app}/terms`);
      await expect(page).toHaveTitle(`利用規約 | ${appName} | H.S`);
      await expect(page.getByRole('heading', { level: 2, name: '免責事項' })).toBeVisible();
      await expect(page.getByRole('link', { name: 'プライバシーポリシー' }).first()).toHaveAttribute(
        'href',
        `/development/${app}/privacy`
      );
    });
  }

  test('links to policies from development page', async ({ page }) => {
    await page.goto('/development');
    await page.locator('a[href="/development/nurie-maker/terms"]').click();
    await expect(page).toHaveURL(/\/development\/nurie-maker\/terms$/);
    await expect(page.getByRole('heading', { level: 1, name: '利用規約' })).toBeVisible();
  });
});
