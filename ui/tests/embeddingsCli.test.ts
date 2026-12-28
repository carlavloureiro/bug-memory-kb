import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  checkEmbeddingsIndex,
  generateEmbeddingsIndex,
} from '../scripts/embeddingsCli.ts';

const tempDirs: string[] = [];

function createTempWorkspace(): { bugsDir: string; indexPath: string } {
  const root = mkdtempSync(join(tmpdir(), 'bug-kb-test-'));
  tempDirs.push(root);
  const bugsDir = join(root, 'bugs');
  mkdirSync(bugsDir, { recursive: true });
  return { bugsDir, indexPath: join(root, 'embeddings.json') };
}

function fakeEmbedder(calls: string[][]) {
  return async (texts: string[]): Promise<number[][]> => {
    calls.push(texts);
    return texts.map((text) => [
      Number((text.length / 100).toFixed(7)),
      0.1234567,
      -0.9876543,
    ]);
  };
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) rmSync(dir, { recursive: true, force: true });
  }
});

describe('embeddings incremental CLI seam', () => {
  it('generates sorted single-line-per-bug index with stripped titulo + Sintoma, prefixes, and rounded vectors', async () => {
    const { bugsDir, indexPath } = createTempWorkspace();

    writeFileSync(
      join(bugsDir, '2026-12-03-z-bug.md'),
      `---
titulo: Botão **não** salva
data: 2026-12-03
---

## Sintoma

Ao clicar em **Salvar**, nada muda na [[tela-inicial]].
- Item com *itálico* e \`codigo\`.

## Contexto

SEGREDO_CONTEXTO_NAO_INDEXAR

## Causa raiz

SEGREDO_CAUSA_NAO_INDEXAR
`,
      'utf8',
    );

    writeFileSync(
      join(bugsDir, '2026-11-26-a-bug.md'),
      `---
titulo: Dashboard em branco
data: 2026-11-26
---

## Sintoma

Tela fica vazia ao voltar no navegador.

## Solução

SEGREDO_SOLUCAO_NAO_INDEXAR
`,
      'utf8',
    );

    const embedCalls: string[][] = [];
    const result = await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder(embedCalls),
      dimensions: 3,
    });

    expect(result.updated).toEqual([
      '2026-11-26-a-bug',
      '2026-12-03-z-bug',
    ]);
    expect(result.removed).toEqual([]);

    expect(embedCalls).toHaveLength(1);
    expect(embedCalls[0][0]).toBe(
      'passage: Dashboard em branco\n\nTela fica vazia ao voltar no navegador.',
    );
    expect(embedCalls[0][1]).toBe(
      'passage: Botão não salva\n\nAo clicar em Salvar, nada muda na tela-inicial. Item com itálico e codigo.',
    );
    expect(embedCalls[0][1]).not.toContain('SEGREDO_');

    const rawJson = readFileSync(indexPath, 'utf8');
    const parsed = JSON.parse(rawJson);

    expect(parsed.model).toBe('Xenova/multilingual-e5-small');
    expect(parsed.dimensions).toBe(3);
    expect(parsed.preprocessingVersion).toBe('v1');
    expect(parsed.prefixes).toEqual({
      query: 'query: ',
      passage: 'passage: ',
    });
    expect(Object.keys(parsed.items)).toEqual([
      '2026-11-26-a-bug',
      '2026-12-03-z-bug',
    ]);
    expect(parsed.items['2026-11-26-a-bug'].vector[1]).toBe(0.12346);
    expect(parsed.items['2026-11-26-a-bug'].vector[2]).toBe(-0.98765);

    const itemLines = rawJson
      .split('\n')
      .filter((line) => line.trim().startsWith('"2026-'));
    expect(itemLines).toHaveLength(2);
  });

  it('updates incrementally by hash and removes deleted bugs without re-embedding unchanged ones', async () => {
    const { bugsDir, indexPath } = createTempWorkspace();
    const bugAPath = join(bugsDir, '2026-11-26-a-bug.md');
    const bugBPath = join(bugsDir, '2026-12-02-b-bug.md');

    writeFileSync(
      bugAPath,
      '---\ntitulo: Bug A\n---\n\n## Sintoma\n\nSintoma A.\n\n## Contexto\n\nCtx A.\n',
      'utf8',
    );
    writeFileSync(
      bugBPath,
      '---\ntitulo: Bug B\n---\n\n## Sintoma\n\nSintoma B.\n',
      'utf8',
    );

    const firstCalls: string[][] = [];
    await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder(firstCalls),
      dimensions: 3,
    });
    expect(firstCalls).toHaveLength(1);
    const snapshotBefore = readFileSync(indexPath, 'utf8');

    // Re-run without changes or with only Contexto changed -> 0 embed calls
    writeFileSync(
      bugAPath,
      '---\ntitulo: Bug A\n---\n\n## Sintoma\n\nSintoma A.\n\n## Contexto\n\nNovo contexto ignorado.\n',
      'utf8',
    );
    const noOpCalls: string[][] = [];
    const noOpResult = await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder(noOpCalls),
      dimensions: 3,
    });
    expect(noOpCalls).toHaveLength(0);
    expect(noOpResult.updated).toEqual([]);
    expect(readFileSync(indexPath, 'utf8')).toBe(snapshotBefore);

    // Edit Sintoma of Bug A -> embeds ONLY Bug A
    writeFileSync(
      bugAPath,
      '---\ntitulo: Bug A\n---\n\n## Sintoma\n\nSintoma A atualizado.\n',
      'utf8',
    );
    const editCalls: string[][] = [];
    const editResult = await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder(editCalls),
      dimensions: 3,
    });
    expect(editCalls).toEqual([['passage: Bug A\n\nSintoma A atualizado.']]);
    expect(editResult.updated).toEqual(['2026-11-26-a-bug']);
    expect(editResult.unchanged).toEqual(['2026-12-02-b-bug']);

    // Delete Bug B -> removes Bug B with 0 embed calls
    rmSync(bugBPath);
    const deleteCalls: string[][] = [];
    const deleteResult = await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder(deleteCalls),
      dimensions: 3,
    });
    expect(deleteCalls).toHaveLength(0);
    expect(deleteResult.removed).toEqual(['2026-12-02-b-bug']);
    const parsedAfterDelete = JSON.parse(readFileSync(indexPath, 'utf8'));
    expect(Object.keys(parsedAfterDelete.items)).toEqual(['2026-11-26-a-bug']);
  });

  it('checkEmbeddingsIndex passes when synced and fails on missing, orphan, outdated hash, or header mismatch', async () => {
    const { bugsDir, indexPath } = createTempWorkspace();
    const bugAPath = join(bugsDir, '2026-11-26-a-bug.md');
    const bugBPath = join(bugsDir, '2026-12-02-b-bug.md');

    writeFileSync(
      bugAPath,
      '---\ntitulo: Bug A\n---\n\n## Sintoma\n\nSintoma A.\n',
      'utf8',
    );

    expect(checkEmbeddingsIndex({ bugsDir, indexPath, dimensions: 3 }).ok).toBe(
      false,
    );

    await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder([]),
      dimensions: 3,
    });

    expect(checkEmbeddingsIndex({ bugsDir, indexPath, dimensions: 3 })).toEqual({
      ok: true,
      errors: [],
    });

    // Missing bug
    writeFileSync(
      bugBPath,
      '---\ntitulo: Bug B\n---\n\n## Sintoma\n\nSintoma B.\n',
      'utf8',
    );
    const missingCheck = checkEmbeddingsIndex({ bugsDir, indexPath, dimensions: 3 });
    expect(missingCheck.ok).toBe(false);
    expect(missingCheck.errors.some((e) => e.includes('2026-12-02-b-bug'))).toBe(
      true,
    );

    // Sync then remove Bug B -> orphan entry
    await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder([]),
      dimensions: 3,
    });
    rmSync(bugBPath);
    const orphanCheck = checkEmbeddingsIndex({ bugsDir, indexPath, dimensions: 3 });
    expect(orphanCheck.ok).toBe(false);
    expect(orphanCheck.errors.some((e) => e.includes('2026-12-02-b-bug'))).toBe(
      true,
    );

    // Re-sync then modify Bug A -> outdated hash
    await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder([]),
      dimensions: 3,
    });
    writeFileSync(
      bugAPath,
      '---\ntitulo: Bug A\n---\n\n## Sintoma\n\nSintoma alterado.\n',
      'utf8',
    );
    const hashCheck = checkEmbeddingsIndex({ bugsDir, indexPath, dimensions: 3 });
    expect(hashCheck.ok).toBe(false);
    expect(hashCheck.errors.some((e) => e.includes('2026-11-26-a-bug'))).toBe(
      true,
    );

    // Header mismatch
    await generateEmbeddingsIndex({
      bugsDir,
      indexPath,
      embed: fakeEmbedder([]),
      dimensions: 3,
    });
    const headerCheck = checkEmbeddingsIndex({
      bugsDir,
      indexPath,
      dimensions: 3,
      model: 'other-model',
    });
    expect(headerCheck.ok).toBe(false);
  });
});
