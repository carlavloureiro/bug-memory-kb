import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  extractWikiLinks,
  convertWikiLinks,
  normalizeDate,
  normalizeStringArray,
  buildGraphFromFiles,
  buildIndex,
  type FileInput,
} from './build-index';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe('normalizeDate', () => {
  it('normaliza objeto Date para AAAA-MM-DD', () => {
    const d = new Date('2026-11-26T00:00:00.000Z');
    assert.equal(normalizeDate(d), '2026-11-26');
  });

  it('normaliza string AAAA-MM-DD', () => {
    assert.equal(normalizeDate('2026-05-15'), '2026-05-15');
    assert.equal(normalizeDate('2026-05-15T10:00:00Z'), '2026-05-15');
  });

  it('retorna undefined para valor inválido ou ausente', () => {
    assert.equal(normalizeDate(undefined), undefined);
    assert.equal(normalizeDate(null), undefined);
    assert.equal(normalizeDate(''), undefined);
    assert.equal(normalizeDate('data-invalida'), undefined);
  });
});

describe('normalizeStringArray', () => {
  it('preserva array de strings aparado', () => {
    assert.deepEqual(normalizeStringArray(['react', ' typescript ']), ['react', 'typescript']);
  });

  it('transforma string separada por vírgula em array', () => {
    assert.deepEqual(normalizeStringArray('frontend, state, performance'), [
      'frontend',
      'state',
      'performance',
    ]);
  });

  it('transforma string única em array', () => {
    assert.deepEqual(normalizeStringArray('react'), ['react']);
  });

  it('retorna undefined para valores vazios ou ausentes', () => {
    assert.equal(normalizeStringArray(undefined), undefined);
    assert.equal(normalizeStringArray(''), undefined);
    assert.equal(normalizeStringArray([]), undefined);
  });
});

describe('extractWikiLinks', () => {
  it('detecta link simples [[alvo]]', () => {
    const text = 'Texto com [[meu-conceito]] no meio.';
    assert.deepEqual(extractWikiLinks(text), ['meu-conceito']);
  });

  it('detecta link com texto alternativo [[alvo|texto]]', () => {
    const text = 'Ver [[meu-conceito|Meu Conceito Explicado]].';
    assert.deepEqual(extractWikiLinks(text), ['meu-conceito']);
  });

  it('detecta link com seção [[alvo#seção]]', () => {
    const text = 'Consulte [[meu-conceito#secao-1]].';
    assert.deepEqual(extractWikiLinks(text), ['meu-conceito']);
  });

  it('remove extensão .md do alvo [[alvo.md]]', () => {
    const text = 'Link para [[meu-conceito.md]].';
    assert.deepEqual(extractWikiLinks(text), ['meu-conceito']);
  });

  it('ignora link interno apenas com seção [[#seção]]', () => {
    const text = 'Link interno para [[#subtopico]].';
    assert.deepEqual(extractWikiLinks(text), []);
  });
});

describe('convertWikiLinks', () => {
  const idLookup = new Map([
    ['conceito-a', 'conceito-a'],
    ['conceito-b', 'conceito-b'],
  ]);

  it('converte formato 1 resolvido: [[alvo]] -> [alvo](wikilink:ID)', () => {
    const text = 'Veja [[conceito-a]].';
    assert.equal(convertWikiLinks(text, idLookup), 'Veja [conceito-a](wikilink:conceito-a).');
  });

  it('converte formato 2 resolvido: [[alvo|texto]] -> [texto](wikilink:ID)', () => {
    const text = 'Veja [[conceito-a|Conceito Principal]].';
    assert.equal(
      convertWikiLinks(text, idLookup),
      'Veja [Conceito Principal](wikilink:conceito-a).'
    );
  });

  it('converte formato 3 resolvido: [[alvo#seção]] -> [alvo](wikilink:ID)', () => {
    const text = 'Veja [[conceito-b#detalhes]].';
    assert.equal(convertWikiLinks(text, idLookup), 'Veja [conceito-b](wikilink:conceito-b).');
  });

  it('deixa só o texto quando alvo for quebrado no formato 1: [[alvo]] -> alvo', () => {
    const text = 'Veja [[inexistente]].';
    assert.equal(convertWikiLinks(text, idLookup), 'Veja inexistente.');
  });

  it('deixa só o texto alternativo quando alvo for quebrado no formato 2: [[alvo|texto]] -> texto', () => {
    const text = 'Veja [[inexistente|Texto Inexistente]].';
    assert.equal(convertWikiLinks(text, idLookup), 'Veja Texto Inexistente.');
  });

  it('deixa só o nome do alvo quando alvo for quebrado no formato 3: [[alvo#seção]] -> alvo', () => {
    const text = 'Veja [[inexistente#secao]].';
    assert.equal(convertWikiLinks(text, idLookup), 'Veja inexistente.');
  });
});

