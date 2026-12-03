import type { GraphData, GraphEdge, GraphNode } from '../types/graph';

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

const WIKI_LINK = /\[\[([^\]|#]+)(?:#[^\]]*)?\]\]/g;

function idFromPath(filePath: string): string {
  const fileName = filePath.split(/[/\\]/).pop() ?? filePath;
  return fileName.replace(/\.md$/, '');
}

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function parseFrontmatter(raw: string): {
  data: Record<string, string | string[]>;
  body: string;
} {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) {
    return { data: {}, body: raw };
  }

  const data: Record<string, string | string[]> = {};
  let currentKey: string | null = null;

  for (const line of match[1].split(/\r?\n/)) {
    const item = line.match(/^\s+-\s+(.*)$/);
    const currentList = currentKey ? data[currentKey] : undefined;
    if (item && Array.isArray(currentList)) {
      currentList.push(unquote(item[1].trim()));
      continue;
    }

    const field = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!field) continue;

    const value = field[2].trim();
    if (value === '') {
      data[field[1]] = [];
      currentKey = field[1];
    } else {
      data[field[1]] = unquote(value);
      currentKey = null;
    }
  }

  return { data, body: raw.slice(match[0].length) };
}

function asString(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function asStringList(value: string | string[] | undefined): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  return value;
}

function wikiTarget(token: string): string {
  const match = token.match(/^\[\[([^\]|#]+)/);
  return (match ? match[1] : token).trim();
}

function wikiTargets(body: string, conceitos: string[] | undefined): string[] {
  const targets = new Set<string>();
  for (const match of body.matchAll(WIKI_LINK)) {
    targets.add(match[1].trim());
  }
  for (const conceito of conceitos ?? []) {
    const target = wikiTarget(conceito);
    if (target) targets.add(target);
  }
  return [...targets];
}

function toMarkdownWikiLinks(body: string): string {
  return body.replace(WIKI_LINK, (_match, id: string) => {
    const noteId = id.trim();
    return `[${noteId}](wikilink:${noteId})`;
  });
}

function extractSection(markdown: string, heading: string): string | undefined {
  const lines = markdown.split(/\r?\n/);
  const target = `## ${heading}`.toLowerCase();
  const startIdx = lines.findIndex((line) => line.trim().toLowerCase() === target);
  if (startIdx === -1) return undefined;

  const sectionLines: string[] = [];
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (/^##\s+/.test(lines[i])) break;
    sectionLines.push(lines[i]);
  }

  const content = sectionLines.join('\n').trim();
  return content || undefined;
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
