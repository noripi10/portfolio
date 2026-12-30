import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { listProjects, statuses } from './projects';

export function setStatus(root: string, slug: string, next: string) {
  const status = statuses.find((status) => status === next);
  if (!slug || !status) throw new Error('bun run app:status <slug> <draft|published|archived>');

  const entry = listProjects(root).find(({ project }) => project.slug === slug);
  if (!entry) throw new Error(`アプリが見つかりません: ${slug}`);

  const target = path.join(root, 'content', status === 'draft' ? 'local' : 'apps', slug);
  const move = target !== entry.directory;
  if (move && existsSync(target)) throw new Error(`移動先がすでに存在します: ${target}`);
  if (move) mkdirSync(path.dirname(target), { recursive: true });

  const file = path.join(entry.directory, 'project.json');
  const before = readFileSync(file, 'utf8');
  const after = before.replace(/("status"\s*:\s*")[^"]*"/, `$1${status}"`);
  if (JSON.parse(after).status !== status) throw new Error(`${file} の status を変更できません`);
  if (before !== after) writeFileSync(file, after);
  if (move) {
    try {
      renameSync(entry.directory, target);
    } catch (error) {
      writeFileSync(file, before);
      throw error;
    }
  }
  return target;
}

if (import.meta.main) {
  const [, , slug, status] = process.argv;
  const directory = setStatus(process.cwd(), slug, status);
  console.log(`${slug} → ${status} (${directory})`);
  console.log('内容を反映するには開発サーバーを再起動するか、サイトを再ビルドしてください。');
}
