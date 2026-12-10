import { SEARCH_CONFIG } from '../src/search/config.ts';
import { generateEmbeddingsIndex } from './embeddingsCli.ts';
import { BUGS_DIR, EMBEDDINGS_INDEX_PATH } from './paths.ts';
import { createTransformersEmbedder } from './transformersEmbedder.ts';

async function main() {
  const embed = createTransformersEmbedder(SEARCH_CONFIG.model);
  const result = await generateEmbeddingsIndex({
    bugsDir: BUGS_DIR,
    indexPath: EMBEDDINGS_INDEX_PATH,
    embed,
  });

  console.log(
    `Índice atualizado (${result.total} bugs): ${result.updated.length} atualizados, ${result.unchanged.length} inalterados, ${result.removed.length} removidos.`,
  );
  if (result.updated.length > 0) {
    console.log(`Atualizados: ${result.updated.join(', ')}`);
  }
  if (result.removed.length > 0) {
    console.log(`Removidos: ${result.removed.join(', ')}`);
  }
}

main().catch((error) => {
  console.error('Erro ao gerar índice de embeddings:', error);
  process.exit(1);
});
