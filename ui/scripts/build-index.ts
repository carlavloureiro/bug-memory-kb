import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

export type NodeType = 'bug' | 'conceito' | string;

export interface GraphNode {
  id: string;
  title: string;
  type: NodeType;
  area?: string;
  degree: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

export interface BrokenLink {
  sourceFile: string;
  sourceId: string;
  target: string;
}

export interface GraphResult {
  graph: GraphData;
  brokenLinks: BrokenLink[];
  orphanNotes: GraphNode[];
}

export interface FileInput {
  path: string;
  content: string;
}

export interface BuildIndexOptions {
  contentDir?: string;
  outputPath?: string;
  silent?: boolean;
}

/**
 * Detects wiki-style links: [[alvo]], [[alvo|texto]], [[alvo#seção]].
 * Returns array of target note names (without extension or section/alias).
 */
export function extractWikiLinks(text: string): string[] {
  const matches = text.matchAll(/\[\[([^[\]]+)\]\]/g);
  const targets: string[] = [];

  for (const match of matches) {
    const raw = match[1];
    // [[alvo|texto]] -> split on '|' first to drop alias
    const [targetAndSection] = raw.split('|');
    // [[alvo#seção]] -> split on '#' to drop section
    const [rawTarget] = targetAndSection.split('#');
    const cleaned = rawTarget.trim().replace(/\.md$/i, '');

    if (cleaned.length > 0) {
      targets.push(cleaned);
    }
  }

  return targets;
}

/**
 * Builds the graph in memory from a list of files without touching disk.
 */
export function buildGraphFromFiles(files: FileInput[]): GraphResult {
  // Filter out .obsidian and non-markdown files
  const markdownFiles = files.filter(f => {
    const normalized = f.path.replace(/\\/g, '/');
    if (normalized.includes('.obsidian')) return false;
    return normalized.endsWith('.md');
  });

  interface ParsedNote {
    id: string;
    title: string;
    type: NodeType;
    area?: string;
    filePath: string;
    rawContent: string;
  }

  const validNotes: ParsedNote[] = [];
  const idLookup = new Map<string, string>(); // lowercase target -> actual note.id

  for (const file of markdownFiles) {
    const { data } = matter(file.content);

    // Ignore notes with draft: true in frontmatter
    if (data.draft === true || data.draft === 'true') {
      continue;
    }

    const normalizedPath = file.path.replace(/\\/g, '/');
    const id = path.basename(normalizedPath, path.extname(normalizedPath));

    // type = "bug" se o arquivo está em content/bugs, "conceito" se está em content/conceitos
    const isBug = normalizedPath.includes('/bugs/') || normalizedPath.startsWith('bugs/');
    const isConceito = normalizedPath.includes('/conceitos/') || normalizedPath.startsWith('conceitos/');
    const type: NodeType = isBug ? 'bug' : isConceito ? 'conceito' : 'outro';

    // title: se não existir, use o nome do arquivo (sem extensão)
    const rawTitle = data.title ?? data.titulo;
    const title = (rawTitle !== undefined && rawTitle !== null && String(rawTitle).trim() !== '')
      ? String(rawTitle).trim()
      : id;

    // area: opcional
    const rawArea = data.area;
    const area = (rawArea !== undefined && rawArea !== null && String(rawArea).trim() !== '')
      ? String(rawArea).trim()
      : undefined;

    validNotes.push({
      id,
      title,
      type,
      area,
      filePath: file.path,
      rawContent: file.content,
    });

    idLookup.set(id.toLowerCase(), id);
  }

  const brokenLinks: BrokenLink[] = [];
  const edgeSet = new Set<string>();
  const edges: GraphEdge[] = [];
  const seenBrokenLinks = new Set<string>();

  for (const note of validNotes) {
    const targets = extractWikiLinks(note.rawContent);

    for (const target of targets) {
      const normalizedTarget = target.toLowerCase();

      // Ignore self-links
      if (normalizedTarget === note.id.toLowerCase()) {
        continue;
      }

      const resolvedTargetId = idLookup.get(normalizedTarget);

      if (resolvedTargetId) {
        const edgeKey = `${note.id}->${resolvedTargetId}`;
        if (!edgeSet.has(edgeKey)) {
          edgeSet.add(edgeKey);
          edges.push({ source: note.id, target: resolvedTargetId });
        }
      } else {
        const brokenKey = `${note.id}->${normalizedTarget}`;
        if (!seenBrokenLinks.has(brokenKey)) {
          seenBrokenLinks.add(brokenKey);
          brokenLinks.push({
            sourceFile: note.filePath,
            sourceId: note.id,
            target,
          });
        }
      }
    }
  }

  // Calculate degree for each node (degree = número de conexões do nó)
  const nodes: GraphNode[] = validNotes.map(note => {
    const degree = edges.filter(e => e.source === note.id || e.target === note.id).length;
    const node: GraphNode = {
      id: note.id,
      title: note.title,
      type: note.type,
      degree,
    };
    if (note.area) {
      node.area = note.area;
    }
    return node;
  });

  // Sort nodes and edges for deterministic output
  nodes.sort((a, b) => a.id.localeCompare(b.id));
  edges.sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));

  // Detect orphan notes (sem nenhuma conexão)
  const orphanNotes = nodes.filter(n => n.degree === 0);

  return {
    graph: { nodes, edges },
    brokenLinks,
    orphanNotes,
  };
}

/**
 * Builds the graph index from disk and writes graph.json.
 */
export function buildIndex(options: BuildIndexOptions = {}): GraphResult {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const defaultContentDir = path.resolve(scriptDir, '../../content');
  const defaultOutputDir = path.resolve(scriptDir, '../public/data/graph.json');

  const contentDir = options.contentDir || defaultContentDir;
  const outputPath = options.outputPath || defaultOutputDir;
  const silent = options.silent ?? false;

  const files: FileInput[] = [];

  function readDirRecursive(dir: string) {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name === '.obsidian' || entry.name === 'node_modules') continue;
        readDirRecursive(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.md')) {
        const content = fs.readFileSync(fullPath, 'utf8');
        files.push({
          path: fullPath,
          content,
        });
      }
    }
  }

  readDirRecursive(contentDir);

  const result = buildGraphFromFiles(files);

  if (!silent) {
    if (result.brokenLinks.length > 0) {
      console.warn(`\n[build-index] Links quebrados encontrados (${result.brokenLinks.length}):`);
      for (const bl of result.brokenLinks) {
        console.warn(`  - [link quebrado] origem: ${path.basename(bl.sourceFile)} -> alvo: [[${bl.target}]]`);
      }
    } else {
      console.log('\n[build-index] Nenhum link quebrado encontrado.');
    }

    if (result.orphanNotes.length > 0) {
      console.warn(`\n[build-index] Notas órfãs encontradas (${result.orphanNotes.length}):`);
      for (const orphan of result.orphanNotes) {
        console.warn(`  - [nota órfã] ${orphan.id} ("${orphan.title}")`);
      }
    } else {
      console.log('\n[build-index] Nenhuma nota órfã encontrada.');
    }
  }

  // Ensure output directory exists and write graph.json
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(result.graph, null, 2), 'utf8');

  if (!silent) {
    console.log(`\n[build-index] Grafo gerado em: ${outputPath}`);
    console.log(`[build-index] Nós: ${result.graph.nodes.length} | Arestas: ${result.graph.edges.length}\n`);
  }

  return result;
}

// Auto-run if executed directly
const isMain = () => {
  if (!process.argv[1]) return false;
  try {
    return fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
  } catch {
    return false;
  }
};

if (isMain()) {
  buildIndex();
}
