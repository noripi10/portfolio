import { test, expect } from '@playwright/test';
import { existsSync, readFileSync } from 'node:fs';
import type { Showcase } from '../src/constants/development/catalog';
import path from 'node:path';
import { listProjects } from '../scripts/projects';

const entries = listProjects(process.cwd());
const projects = entries.map(({ project }) => project).filter(({ status }) => status !== 'draft');
const hasPolicies = new Set(
  entries.filter(({ directory }) => existsSync(path.join(directory, 'policies.ts'))).map(({ project }) => project.slug)
);

for (const { slug, name, stores, status, contactApp } of projects) {
  test(`${name}の紹介ページで画面を切り替えて問い合わせに進める`, async ({ page }) => {
    await page.route('https://**/*', (route) => route.abort());
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/development');
    const path = `/development/${slug}`;
    const link = page.locator(`a[href="${path}"]`);
    const card = page.locator('.card').filter({ has: link });
    const archived = status === 'archived';
    await expect(link).toHaveAccessibleName(archived ? '紹介を見る' : '使い方を見る');
    await expect(card.getByText('アーカイブ', { exact: true })).toHaveCount(archived ? 1 : 0);
    await expect(card.locator('.app-stores a')).toHaveCount(archived ? 0 : Object.keys(stores).length);
    await card.locator('.card-image').evaluate((image: HTMLImageElement) => image.decode());
    await link.click();
    const article = page.getByRole('article');
    await expect(article.getByRole('heading', { name, level: 1, exact: true })).toBeVisible();
    await expect(article.getByText('アーカイブ', { exact: true })).toHaveCount(archived ? 1 : 0);

    const storeLinks = article.locator('.app-stores a');
    const urls = status === 'published' ? Object.values(stores) : [];
    await expect(storeLinks).toHaveCount(urls.length);
    for (const href of urls) {
      await expect(article.locator(`a[href="${href}"]`)).toHaveAttribute('rel', /noopener/);
    }

    const buttons = article.getByRole('button');
    const image = article.locator('figure img');
    const sources = new Set<string>();
    const count = await buttons.count();
    expect(count).toBeGreaterThanOrEqual(2);
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i);
      await button.click();
      await expect(button).toHaveAttribute('aria-pressed', 'true');
      await expect(article.locator('figcaption')).toContainText(await button.innerText());
      await expect(image).toHaveAttribute('alt', /.+/);
      await image.evaluate((el: HTMLImageElement) => el.decode());
      sources.add((await image.getAttribute('src'))!);
    }
    expect(sources.size).toBe(count);
    expect(await article.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);

    await article.getByRole('link', { name: 'お問い合わせ' }).click();
    await expect(page.locator('select[name=app]')).toHaveValue(contactApp);
  });
}

test('画面を切り替えた後も画面幅を変えた後も選択背景がボタンに重なる', async ({ page }) => {
  await page.route('https://**/*', (route) => route.abort());
  await page.goto('/development/geotask');
  const steps = page.getByRole('group', { name: 'GeoTaskの画面を切り替え' });
  const selected = steps.getByRole('button', { pressed: true });
  const expectAligned = () =>
    expect
      .poll(() =>
        selected.evaluate((button) => {
          const group = button.parentElement!;
          const origin = group.getBoundingClientRect();
          const rect = button.getBoundingClientRect();
          const background = getComputedStyle(group, '::after');
          return Math.max(
            Math.abs(parseFloat(background.left) - (rect.left - origin.left)),
            Math.abs(parseFloat(background.top) - (rect.top - origin.top)),
            Math.abs(parseFloat(background.width) - rect.width),
            Math.abs(parseFloat(background.height) - rect.height)
          );
        })
      )
      .toBeLessThan(1);

  await expectAligned();
  const last = steps.getByRole('button').last();
  await last.click();
  await expect(last).toHaveAttribute('aria-pressed', 'true');
  await expectAligned();
  await page.setViewportSize({ width: 375, height: 812 });
  await expectAligned();
  const first = steps.getByRole('button').first();
  await first.press('Enter');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expectAligned();
});

test('全アプリの紹介ページと関連リンクを静的HTMLから読み取れる', async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: test.info().project.use.baseURL });
  try {
    for (const { slug, name, url } of projects) {
      const path = `/development/${slug}`;
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { name, level: 1, exact: true })).toBeVisible();
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        `https://www.noripi10.dev${url}`
      );
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://www.noripi10.dev${path}`);
      for (const kind of ['terms', 'privacy']) {
        const link = page.locator(`a[href="${path}/${kind}"]`);
        await expect(link).toHaveCount(hasPolicies.has(slug) ? 1 : 0);
      }
    }
  } finally {
    await page.close();
  }
});

test('一覧と問い合わせには公開・アーカイブの作品だけを表示する', async ({ page }) => {
  await page.goto('/development');
  await expect(page.locator('.card-title')).toHaveText(projects.map(({ name }) => name));
  await page.goto('/contact');
  await expect(page.locator('select[name=app] option')).toHaveText([...projects.map(({ name }) => name), 'その他']);
});

for (const { project, directory } of entries.filter(({ project }) => project.status === 'draft')) {
  test(`下書きの静的ページ・画像・本文は公開されない（${project.slug}）`, async ({ page, request }) => {
    const root = `/development/${project.slug}`;
    const showcase: Showcase = JSON.parse(readFileSync(path.join(directory, 'showcase.json'), 'utf8'));
    const images = showcase.screens.map(({ image }) => `/images/${project.slug}/${image}`);
    for (const url of [root, `${root}/privacy`, `${root}/terms`, project.url, ...images]) {
      expect((await request.get(url)).status(), url).toBe(404);
    }
    await page.goto('/development');
    const scripts = await page
      .locator('script[src^="/_expo/"]')
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute('src')!));
    expect(scripts.length).toBeGreaterThan(0);
    for (const url of scripts) {
      const response = await request.get(url);
      expect(response.ok()).toBe(true);
      const body = await response.text();
      for (const text of [root, project.url, project.description, showcase.intro, ...images]) {
        expect(body.includes(text), `下書きの情報が ${url} に含まれています`).toBe(false);
      }
    }
  });
}
