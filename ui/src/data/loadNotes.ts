import type { GraphData, GraphEdge, GraphNode } from '../types/graph';
import {
  WIKI_LINK_REGEX,
  asString,
  asStringList,
  extractSection,
  idFromPath,
  parseFrontmatter,
} from './parseNote';

const bugSources = import.meta.glob('../../../content/bugs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const conceitoSources = import.meta.glob('../../../content/conceitos/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

function wikiTarget(token: string): string {
  const match = token.match(/^\[\[([^\]|#]+)/);
  return (match ? match[1] : token).trim();
}

function wikiTargets(body: string, conceitos: string[] | undefined): string[] {
  const targets = new Set<string>();
  for (const match of body.matchAll(WIKI_LINK_REGEX)) {
    targets.add(match[1].trim());
  }
  for (const conceito of conceitos ?? []) {
    const target = wikiTarget(conceito);
    if (target) targets.add(target);
  }
  return [...targets];
}

function toMarkdownWikiLinks(body: string): string {
  return body.replace(WIKI_LINK_REGEX, (_match, id: string) => {
    const noteId = id.trim();
    return `[${noteId}](wikilink:${noteId})`;
  });
}

function toNode(
  filePath: string,
  raw: string,
  type: 'bug' | 'conceito',
): { node: GraphNode; targets: string[] } {
  const { data, body } = parseFrontmatter(raw);
  const id = idFromPath(filePath);
  const rawConceitos = asStringList(data.conceitos);
  const conceitos = rawConceitos?.map(wikiTarget).filter(Boolean);
  const formattedBody = toMarkdownWikiLinks(body);

  return {
    node: {
      id,
      title: type === 'bug' ? (asString(data.titulo) ?? id) : id,
      type,
      degree: 0,
      body: formattedBody,
      symptom: type === 'bug' ? extractSection(formattedBody, 'Sintoma') : undefined,
      conceitos: conceitos && conceitos.length > 0 ? conceitos : undefined,
      date: asString(data.data),
      projeto: asString(data.projeto),
      area: asString(data.area),
      stack: asStringList(data.stack),
      tags: asStringList(data.tags),
    },
    targets: wikiTargets(body, rawConceitos),
  };
}

export function loadNotes(): GraphData {
  const parsed = [
    ...Object.entries(bugSources).map(([filePath, raw]) =>
      toNode(filePath, raw, 'bug'),
    ),
    ...Object.entries(conceitoSources).map(([filePath, raw]) =>
      toNode(filePath, raw, 'conceito'),
    ),
  ];

  const ids = new Set(parsed.map(({ node }) => node.id));
  const edges: GraphEdge[] = [];
  const seen = new Set<string>();

  for (const { node, targets } of parsed) {
    for (const target of targets) {
      if (!ids.has(target) || target === node.id) continue;
      const key = `${node.id}->${target}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ source: node.id, target });
    }
  }

  for (const { node } of parsed) {
    node.degree = edges.filter(
      (edge) => edge.source === node.id || edge.target === node.id,
    ).length;
  }

  const bugs = parsed
    .filter(({ node }) => node.type === 'bug')
    .map(({ node }) => node)
    .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  const conceitos = parsed
    .filter(({ node }) => node.type === 'conceito')
    .map(({ node }) => node)
    .sort((a, b) => a.title.localeCompare(b.title, 'pt'));

  return { nodes: [...bugs, ...conceitos], edges };
}
