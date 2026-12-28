import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import {
  SEARCH_CONFIG,
  type EmbeddingEntry,
  type EmbeddingsIndex,
  type ModelPrefixes,
} from '../src/search/config.ts';
import { extractIndexableTextFromMarkdown } from '../src/search/preprocessing.ts';

export type EmbedBatchFn = (texts: string[]) => Promise<number[][]>;

export interface GenerateOptions {
  bugsDir: string;
  indexPath: string;
  embed: EmbedBatchFn;
  model?: string;
  dimensions?: number;
  preprocessingVersion?: string;
  prefixes?: ModelPrefixes;
  vectorPrecision?: number;
}

export interface GenerateResult {
  updated: string[];
  removed: string[];
  unchanged: string[];
  total: number;
}

export interface CheckOptions {
  bugsDir: string;
  indexPath: string;
  model?: string;
  dimensions?: number;
  preprocessingVersion?: string;
  prefixes?: ModelPrefixes;
}

export interface CheckResult {
  ok: boolean;
  errors: string[];
}

function roundVector(vector: number[], precision: number): number[] {
  const factor = 10 ** precision;
  return vector.map((value) => Math.round(value * factor) / factor);
}

export function computeContentHash(indexableText: string): string {
  return createHash('sha256').update(indexableText, 'utf8').digest('hex').slice(0, 16);
}

export function readBugNotes(
  bugsDir: string,
): Array<{ id: string; indexableText: string; hash: string }> {
  if (!existsSync(bugsDir)) return [];

  const files = readdirSync(bugsDir)
    .filter((file) => file.endsWith('.md'))
    .sort((a, b) => a.localeCompare(b));

  return files.map((fileName) => {
    const id = fileName.replace(/\.md$/, '');
    const raw = readFileSync(join(bugsDir, fileName), 'utf8');
    const indexableText = extractIndexableTextFromMarkdown(raw, id);
    return {
      id,
      indexableText,
      hash: computeContentHash(indexableText),
    };
  });
}

function readExistingIndex(indexPath: string): EmbeddingsIndex | null {
  if (!existsSync(indexPath)) return null;
  const raw = readFileSync(indexPath, 'utf8');
  return JSON.parse(raw) as EmbeddingsIndex;
}

function serializeEmbeddingsIndex(index: EmbeddingsIndex): string {
  const sortedIds = Object.keys(index.items).sort((a, b) => a.localeCompare(b));
  const itemLines = sortedIds.map(
    (id) => `    ${JSON.stringify(id)}: ${JSON.stringify(index.items[id])}`,
  );

  return [
    '{',
    `  "model": ${JSON.stringify(index.model)},`,
    `  "dimensions": ${index.dimensions},`,
    `  "preprocessingVersion": ${JSON.stringify(index.preprocessingVersion)},`,
    `  "prefixes": ${JSON.stringify(index.prefixes)},`,
    '  "items": {',
    itemLines.join(',\n'),
    '  }',
    '}',
    '',
  ].join('\n');
}

