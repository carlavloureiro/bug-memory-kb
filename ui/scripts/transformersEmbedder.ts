import { pipeline } from '@huggingface/transformers';
import type { EmbedBatchFn } from './embeddingsCli.ts';

export function createTransformersEmbedder(model: string): EmbedBatchFn {
  let extractorPromise: ReturnType<typeof pipeline<'feature-extraction'>> | null =
    null;

  return async (texts: string[]): Promise<number[][]> => {
    if (!extractorPromise) {
      extractorPromise = pipeline('feature-extraction', model, {
        dtype: 'q8',
      });
    }
    const extractor = await extractorPromise;
    const output = await extractor(texts, {
      pooling: 'mean',
      normalize: true,
    });
    return output.tolist() as number[][];
  };
}
