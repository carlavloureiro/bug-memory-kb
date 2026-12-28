export const WIKI_LINK_REGEX = /\[\[([^\]|#]+)(?:#[^\]]*)?\]\]/g;

function unquote(value: string): string {
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

export function idFromPath(filePath: string): string {
  const fileName = filePath.split(/[/\\]/).pop() ?? filePath;
  return fileName.replace(/\.md$/, '');
}

export function parseFrontmatter(raw: string): {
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

export function asString(value: string | string[] | undefined): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

export function asStringList(
  value: string | string[] | undefined,
): string[] | undefined {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  return value;
}

export function extractSection(
  markdown: string,
  heading: string,
): string | undefined {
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

export interface MarkdownSection {
  heading: string;
  content: string;
}

export function parseSections(markdown: string): {
  intro: string;
  sections: MarkdownSection[];
} {
  const lines = markdown.split(/\r?\n/);
  const introLines: string[] = [];
  const sections: MarkdownSection[] = [];
  let currentHeading: string | null = null;
  let currentLines: string[] = [];
  let inCodeFence = false;

  const flush = () => {
    if (currentHeading !== null) {
      sections.push({
        heading: currentHeading,
        content: currentLines.join('\n').trim(),
      });
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inCodeFence = !inCodeFence;
    }

    if (!inCodeFence) {
      const headingMatch = line.match(/^##\s+(.+)$/);
      if (headingMatch) {
        flush();
        currentHeading = headingMatch[1].trim();
        currentLines = [];
        continue;
      }
    }

    if (currentHeading === null) {
      introLines.push(line);
    } else {
      currentLines.push(line);
    }
  }

  flush();

  return {
    intro: introLines.join('\n').trim(),
    sections,
  };
}
