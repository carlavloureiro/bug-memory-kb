import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readBugNotes } from './embeddingsCli.ts';
import {
  evaluateLexicalBaseline,
  evaluateSearchModel,
  type EvalCase,
  type EvalSummary,
} from './evalCli.ts';
import { BUGS_DIR } from './paths.ts';
import { createTransformersEmbedder } from './transformersEmbedder.ts';

function printSummary(summary: EvalSummary) {
  console.log(`\n=== ${summary.modelName} ===`);
  console.log(
    `Top-1: ${(summary.top1Accuracy * 100).toFixed(1)}% | Top-3: ${(summary.top3Accuracy * 100).toFixed(1)}%`,
  );
  console.log(
    `Min positive score: ${summary.minPositiveScore.toFixed(4)} | Max negative score: ${summary.maxNegativeScore.toFixed(4)} | Margin: ${summary.margin.toFixed(4)}`,
  );
  for (const c of summary.cases) {
    const label = c.expectedId ?? '(fora de escopo)';
    const status =
      c.expectedId === null
        ? `top=${c.topId} (${c.topScore.toFixed(4)})`
        : `rank=${c.expectedRank} expected=${c.expectedScore?.toFixed(4)} top=${c.topId} (${c.topScore.toFixed(4)})`;
    console.log(`  - "${c.query}" [${label}] -> ${status}`);
  }
}

async function main() {
  const datasetPath = resolve(
    dirname(fileURLToPath(import.meta.url)),
    'eval-dataset.json',
  );
  const dataset = JSON.parse(readFileSync(datasetPath, 'utf8')) as EvalCase[];
  const docs = readBugNotes(BUGS_DIR).map((n) => ({
    id: n.id,
    text: n.indexableText,
  }));

  const lexical = evaluateLexicalBaseline(docs, dataset);
  printSummary(lexical);

  const candidates = [
    {
      modelName: 'Xenova/multilingual-e5-small',
      prefixes: { query: 'query: ', passage: 'passage: ' },
    },
    {
      modelName: 'Xenova/paraphrase-multilingual-MiniLM-L12-v2',
      prefixes: { query: '', passage: '' },
    },
  ];

  for (const candidate of candidates) {
    const summary = await evaluateSearchModel({
      modelName: candidate.modelName,
      prefixes: candidate.prefixes,
      docs,
      dataset,
      embed: createTransformersEmbedder(candidate.modelName),
    });
    printSummary(summary);
  }
}

main().catch((error) => {
  console.error('Erro na avaliação offline:', error);
  process.exit(1);
});
