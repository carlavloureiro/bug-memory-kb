import { pipeline } from '@huggingface/transformers';

type Extractor = Awaited<ReturnType<typeof pipeline<'feature-extraction'>>>;

type WorkerInbound =
  | { type: 'load'; model: string }
  | { type: 'embed'; id: number; text: string };

type WorkerOutbound =
  | { type: 'progress'; progress: number }
  | { type: 'loaded' }
  | { type: 'load-error'; message: string }
  | { type: 'embedded'; id: number; vector: number[] }
  | { type: 'embed-error'; id: number; message: string };

let extractorPromise: Promise<Extractor> | null = null;

function post(message: WorkerOutbound) {
  self.postMessage(message);
}

self.onmessage = async (event: MessageEvent<WorkerInbound>) => {
  const msg = event.data;

  if (msg.type === 'load') {
    try {
      if (!extractorPromise) {
        extractorPromise = pipeline('feature-extraction', msg.model, {
          dtype: 'q8',
          progress_callback: (info: { status?: string; progress?: number }) => {
            if (typeof info.progress === 'number') {
              post({
                type: 'progress',
                progress: Math.min(100, Math.round(info.progress)),
              });
            }
          },
        });
      }
      await extractorPromise;
      post({ type: 'loaded' });
    } catch (error) {
      extractorPromise = null;
      post({
        type: 'load-error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
    return;
  }

  if (msg.type === 'embed') {
    try {
      if (!extractorPromise) {
        throw new Error('Modelo de busca ainda não foi carregado.');
      }
      const extractor = await extractorPromise;
      const output = await extractor(msg.text, {
        pooling: 'mean',
        normalize: true,
      });
      const rows = output.tolist() as number[][];
      post({ type: 'embedded', id: msg.id, vector: rows[0] ?? [] });
    } catch (error) {
      post({
        type: 'embed-error',
        id: msg.id,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
};
