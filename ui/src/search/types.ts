import type { EmbeddingsIndex, RelevanceBand } from './config.ts';

export interface EmbeddingClient {
  load(onProgress?: (progress: number) => void): Promise<void>;
  embedQuery(text: string): Promise<number[]>;
}

export interface SearchDeps {
  embeddingClient?: EmbeddingClient;
  loadEmbeddingsIndex?: () => Promise<EmbeddingsIndex>;
}

export interface SearchResultItem {
  id: string;
  relevance: RelevanceBand;
  mode: 'semantic' | 'lexical';
}
