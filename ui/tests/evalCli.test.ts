import { describe, expect, it } from 'vitest';
import { evaluateSearchModel } from '../scripts/evalCli.ts';

describe('offline search evaluation seam', () => {
  it('computes top-1/top-3 accuracy and positive vs negative score separation', async () => {
    const docs = [
      { id: 'bug-blank', text: 'Tela branca ao voltar página' },
      { id: 'bug-save', text: 'Status não salva ao editar formulário' },
    ];

    const dataset = [
      { query: 'tela ficou branca no voltar', expectedId: 'bug-blank' },
      { query: 'salvei e o status sumiu', expectedId: 'bug-save' },
      { query: 'receita de bolo de cenoura', expectedId: null },
    ];

    const embed = async (texts: string[]): Promise<number[][]> =>
      texts.map((text) => {
        if (text.includes('branca') || text.includes('voltar')) return [1, 0, 0];
        if (text.includes('salva') || text.includes('salvei') || text.includes('status'))
          return [0, 1, 0];
        return [0, 0, 1];
      });

    const summary = await evaluateSearchModel({
      modelName: 'fake-model',
      prefixes: { query: 'query: ', passage: 'passage: ' },
      docs,
      dataset,
      embed,
    });

    expect(summary.top1Accuracy).toBe(1);
    expect(summary.top3Accuracy).toBe(1);
    expect(summary.minPositiveScore).toBeCloseTo(1, 5);
    expect(summary.maxNegativeScore).toBeCloseTo(0, 5);
  });
});
