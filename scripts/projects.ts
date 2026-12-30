import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import type { Project, Status } from '../src/constants/development/catalog';

export const statuses: Status[] = ['draft', 'published', 'archived'];

export function listProjects(root: string) {
  const entries: { directory: string; project: Project }[] = [];
  const slugs = new Set<string>();
  const contacts = new Set(['other']);
  for (const group of ['apps', 'local']) {
    const base = path.join(root, 'content', group);
    if (!existsSync(base)) continue;

    for (const folder of readdirSync(base, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;

      const directory = path.join(base, folder.name);
      const project: Project = JSON.parse(readFileSync(path.join(directory, 'project.json'), 'utf8'));
      const { slug, status, contactApp } = project;

      if (slug !== folder.name || !/^[a-z0-9][a-z0-9-]*$/.test(slug) || slugs.has(slug)) {
        throw new Error(`アプリのフォルダ名と slug、重複を確認してください: ${directory}`);
      }
      if (!statuses.includes(status)) throw new Error(`${slug}: status は draft / published / archived のいずれかです`);
      if (!contactApp || contacts.has(contactApp)) throw new Error(`${slug}: 問い合わせ先のキーが不正です`);
      slugs.add(slug);
      contacts.add(contactApp);
      entries.push({ directory, project });
    }
  }
  return entries.sort((a, b) => a.project.order - b.project.order || a.project.slug.localeCompare(b.project.slug));
}
