/// <reference types="bun-types" />
import { afterEach, beforeEach, expect, test } from 'bun:test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

import { setStatus } from './app-status';
import { prepareCatalog } from './prepare-catalog';
import { createTestDraft, draft as fixture } from './test-draft';

let root: string;
const { slug } = fixture;
const generated = (mode: string) => path.join(root, '.generated', mode);
const picture = (mode: string) => path.join(generated(mode), 'public', fixture.url);
const contacts = () => JSON.parse(readFileSync(path.join(root, '.generated/contacts.json'), 'utf8'));

beforeEach(() => {
  root = mkdtempSync(path.join(tmpdir(), 'portfolio-catalog-'));
  mkdirSync(path.join(root, 'public'));
  createTestDraft(root);
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

test('下書きの本文・規約・画像は開発用だけに含め、公開APIにも登録しない', async () => {
  const dev = await prepareCatalog(root, 'development');
  const prod = await prepareCatalog(root, 'production');
  expect(dev.projects[0].stores).toEqual({});
  expect(dev.policies[slug].terms).toBe('private terms');
  expect(existsSync(picture('development'))).toBe(true);
  expect(existsSync(path.join(path.dirname(picture('development')), 'unused.png'))).toBe(false);
  expect(prod).toEqual({ projects: [], showcases: {}, policies: {} });
  expect(contacts()).toEqual([{ value: 'other', label: 'その他' }]);
  expect(existsSync(path.dirname(picture('production')))).toBe(false);
});

test('公開、アーカイブ、下書きへの変更でリンクと古い画像も切り替わる', async () => {
  const dir = setStatus(root, slug, 'published');
  expect(dir).toBe(path.join(root, 'content/apps', slug));
  const published = await prepareCatalog(root, 'production');
  expect(published.projects[0].stores).toEqual(fixture.stores);
  expect(contacts()[0].value).toBe(fixture.contactApp);
  expect(existsSync(picture('production'))).toBe(true);
  setStatus(root, slug, 'archived');
  const archived = await prepareCatalog(root, 'production');
  expect(archived.projects[0].stores).toEqual({});
  expect(archived.policies[slug].status).toBe('archived');
  expect(existsSync(picture('production'))).toBe(true);
  setStatus(root, slug, 'draft');
  await prepareCatalog(root, 'production');
  expect(existsSync(picture('production'))).toBe(false);
  expect(readFileSync(path.join(generated('production'), 'catalog.json'), 'utf8')).not.toContain(slug);
  expect(contacts()).toHaveLength(1);
});

test('不明な公開状態や public 直下のアプリ画像はビルドを止める', async () => {
  expect(() => setStatus(root, slug, 'typo')).toThrow();
  mkdirSync(path.join(root, 'public/images', slug), { recursive: true });
  await expect(prepareCatalog(root, 'production')).rejects.toThrow('public');
  writeFileSync(path.join(root, 'content/local', slug, 'project.json'), JSON.stringify({ ...fixture, status: 'typo' }));
  await expect(prepareCatalog(root, 'production')).rejects.toThrow('status');
});
