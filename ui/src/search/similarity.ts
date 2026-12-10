import { SEARCH_CONFIG, type RelevanceBand } from './config.ts';

export interface RankedMatch {
  id: string;
  score: number;
}

export function getRelevanceBand(
  score: number,
  mode: 'semantic' | 'lexical',
): RelevanceBand {
  const highThreshold =
    mode === 'semantic'
      ? SEARCH_CONFIG.highRelevanceThreshold
      : SEARCH_CONFIG.lexicalHighRelevanceThreshold;
  return score >= highThreshold ? 'Muito parecido' : 'Parecido';
}

export interface LexicalDocument {
  id: string;
  text: string;
  tags?: string[];
}

const PORTUGUESE_STOPWORDS = new Set([
  'a',
  'ao',
  'aos',
  'as',
  'com',
  'como',
  'da',
  'das',
  'de',
  'do',
  'dos',
  'e',
  'em',
  'era',
  'esta',
  'estava',
  'eu',
  'foi',
  'ja',
  'mais',
  'mas',
  'meu',
  'minha',
  'na',
  'nas',
  'no',
  'nos',
  'o',
  'os',
  'ou',
  'para',
  'pela',
  'pelo',
  'por',
  'pra',
  'pro',
  'que',
  'quando',
  'se',
  'sem',
  'so',
  'sua',
  'seu',
  'ta',
  'todo',
  'toda',
  'tudo',
  'um',
  'uma',
  'vai',
]);

export function cosineSimilarity(a: readonly number[], b: readonly number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

export function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeForLexical(text: string): string[] {
  const normalized = normalizeText(text);
  if (!normalized) return [];

  return normalized
    .split(/[\s-]+/)
    .filter((token) => token.length >= 2 && !PORTUGUESE_STOPWORDS.has(token));
}

function tokenMatches(queryToken: string, docTokens: readonly string[]): boolean {
  for (const docToken of docTokens) {
    if (docToken === queryToken) return true;
    if (
      queryToken.length >= 4 &&
      docToken.length >= 4 &&
      (docToken.startsWith(queryToken) || queryToken.startsWith(docToken))
    ) {
      return true;
    }
  }
  return false;
}

export function rankLexicalDocuments(
  query: string,
  docs: readonly LexicalDocument[],
  limit = 5,
  threshold = 0,
): RankedMatch[] {
  const queryTokens = Array.from(new Set(tokenizeForLexical(query)));
  if (queryTokens.length === 0) return [];

  const matches: RankedMatch[] = [];

  for (const doc of docs) {
    const bodyTokens = tokenizeForLexical(doc.text);
    const tagTokens = tokenizeForLexical((doc.tags ?? []).join(' '));
    const allDocTokens = [...bodyTokens, ...tagTokens];
    if (allDocTokens.length === 0) continue;

    let hitScore = 0;
    for (const qToken of queryTokens) {
      if (tokenMatches(qToken, bodyTokens)) {
        hitScore += 1;
      } else if (tokenMatches(qToken, tagTokens)) {
        hitScore += 0.7;
      }
    }

    if (hitScore > 0) {
      const score = Math.min(1, hitScore / queryTokens.length);
      if (score >= threshold) {
        matches.push({ id: doc.id, score });
      }
    }
  }

  return matches
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, limit);
}

export function rankSemanticVectors(
  queryVector: readonly number[],
  items: Record<string, { vector: readonly number[] }>,
  threshold: number,
  limit = 5,
): RankedMatch[] {
  const matches: RankedMatch[] = [];

  for (const [id, entry] of Object.entries(items)) {
    const score = cosineSimilarity(queryVector, entry.vector);
    if (score >= threshold) {
      matches.push({ id, score });
    }
  }

  return matches
    .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id))
    .slice(0, limit);
}
