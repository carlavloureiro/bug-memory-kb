import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
export const UI_ROOT = resolve(scriptsDir, '..');
export const REPO_ROOT = resolve(UI_ROOT, '..');
export const BUGS_DIR = resolve(REPO_ROOT, 'content', 'bugs');
export const EMBEDDINGS_INDEX_PATH = resolve(
  UI_ROOT,
  'public',
  'data',
  'embeddings.json',
);
