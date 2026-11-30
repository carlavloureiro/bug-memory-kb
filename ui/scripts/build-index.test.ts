import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  extractWikiLinks,
  buildGraphFromFiles,
  buildIndex,
  type FileInput,
} from './build-index';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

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

  it('detecta link com seção e texto alternativo [[alvo#seção|texto]]', () => {
    const text = 'Consulte [[meu-conceito#secao-1|Ver detalhes]].';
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

  it('detecta múltiplos links no mesmo texto', () => {
    const text = 'Link 1: [[conceito-a]], Link 2: [[conceito-b|Texto]], Link 3: [[conceito-c#detalhe]]';
    assert.deepEqual(extractWikiLinks(text), ['conceito-a', 'conceito-b', 'conceito-c']);
  });
});

describe('buildGraphFromFiles (lógica pura em memória)', () => {
  it('cria nós e arestas com link simples', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/2026-01-01-bug.md',
        content: '---\ntitle: "Bug 1"\narea: "react"\n---\nVer [[conceito-a]].',
      },
      {
        path: 'conceitos/conceito-a.md',
        content: '---\ntitle: "Conceito A"\n---\nDescrição.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 2);
    assert.equal(result.graph.edges.length, 1);
    assert.deepEqual(result.graph.edges[0], {
      source: '2026-01-01-bug',
      target: 'conceito-a',
    });

    const bugNode = result.graph.nodes.find(n => n.id === '2026-01-01-bug');
    assert.equal(bugNode?.type, 'bug');
    assert.equal(bugNode?.title, 'Bug 1');
    assert.equal(bugNode?.area, 'react');
    assert.equal(bugNode?.degree, 1);

    const conceitoNode = result.graph.nodes.find(n => n.id === 'conceito-a');
    assert.equal(conceitoNode?.type, 'conceito');
    assert.equal(conceitoNode?.title, 'Conceito A');
    assert.equal(conceitoNode?.degree, 1);
  });

  it('resolve alvo ignorando maiúsculas e minúsculas', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/bug-test.md',
        content: 'Link para [[CONCEITO-A]] e [[Conceito-B]].',
      },
      {
        path: 'conceitos/conceito-a.md',
        content: 'Conceito A.',
      },
      {
        path: 'conceitos/conceito-b.md',
        content: 'Conceito B.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.edges.length, 2);
    assert.ok(result.graph.edges.some(e => e.target === 'conceito-a'));
    assert.ok(result.graph.edges.some(e => e.target === 'conceito-b'));
    assert.equal(result.brokenLinks.length, 0);
  });

  it('deduplica links duplicados para o mesmo alvo', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/bug-dup.md',
        content: 'Links repetidos: [[conceito-a]], [[conceito-a|Alias]], [[conceito-a#secao]].',
      },
      {
        path: 'conceitos/conceito-a.md',
        content: 'Conceito A.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.edges.length, 1);
    assert.deepEqual(result.graph.edges[0], {
      source: 'bug-dup',
      target: 'conceito-a',
    });
    const bugNode = result.graph.nodes.find(n => n.id === 'bug-dup');
    assert.equal(bugNode?.degree, 1);
  });

  it('registra link quebrado e NÃO cria nó nem aresta', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/bug-quebrado.md',
        content: 'Link para [[nao-existe]].',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 1);
    assert.equal(result.graph.edges.length, 0);
    assert.equal(result.brokenLinks.length, 1);
    assert.equal(result.brokenLinks[0].sourceId, 'bug-quebrado');
    assert.equal(result.brokenLinks[0].target, 'nao-existe');
  });

  it('identifica notas órfãs (degree = 0)', () => {
    const files: FileInput[] = [
      {
        path: 'conceitos/nota-isolada.md',
        content: 'Nota sem conexões.',
      },
      {
        path: 'bugs/bug-conectado.md',
        content: 'Conectado a [[outro-conceito]].',
      },
      {
        path: 'conceitos/outro-conceito.md',
        content: 'Conectado.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.orphanNotes.length, 1);
    assert.equal(result.orphanNotes[0].id, 'nota-isolada');
    assert.equal(result.orphanNotes[0].degree, 0);
  });

  it('ignora notas com draft: true no cabeçalho', () => {
    const files: FileInput[] = [
      {
        path: 'bugs/bug-rascunho.md',
        content: '---\ntitle: "Rascunho"\ndraft: true\n---\nLink para [[conceito-a]].',
      },
      {
        path: 'conceitos/conceito-a.md',
        content: 'Conceito A.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 1);
    assert.equal(result.graph.nodes[0].id, 'conceito-a');
    assert.equal(result.graph.edges.length, 0);
    // Como bug-rascunho foi ignorado, conceito-a ficou órfão
    assert.equal(result.orphanNotes.length, 1);
    assert.equal(result.orphanNotes[0].id, 'conceito-a');
  });

  it('usa o nome do arquivo sem extensão quando title/titulo não existir', () => {
    const files: FileInput[] = [
      {
        path: 'conceitos/activity-function.md',
        content: 'Sem frontmatter.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 1);
    assert.equal(result.graph.nodes[0].id, 'activity-function');
    assert.equal(result.graph.nodes[0].title, 'activity-function');
  });

  it('omite area quando não especificada', () => {
    const files: FileInput[] = [
      {
        path: 'conceitos/meu-conceito.md',
        content: 'Sem área.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes[0].area, undefined);
    assert.equal('area' in result.graph.nodes[0], false);
  });

  it('ignora diretório .obsidian', () => {
    const files: FileInput[] = [
      {
        path: '.obsidian/workspace.md',
        content: 'Configuração do obsidian.',
      },
      {
        path: 'conceitos/valido.md',
        content: 'Nota válida.',
      },
    ];

    const result = buildGraphFromFiles(files);
    assert.equal(result.graph.nodes.length, 1);
    assert.equal(result.graph.nodes[0].id, 'valido');
  });
});

describe('buildIndex com fixtures em disco (ui/scripts/fixtures/)', () => {
  const fixturesDir = path.join(__dirname, 'fixtures');
  const tempOutputDir = path.join(__dirname, 'fixtures/.tmp/graph.json');

  it('lê fixtures e valida todos os requisitos combinados', () => {
    const result = buildIndex({
      contentDir: fixturesDir,
      outputPath: tempOutputDir,
      silent: true,
    });

    // 1. Nota com draft: true deve ser ignorada (bug-rascunho)
    const draftNode = result.graph.nodes.find(n => n.id === 'bug-rascunho');
    assert.equal(draftNode, undefined);

    // 2. Nós válidos esperados: bug-exemplo, conceito-simples, conceito-texto, conceito-secao, nota-orfa
    const nodeIds = result.graph.nodes.map(n => n.id).sort();
    assert.deepEqual(nodeIds, [
      'bug-exemplo',
      'conceito-secao',
      'conceito-simples',
      'conceito-texto',
      'nota-orfa',
    ]);

    // 3. Arestas esperadas: bug-exemplo -> conceito-simples, conceito-texto, conceito-secao
    // Links duplicados devem virar apenas 1 aresta para conceito-simples
    assert.equal(result.graph.edges.length, 3);
    const edgesToSimples = result.graph.edges.filter(
      e => e.source === 'bug-exemplo' && e.target === 'conceito-simples'
    );
    assert.equal(edgesToSimples.length, 1, 'Links duplicados foram deduplicados');

    // 4. Link quebrado detectado para conceito-inexistente
    assert.equal(result.brokenLinks.length, 1);
    assert.equal(result.brokenLinks[0].sourceId, 'bug-exemplo');
    assert.equal(result.brokenLinks[0].target, 'conceito-inexistente');

    // 5. Nota órfã detectada (nota-orfa)
    assert.equal(result.orphanNotes.length, 1);
    assert.equal(result.orphanNotes[0].id, 'nota-orfa');
    assert.equal(result.orphanNotes[0].degree, 0);

    // 6. Graus de conexão (degree)
    const bugExemplo = result.graph.nodes.find(n => n.id === 'bug-exemplo');
    assert.equal(bugExemplo?.degree, 3);

    const conceitoSimples = result.graph.nodes.find(n => n.id === 'conceito-simples');
    assert.equal(conceitoSimples?.degree, 1);

    // 7. Arquivo JSON gerado no disco
    assert.ok(fs.existsSync(tempOutputDir));
    const writtenData = JSON.parse(fs.readFileSync(tempOutputDir, 'utf8'));
    assert.deepEqual(writtenData, result.graph);

    // Limpeza do arquivo temporário de teste
    fs.rmSync(path.dirname(tempOutputDir), { recursive: true, force: true });
  });
});
