import { checkEmbeddingsIndex } from './embeddingsCli.ts';
import { BUGS_DIR, EMBEDDINGS_INDEX_PATH } from './paths.ts';

const result = checkEmbeddingsIndex({
  bugsDir: BUGS_DIR,
  indexPath: EMBEDDINGS_INDEX_PATH,
});

if (!result.ok) {
  console.error('Índice de embeddings desatualizado ou inválido:');
  for (const error of result.errors) {
    console.error(`- ${error}`);
  }
  process.exit(1);
}

console.log('Índice de embeddings sincronizado.');