export async function generateEmbeddingsIndex(
  options: GenerateOptions,
): Promise<GenerateResult> {
  const model = options.model ?? SEARCH_CONFIG.model;
  const dimensions = options.dimensions ?? SEARCH_CONFIG.dimensions;
  const preprocessingVersion =
    options.preprocessingVersion ?? SEARCH_CONFIG.preprocessingVersion;
  const prefixes = options.prefixes ?? SEARCH_CONFIG.prefixes;
  const vectorPrecision = options.vectorPrecision ?? SEARCH_CONFIG.vectorPrecision;

  const notes = readBugNotes(options.bugsDir);
  const existing = readExistingIndex(options.indexPath);

  const headerMatches =
    existing !== null &&
    existing.model === model &&
    existing.dimensions === dimensions &&
    existing.preprocessingVersion === preprocessingVersion &&
    existing.prefixes?.query === prefixes.query &&
    existing.prefixes?.passage === prefixes.passage;

  const existingItems = headerMatches ? existing.items : {};

  const toEmbed: Array<{ id: string; hash: string; input: string }> = [];
  const nextItems: Record<string, EmbeddingEntry> = {};
  const unchanged: string[] = [];
  const updated: string[] = [];

  for (const note of notes) {
    const prev = existingItems[note.id];
    if (prev && prev.hash === note.hash && prev.vector.length === dimensions) {
      nextItems[note.id] = prev;
      unchanged.push(note.id);
    } else {
      toEmbed.push({
        id: note.id,
        hash: note.hash,
        input: `${prefixes.passage}${note.indexableText}`,
      });
      updated.push(note.id);
    }
  }

  if (toEmbed.length > 0) {
    const vectors = await options.embed(toEmbed.map((item) => item.input));
    if (vectors.length !== toEmbed.length) {
      throw new Error(
        `Embedder returned ${vectors.length} vectors for ${toEmbed.length} inputs`,
      );
    }
    toEmbed.forEach((item, idx) => {
      const vec = vectors[idx];
      if (vec.length !== dimensions) {
        throw new Error(
          `Vector dimension mismatch for ${item.id}: expected ${dimensions}, got ${vec.length}`,
        );
      }
      nextItems[item.id] = {
        hash: item.hash,
        vector: roundVector(vec, vectorPrecision),
      };
    });
  }

  const noteIdSet = new Set(notes.map((note) => note.id));
  const removed = Object.keys(existing?.items ?? {})
    .filter((id) => !noteIdSet.has(id))
    .sort((a, b) => a.localeCompare(b));

  const nextIndex: EmbeddingsIndex = {
    model,
    dimensions,
    preprocessingVersion,
    prefixes,
    items: nextItems,
  };

  mkdirSync(dirname(options.indexPath), { recursive: true });
  writeFileSync(options.indexPath, serializeEmbeddingsIndex(nextIndex), 'utf8');

  return {
    updated,
    removed,
    unchanged,
    total: notes.length,
  };
}

export function checkEmbeddingsIndex(options: CheckOptions): CheckResult {
  const model = options.model ?? SEARCH_CONFIG.model;
  const dimensions = options.dimensions ?? SEARCH_CONFIG.dimensions;
  const preprocessingVersion =
    options.preprocessingVersion ?? SEARCH_CONFIG.preprocessingVersion;
  const prefixes = options.prefixes ?? SEARCH_CONFIG.prefixes;

  const existing = readExistingIndex(options.indexPath);
  if (!existing) {
    return {
      ok: false,
      errors: [`Índice de embeddings não encontrado em ${options.indexPath}`],
    };
  }

  const errors: string[] = [];

  if (existing.model !== model) {
    errors.push(`Modelo divergente: esperado "${model}", encontrado "${existing.model}"`);
  }
  if (existing.dimensions !== dimensions) {
    errors.push(
      `Dimensão divergente: esperado ${dimensions}, encontrado ${existing.dimensions}`,
    );
  }
  if (existing.preprocessingVersion !== preprocessingVersion) {
    errors.push(
      `Versão de pré-processamento divergente: esperado "${preprocessingVersion}", encontrado "${existing.preprocessingVersion}"`,
    );
  }
  if (
    existing.prefixes?.query !== prefixes.query ||
    existing.prefixes?.passage !== prefixes.passage
  ) {
    errors.push('Prefixos query/passage divergentes da configuração ativa');
  }

  const notes = readBugNotes(options.bugsDir);
  const noteIds = new Set(notes.map((note) => note.id));

  for (const note of notes) {
    const entry = existing.items?.[note.id];
    if (!entry) {
      errors.push(`Bug sem vetor no índice: ${note.id}`);
      continue;
    }
    if (entry.hash !== note.hash) {
      errors.push(`Hash desatualizado para o bug: ${note.id}`);
    }
    if (!Array.isArray(entry.vector) || entry.vector.length !== dimensions) {
      errors.push(
        `Vetor inválido para o bug ${note.id}: esperado tamanho ${dimensions}`,
      );
    }
  }

  for (const indexedId of Object.keys(existing.items ?? {})) {
    if (!noteIds.has(indexedId)) {
      errors.push(`Vetor órfão para bug removido: ${indexedId}`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
  };
}
