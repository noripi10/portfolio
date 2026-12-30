import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

import type { Catalog, Showcase } from '../src/constants/development/catalog';

import { listProjects } from './projects';

export async function prepareCatalog(root: string, mode: 'development' | 'production') {
  const output = path.join(root, '.generated', mode);
  const files = path.join(output, 'public');
  const catalog: Catalog = { projects: [], showcases: {}, policies: {} };
  const entries = listProjects(root);

  // 前回公開していた画像も含め、モードごとにコピー元を作り直す。
  rmSync(files, { recursive: true, force: true });
  mkdirSync(files, { recursive: true });
  cpSync(path.join(root, 'public'), files, { recursive: true });

  for (const { project, directory } of entries) {
    const { slug, status, name: appName, contactApp } = project;
    if (existsSync(path.join(root, 'public', 'images', slug))) {
      throw new Error(`${slug}: アプリ画像は public から原稿フォルダの images に移してください`);
    }
    if (status === 'draft' && mode !== 'development') continue;

    const showcase: Showcase = JSON.parse(readFileSync(path.join(directory, 'showcase.json'), 'utf8'));
    if (!showcase.screens?.length) throw new Error(`${slug}: 紹介する画面がありません`);
    catalog.projects.push(status === 'published' ? project : { ...project, stores: {} });
    catalog.showcases[slug] = showcase;
    const policyFile = path.join(directory, 'policies.ts');
    if (existsSync(policyFile)) {
      const { privacy, terms } = await import(pathToFileURL(policyFile).href);
      catalog.policies[slug] = { appName, contactApp, status, privacy, terms };
    }

    // 使用中のアイコンと画面だけを含め、未使用の画像や他の原稿はコピーしない。
    const destination = path.join(files, 'images', slug);
    mkdirSync(destination, { recursive: true });
    const icon = path.basename(project.url);
    if (project.url !== `/images/${slug}/${icon}`) throw new Error(`${slug}: アイコンのパスが不正です`);
    for (const image of [icon, ...showcase.screens.map((screen) => screen.image)]) {
      if (!/^[a-zA-Z0-9_-]+\.(png|webp|jpe?g)$/.test(image)) throw new Error(`${slug}: 画像名が不正です`);
      cpSync(path.join(directory, 'images', image), path.join(destination, image));
    }
  }

  writeFileSync(path.join(output, 'catalog.json'), JSON.stringify(catalog));
  const contacts = entries
    .filter(({ project }) => project.status !== 'draft')
    .map(({ project }) => ({ value: project.contactApp, label: project.name }));
  contacts.push({ value: 'other', label: 'その他' });
  writeFileSync(path.join(root, '.generated', 'contacts.json'), JSON.stringify(contacts));
  return catalog;
}

if (import.meta.main) {
  const mode = process.argv[2];
  if (mode !== 'development' && mode !== 'production') throw new Error('環境を指定してください');
  await prepareCatalog(process.cwd(), mode);
}
