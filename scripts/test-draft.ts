import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type { Project, Showcase } from '../src/constants/development/catalog';

export const draft = {
  slug: 'preview-only',
  name: '非公開のテスト作品',
  description: 'CI_PRIVATE_DESCRIPTION',
  status: 'draft',
  order: 1,
  contactApp: 'preview-contact',
  url: '/images/preview-only/icon.png',
  stores: { ios: 'https://example.com/app' },
  technology: [],
} satisfies Project;

const showcase = {
  title: '非公開テスト',
  headline: ['非公開', 'テスト'],
  intro: 'CI_PRIVATE_INTRO',
  format: 'phone',
  detailTitle: 'テスト',
  paragraphs: [],
  screens: [{ label: '見本', image: 'screen.webp', alt: '見本の画面', description: 'CI_PRIVATE_SCREEN' }],
} satisfies Showcase;

// Git 管理外の実際の下書きがない CI でも、公開ビルドからの除外を検証する。
export function createTestDraft(root: string) {
  const local = path.join(root, 'content/local');
  const dir = path.join(local, draft.slug);
  mkdirSync(local, { recursive: true });
  mkdirSync(dir);
  mkdirSync(path.join(dir, 'images'));
  writeFileSync(path.join(dir, 'project.json'), JSON.stringify(draft));
  writeFileSync(path.join(dir, 'showcase.json'), JSON.stringify(showcase));
  writeFileSync(
    path.join(dir, 'policies.ts'),
    "export const privacy='private text';export const terms='private terms';"
  );
  for (const name of ['icon.png', 'screen.webp', 'unused.png']) {
    writeFileSync(path.join(dir, 'images', name), `CI_PRIVATE_IMAGE_${name}`);
  }
}

if (import.meta.main) createTestDraft(process.cwd());
