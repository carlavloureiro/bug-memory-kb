export type RelevanceBand = 'Muito parecido' | 'Parecido';

export interface ModelPrefixes {
  query: string;
  passage: string;
}

export interface SearchModelConfig {
  model: string;
  dimensions: number;
  preprocessingVersion: string;
  prefixes: ModelPrefixes;
  vectorPrecision: number;
  similarityThreshold: number;
  highRelevanceThreshold: number;
  lexicalThreshold: number;
  lexicalHighRelevanceThreshold: number;
}

export interface EmbeddingEntry {
  hash: string;
  vector: number[];
}

export interface EmbeddingsIndex {
  model: string;
  dimensions: number;
  preprocessingVersion: string;
  prefixes: ModelPrefixes;
  items: Record<string, EmbeddingEntry>;
}

export const SEARCH_CONFIG: SearchModelConfig = {
  model: 'Xenova/multilingual-e5-small',
  dimensions: 384,
  preprocessingVersion: 'v1',
  prefixes: {
    query: 'query: ',
    passage: 'passage: ',
  },
  vectorPrecision: 5,
  similarityThreshold: 0.84,
  highRelevanceThreshold: 0.87,
  lexicalThreshold: 0.3,
  lexicalHighRelevanceThreshold: 0.6,
};
