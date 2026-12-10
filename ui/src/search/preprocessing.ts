import { asString, extractSection, parseFrontmatter } from '../data/parseNote.ts';
import type { ModelPrefixes } from './config.ts';

export function stripMarkdownToPlainText(markdown: string): string {
  return markdown
    .replace(/\[\[([^\]|#]+)(?:#[^\]|]*)?\|([^\]]+)\]\]/g, '$2')
    .replace(/\[\[([^\]|#]+)(?:#[^\]]*)?\]\]/g, '$1')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/^\s*#{1,6}\s+/gm, '')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+\.\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildIndexableText(title: string, symptom?: string): string {
  const cleanTitle = stripMarkdownToPlainText(title);
  const cleanSymptom = symptom ? stripMarkdownToPlainText(symptom) : '';
  return [cleanTitle, cleanSymptom].filter(Boolean).join('\n\n');
}

export function extractIndexableTextFromMarkdown(
  rawMarkdown: string,
  fallbackId: string,
): string {
  const { data, body } = parseFrontmatter(rawMarkdown);
  const title = asString(data.titulo) ?? fallbackId;
  const symptom = extractSection(body, 'Sintoma');
  return buildIndexableText(title, symptom);
}

export function formatModelInput(
  text: string,
  role: 'query' | 'passage',
  prefixes: ModelPrefixes,
): string {
  const prefix = role === 'query' ? prefixes.query : prefixes.passage;
  const normalized = stripMarkdownToPlainText(text);
  return `${prefix}${normalized}`;
}
