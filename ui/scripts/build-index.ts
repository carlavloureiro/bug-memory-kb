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
  body?: string;
  date?: string;
  projeto?: string;
  stack?: string[];
  tags?: string[];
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
 * Normaliza datas para o formato AAAA-MM-DD.
 * O gray-matter pode devolver objeto Date ou string.
 */
export function normalizeDate(dateVal: unknown): string | undefined {
  if (!dateVal) return undefined;
  if (dateVal instanceof Date) {
    if (isNaN(dateVal.getTime())) return undefined;
    return dateVal.toISOString().split('T')[0];
  }
  if (typeof dateVal === 'string') {
    const str = dateVal.trim();
    if (!str) return undefined;
    const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
    if (match) return match[1];
    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  }
  return undefined;
}

/**
 * Normaliza array de strings (como stack ou tags).
 * Se vier como string (ex: "react, typescript"), transforma em array.
 */
export function normalizeStringArray(val: unknown): string[] | undefined {
  if (!val) return undefined;
  if (Array.isArray(val)) {
    const arr = val.map(v => String(v).trim()).filter(Boolean);
    return arr.length > 0 ? arr : undefined;
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return undefined;
    const arr = trimmed.split(',').map(s => s.trim()).filter(Boolean);
    return arr.length > 0 ? arr : undefined;
  }
  return undefined;
}

/**
 * Detecta wiki-style links: [[alvo]], [[alvo|texto]], [[alvo#seção]].
 * Retorna array de alvos de notas limpos (sem extensão nem seção/alias).
 */
export function extractWikiLinks(text: string): string[] {
  const matches = text.matchAll(/\[\[([^[\]]+)\]\]/g);
  const targets: string[] = [];

  for (const match of matches) {
    const raw = match[1];
    // [[alvo|texto]] -> divide por '|' primeiro para descartar alias
    const [targetAndSection] = raw.split('|');
    // [[alvo#seção]] -> divide por '#' para descartar seção
    const [rawTarget] = targetAndSection.split('#');
    const cleaned = rawTarget.trim().replace(/\.md$/i, '');

    if (cleaned.length > 0) {
      targets.push(cleaned);
    }
  }

  return targets;
}

/**
 * Converte wikilinks no corpo Markdown:
 *   [[alvo]]       -> [alvo](wikilink:ID)
 *   [[alvo|texto]] -> [texto](wikilink:ID)
 *   [[alvo#seção]] -> [alvo](wikilink:ID)
 * ID é o id do nó resolvido pelo nome do arquivo sem extensão, ignorando maiúsculas.
 * Alvo inexistente: deixa só o texto, sem link.
 */
export function convertWikiLinks(
  content: string,
  idLookup: Map<string, string>
): string {
  return content.replace(/\[\[([^[\]]+)\]\]/g, (_, rawContent) => {
    const hasPipe = rawContent.includes('|');
    let targetPart: string;
    let displayText: string | null = null;

    if (hasPipe) {
      const parts = rawContent.split('|');
      targetPart = parts[0];
      displayText = parts.slice(1).join('|').trim();
    } else {
      targetPart = rawContent;
    }

    const [rawTarget] = targetPart.split('#');
    const cleanedTarget = rawTarget.trim().replace(/\.md$/i, '');

    if (displayText === null) {
      displayText = cleanedTarget;
    }

    if (!cleanedTarget) {
      return displayText;
    }

    const resolvedId = idLookup.get(cleanedTarget.toLowerCase());

    if (resolvedId) {
      return `[${displayText}](wikilink:${resolvedId})`;
    } else {
      // Alvo inexistente: deixa só o texto, sem link
      return displayText;
    }
  });
}

/**
 * Constrói o grafo em memória a partir de uma lista de arquivos sem tocar no disco.
 */
export function buildGraphFromFiles(files: FileInput[]): GraphResult {
  // Filtrar arquivos .obsidian e não-markdown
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
    date?: string;
    projeto?: string;
    stack?: string[];
    tags?: string[];
    rawBody: string;
    filePath: string;
    rawContent: string;
  }

  const validNotes: ParsedNote[] = [];
  const idLookup = new Map<string, string>(); // alvo em minúsculas -> id real da nota

  for (const file of markdownFiles) {
    const { data, content } = matter(file.content);

    // Ignorar notas com draft: true no cabeçalho
    if (data.draft === true || data.draft === 'true') {
      continue;
    }

    const normalizedPath = file.path.replace(/\\/g, '/');
    const id = path.basename(normalizedPath, path.extname(normalizedPath));

    // type = "bug" se em bugs, "conceito" se em conceitos
    const isBug = normalizedPath.includes('/bugs/') || normalizedPath.startsWith('bugs/');
    const isConceito = normalizedPath.includes('/conceitos/') || normalizedPath.startsWith('conceitos/');
    const type: NodeType = isBug ? 'bug' : isConceito ? 'conceito' : 'outro';

    // title ou titulo (se não existir, use o nome do arquivo sem extensão)
    const rawTitle = data.title ?? data.titulo;
    const title = (rawTitle !== undefined && rawTitle !== null && String(rawTitle).trim() !== '')
      ? String(rawTitle).trim()
      : id;

    // date ou data normalizada
    const date = normalizeDate(data.date ?? data.data);

    // projeto (opcional)
    const rawProjeto = data.projeto;
    const projeto = (rawProjeto !== undefined && rawProjeto !== null && String(rawProjeto).trim() !== '')
      ? String(rawProjeto).trim()
      : undefined;

    // area (opcional)
    const rawArea = data.area;
    const area = (rawArea !== undefined && rawArea !== null && String(rawArea).trim() !== '')
      ? String(rawArea).trim()
      : undefined;

    // stack e tags normalizados (array de strings)
    const stack = normalizeStringArray(data.stack);
    const tags = normalizeStringArray(data.tags);

    validNotes.push({
      id,
      title,
      type,
      area,
      date,
      projeto,
      stack,
      tags,
      rawBody: content.trim(),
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

      // Ignora links para a própria nota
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

  // Calcular degree e converter wikilinks no body
  const nodes: GraphNode[] = validNotes.map(note => {
    const degree = edges.filter(e => e.source === note.id || e.target === note.id).length;
    const convertedBody = convertWikiLinks(note.rawBody, idLookup);

    const node: GraphNode = {
      id: note.id,
      title: note.title,
      type: note.type,
      degree,
      body: convertedBody,
    };

    if (note.area) node.area = note.area;
    if (note.date) node.date = note.date;
    if (note.projeto) node.projeto = note.projeto;
    if (note.stack && note.stack.length > 0) node.stack = note.stack;
    if (note.tags && note.tags.length > 0) node.tags = note.tags;

    return node;
  });

  // Ordenar nós e arestas de forma determinística
  nodes.sort((a, b) => a.id.localeCompare(b.id));
  edges.sort((a, b) => a.source.localeCompare(b.source) || a.target.localeCompare(b.target));

  // Detectar notas órfãs
  const orphanNotes = nodes.filter(n => n.degree === 0);

  return {
    graph: { nodes, edges },
    brokenLinks,
    orphanNotes,
  };
}

/**
 * Constrói o índice do grafo a partir do disco e grava graph.json.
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

  // Garantir diretório e gravar graph.json
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(result.graph, null, 2), 'utf8');

  if (!silent) {
    console.log(`\n[build-index] Grafo gerado em: ${outputPath}`);
    console.log(`[build-index] Nós: ${result.graph.nodes.length} | Arestas: ${result.graph.edges.length}\n`);
  }

  return result;
}

// Execução direta via CLI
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
