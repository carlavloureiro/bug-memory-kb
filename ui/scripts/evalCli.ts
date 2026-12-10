import type { ModelPrefixes } from '../src/search/config.ts';
import { formatModelInput } from '../src/search/preprocessing.ts';
import {
  cosineSimilarity,
  rankLexicalDocuments,
  type LexicalDocument,
} from '../src/search/similarity.ts';
import type { EmbedBatchFn } from './embeddingsCli.ts';

export interface EvalCase {
  query: string;
  expectedId: string | null;
}

export interface EvalDoc {
  id: string;
  text: string;
  tags?: string[];
}

export interface EvalCaseResult {
  query: string;
  expectedId: string | null;
  topId: string | null;
  topScore: number;
  expectedRank: number | null;
  expectedScore: number | null;
}

export interface EvalSummary {
  modelName: string;
  top1Accuracy: number;
  top3Accuracy: number;
  minPositiveScore: number;
  maxNegativeScore: number;
  margin: number;
  cases: EvalCaseResult[];
}

export interface EvaluateModelOptions {
  modelName: string;
  prefixes: ModelPrefixes;
  docs: readonly EvalDoc[];
  dataset: readonly EvalCase[];
  embed: EmbedBatchFn;
}

function summarizeCases(
  modelName: string,
  cases: EvalCaseResult[],
): EvalSummary {
  const positives = cases.filter((c) => c.expectedId !== null);
  const negatives = cases.filter((c) => c.expectedId === null);

  const top1Hits = positives.filter((c) => c.expectedRank === 1).length;
  const top3Hits = positives.filter(
    (c) => c.expectedRank !== null && c.expectedRank <= 3,
  ).length;

  const minPositiveScore =
    positives.length > 0
      ? Math.min(...positives.map((c) => c.expectedScore ?? 0))
      : 0;
  const maxNegativeScore =
    negatives.length > 0 ? Math.max(...negatives.map((c) => c.topScore)) : 0;

  return {
    modelName,
    top1Accuracy: positives.length > 0 ? top1Hits / positives.length : 0,
    top3Accuracy: positives.length > 0 ? top3Hits / positives.length : 0,
    minPositiveScore,
    maxNegativeScore,
    margin: minPositiveScore - maxNegativeScore,
    cases,
  };
}

export async function evaluateSearchModel(
  options: EvaluateModelOptions,
): Promise<EvalSummary> {
  const passageInputs = options.docs.map(
    (doc) => `${options.prefixes.passage}${doc.text}`,
  );
  const queryInputs = options.dataset.map((item) =>
    formatModelInput(item.query, 'query', options.prefixes),
  );

  const docVectors = await options.embed(passageInputs);
  const queryVectors = await options.embed(queryInputs);

  const cases: EvalCaseResult[] = options.dataset.map((item, qIdx) => {
    const qVec = queryVectors[qIdx];
    const ranked = options.docs
      .map((doc, dIdx) => ({
        id: doc.id,
        score: cosineSimilarity(qVec, docVectors[dIdx]),
      }))
      .sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));

    const expectedIdx =
      item.expectedId === null
        ? -1
        : ranked.findIndex((r) => r.id === item.expectedId);

    return {
      query: item.query,
      expectedId: item.expectedId,
      topId: ranked[0]?.id ?? null,
      topScore: ranked[0]?.score ?? 0,
      expectedRank: expectedIdx === -1 ? null : expectedIdx + 1,
      expectedScore: expectedIdx === -1 ? null : ranked[expectedIdx].score,
    };
  });

  return summarizeCases(options.modelName, cases);
}

export function evaluateLexicalBaseline(
  docs: readonly LexicalDocument[],
  dataset: readonly EvalCase[],
): EvalSummary {
  const cases: EvalCaseResult[] = dataset.map((item) => {
    const ranked = rankLexicalDocuments(item.query, docs, docs.length);
    const expectedIdx =
      item.expectedId === null
        ? -1
        : ranked.findIndex((r) => r.id === item.expectedId);

    return {
      query: item.query,
      expectedId: item.expectedId,
      topId: ranked[0]?.id ?? null,
      topScore: ranked[0]?.score ?? 0,
      expectedRank: expectedIdx === -1 ? null : expectedIdx + 1,
      expectedScore: expectedIdx === -1 ? null : ranked[expectedIdx].score,
    };
  });

  return summarizeCases('lexical-baseline', cases);
}
