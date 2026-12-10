import { SEARCH_CONFIG, type EmbeddingsIndex } from './config.ts';
import type { EmbeddingClient } from './types.ts';

type WorkerOutbound =
  | { type: 'progress'; progress: number }
  | { type: 'loaded' }
  | { type: 'load-error'; message: string }
  | { type: 'embedded'; id: number; vector: number[] }
  | { type: 'embed-error'; id: number; message: string };

export function createWorkerEmbeddingClient(
  model: string = SEARCH_CONFIG.model,
): EmbeddingClient {
  let worker: Worker | null = null;
  let loadPromise: Promise<void> | null = null;
  let nextEmbedId = 1;
  const pendingEmbeds = new Map<
    number,
    { resolve: (vec: number[]) => void; reject: (err: Error) => void }
  >();
  let progressListeners: Array<(progress: number) => void> = [];
  let resolveLoad: (() => void) | null = null;
  let rejectLoad: ((err: Error) => void) | null = null;

  const ensureWorker = () => {
    if (worker) return worker;
    if (typeof Worker === 'undefined') {
      throw new Error('Web Workers não são suportados neste navegador.');
    }

    worker = new Worker(new URL('./embeddingWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent<WorkerOutbound>) => {
      const msg = event.data;
      if (msg.type === 'progress') {
        for (const listener of progressListeners) {
          listener(msg.progress);
        }
      } else if (msg.type === 'loaded') {
        resolveLoad?.();
        resolveLoad = null;
        rejectLoad = null;
        progressListeners = [];
      } else if (msg.type === 'load-error') {
        rejectLoad?.(new Error(msg.message));
        resolveLoad = null;
        rejectLoad = null;
        loadPromise = null;
        progressListeners = [];
      } else if (msg.type === 'embedded') {
        const pending = pendingEmbeds.get(msg.id);
        pendingEmbeds.delete(msg.id);
        pending?.resolve(msg.vector);
      } else if (msg.type === 'embed-error') {
        const pending = pendingEmbeds.get(msg.id);
        pendingEmbeds.delete(msg.id);
        pending?.reject(new Error(msg.message));
      }
    };

    worker.onerror = (event) => {
      const error = new Error(event.message || 'Falha no Web Worker de busca.');
      rejectLoad?.(error);
      resolveLoad = null;
      rejectLoad = null;
      loadPromise = null;
      for (const pending of pendingEmbeds.values()) {
        pending.reject(error);
      }
      pendingEmbeds.clear();
    };

    return worker;
  };

  return {
    load(onProgress) {
      if (onProgress) {
        progressListeners.push(onProgress);
      }
      if (loadPromise) return loadPromise;

      loadPromise = new Promise<void>((resolve, reject) => {
        try {
          const activeWorker = ensureWorker();
          resolveLoad = resolve;
          rejectLoad = reject;
          activeWorker.postMessage({ type: 'load', model });
        } catch (error) {
          loadPromise = null;
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });

      return loadPromise;
    },

    embedQuery(text) {
      return new Promise<number[]>((resolve, reject) => {
        try {
          const activeWorker = ensureWorker();
          const id = nextEmbedId++;
          pendingEmbeds.set(id, { resolve, reject });
          activeWorker.postMessage({ type: 'embed', id, text });
        } catch (error) {
          reject(error instanceof Error ? error : new Error(String(error)));
        }
      });
    },
  };
}

let cachedIndexPromise: Promise<EmbeddingsIndex> | null = null;

export function fetchEmbeddingsIndex(): Promise<EmbeddingsIndex> {
  if (!cachedIndexPromise) {
    const baseUrl = import.meta.env.BASE_URL ?? '/';
    const url = `${baseUrl.replace(/\/$/, '')}/data/embeddings.json`;
    cachedIndexPromise = fetch(url).then(async (response) => {
      if (!response.ok) {
        throw new Error(`Falha ao carregar índice de embeddings (${response.status})`);
      }
      return (await response.json()) as EmbeddingsIndex;
    });
  }
  return cachedIndexPromise;
}