describe('buildGraphFromFiles (lógica pura em memória)', () => {
  it('inclui body sem frontmatter e converte wikilinks', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/bug-1.md',
        content: `---
titulo: "Bug de Renderização"
data: 2026-03-10
projeto: "meu-app"
area: "react"
stack:
  - react
tags: "ui, hooks"
---

# Descrição do Bug
Este bug se conecta a [[conceito-hook]] e também a [[inexistente|Link Quebrado]].`,
      },
      {
        path: 'conceitos/conceito-hook.md',
        content: '# Conceito Hook\nExplicação sobre hooks.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 2);

    const bugNode = result.graph.nodes.find(n => n.id === 'bug-1');
    assert.ok(bugNode);
    assert.equal(bugNode.title, 'Bug de Renderização');
    assert.equal(bugNode.date, '2026-03-10');
    assert.equal(bugNode.projeto, 'meu-app');
    assert.equal(bugNode.area, 'react');
    assert.deepEqual(bugNode.stack, ['react']);
    assert.deepEqual(bugNode.tags, ['ui', 'hooks']);

    // O corpo não contém o frontmatter YAML
    assert.ok(!bugNode.body?.includes('titulo:'));
    assert.ok(!bugNode.body?.includes('---'));
    // Wikilink resolvido virou wikilink:ID e quebrado virou apenas texto
    assert.ok(bugNode.body?.includes('[conceito-hook](wikilink:conceito-hook)'));
    assert.ok(bugNode.body?.includes('Link Quebrado'));
    assert.ok(!bugNode.body?.includes('[[conceito-hook]]'));
  });

  it('omite campos ausentes (date, projeto, stack, tags, area)', () => {
    const files: FileInput[] = [
      {
        path: 'conceitos/conceito-simples.md',
        content: 'Corpo sem frontmatter.',
      },
    ];

    const result = buildGraphFromFiles(files);
    const node = result.graph.nodes[0];
    assert.equal('date' in node, false);
    assert.equal('projeto' in node, false);
    assert.equal('stack' in node, false);
    assert.equal('tags' in node, false);
    assert.equal('area' in node, false);
    assert.equal(node.body, 'Corpo sem frontmatter.');
  });
});

describe('buildIndex com fixtures em disco (ui/scripts/fixtures/)', () => {
  const fixturesDir = path.join(__dirname, 'fixtures');
  const tempOutputDir = path.join(__dirname, 'fixtures/.tmp/graph.json');

  it('lê fixtures e valida novos campos e conversões de wikilink', () => {
    const result = buildIndex({
      contentDir: fixturesDir,
      outputPath: tempOutputDir,
      silent: true,
    });

    const bugNode = result.graph.nodes.find(n => n.id === 'bug-exemplo');
    assert.ok(bugNode, 'Nó bug-exemplo deve existir');

    // 1. Título vindo de "titulo"
    assert.equal(bugNode.title, 'Bug Exemplo');

    // 2. Data normalizada
    assert.equal(bugNode.date, '2026-05-15');

    // 3. Projeto e área
    assert.equal(bugNode.projeto, 'sistema-ficticio');
    assert.equal(bugNode.area, 'react');

    // 4. Stack como array
    assert.deepEqual(bugNode.stack, ['react', 'typescript']);

    // 5. Tags convertidas de string para array
    assert.deepEqual(bugNode.tags, ['frontend', 'state', 'performance']);

    // 6. Corpo sem frontmatter
    assert.ok(bugNode.body);
    assert.ok(!bugNode.body.includes('titulo:'));
    assert.ok(!bugNode.body.includes('---'));

    // 7. Três formatos de wikilinks resolvidos
    assert.ok(
      bugNode.body.includes('[conceito-simples](wikilink:conceito-simples)'),
      'Wikilink simples resolvido'
    );
    assert.ok(
      bugNode.body.includes('[Texto Alternativo do Conceito](wikilink:conceito-texto)'),
      'Wikilink com texto alternativo resolvido'
    );
    assert.ok(
      bugNode.body.includes('[conceito-secao](wikilink:conceito-secao)'),
      'Wikilink com seção resolvido'
    );

    // 8. Três formatos de wikilinks quebrados (deixados apenas como texto)
    assert.ok(bugNode.body.includes('quebrado-simples'));
    assert.ok(bugNode.body.includes('Texto Quebrado'));
    assert.ok(bugNode.body.includes('quebrado-secao'));
    assert.ok(!bugNode.body.includes('[[quebrado-simples]]'));
    assert.ok(!bugNode.body.includes('[[quebrado-texto|Texto Quebrado]]'));
    assert.ok(!bugNode.body.includes('[[quebrado-secao#detalhe]]'));

    // 9. Links quebrados listados no resultado
    const brokenTargets = result.brokenLinks.map(b => b.target);
    assert.ok(brokenTargets.includes('quebrado-simples'));
    assert.ok(brokenTargets.includes('quebrado-texto'));
    assert.ok(brokenTargets.includes('quebrado-secao'));

    // Limpeza
    fs.rmSync(path.dirname(tempOutputDir), { recursive: true, force: true });
  });
});
