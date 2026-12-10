// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { HomePage } from '../src/App';
import { theme } from '../src/styles/theme';
import type { EmbeddingsIndex } from '../src/search/config';
import type { EmbeddingClient } from '../src/search/types';

afterEach(() => {
  cleanup();
});

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createFakeIndex(): EmbeddingsIndex {
  return {
    model: 'Xenova/multilingual-e5-small',
    dimensions: 3,
    preprocessingVersion: 'v1',
    prefixes: { query: 'query: ', passage: 'passage: ' },
    items: {
      '2026-11-26-dashboard-em-branco': { hash: 'h1', vector: [1, 0, 0] },
      '2026-12-02-campo-hospital-tela-branca': { hash: 'h2', vector: [0.85, 0.526, 0] },
      '2026-12-03-status-usuario-sobrescrito-ao-salvar': {
        hash: 'h3',
        vector: [0, 1, 0],
      },
    },
  };
}

function renderHomePage(searchDeps: {
  embeddingClient: EmbeddingClient;
  loadEmbeddingsIndex: () => Promise<EmbeddingsIndex>;
}) {
  Element.prototype.scrollIntoView = vi.fn();
  Element.prototype.scrollTo = vi.fn();
  return render(
    <ThemeProvider theme={theme}>
      <MemoryRouter>
        <HomePage searchDeps={searchDeps} />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('semantic search UI seam', () => {
  it('loads model on demand only after clicking Pesquisar, locks input during download, and unlocks when ready', async () => {
    const user = userEvent.setup();
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;
    Element.prototype.scrollTo = vi.fn();

    const loadDeferred = createDeferred<void>();
    const loadSpy = vi.fn(async (onProgress?: (progress: number) => void) => {
      onProgress?.(42);
      return loadDeferred.promise;
    });

    const client: EmbeddingClient = {
      load: loadSpy,
      embedQuery: vi.fn(async () => [1, 0, 0]),
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <HomePage
            searchDeps={{
              embeddingClient: client,
              loadEmbeddingsIndex: async () => createFakeIndex(),
            }}
          />
        </MemoryRouter>
      </ThemeProvider>,
    );

    expect(loadSpy).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: 'Pesquisar' }));

    expect(scrollIntoViewMock).toHaveBeenCalled();
    expect(loadSpy).toHaveBeenCalledTimes(1);

    const input = screen.getByRole('searchbox');
    const submit = screen.getByRole('button', { name: 'Buscar' });
    expect(input).toBeDisabled();
    expect(submit).toBeDisabled();
    expect(screen.getByText(/carregando/i)).toBeInTheDocument();

    loadDeferred.resolve();

    await waitFor(() => {
      expect(input).toBeEnabled();
      expect(submit).toBeEnabled();
    });
  });

  it('ranks matches above threshold with qualitative bands, opens detail modal, and shows empty state below threshold', async () => {
    const user = userEvent.setup();
    Element.prototype.scrollIntoView = vi.fn();

    let nextVector = [1, 0, 0];
    const embedQuery = vi.fn(async () => nextVector);

    const client: EmbeddingClient = {
      load: vi.fn(async () => {}),
      embedQuery,
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <HomePage
            searchDeps={{
              embeddingClient: client,
              loadEmbeddingsIndex: async () => createFakeIndex(),
            }}
          />
        </MemoryRouter>
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Pesquisar' }));
    const input = screen.getByRole('searchbox');
    await waitFor(() => expect(input).toBeEnabled());

    await user.type(input, 'minha tela sumiu');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    await waitFor(() => {
      expect(embedQuery).toHaveBeenCalledWith('query: minha tela sumiu');
    });

    expect(
      screen.getByRole('button', {
        name: 'Dashboard em branco por timing de montagem em micro-frontends',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Tela branca ao limpar campo no formulário',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'Alteração de status de usuário sobrescrita ao salvar cadastro',
      }),
    ).not.toBeInTheDocument();

    expect(screen.getByText('Muito parecido')).toBeInTheDocument();
    expect(screen.getByText('Parecido')).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();

    // Clicking a result opens the existing details modal
    await user.click(
      screen.getByRole('button', {
        name: 'Dashboard em branco por timing de montagem em micro-frontends',
      }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Fechar painel de detalhes' }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Below threshold -> empty state
    nextVector = [0, 0, 1];
    await user.clear(input);
    await user.type(input, 'receita de bolo de cenoura');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    await waitFor(() => {
      expect(
        screen.getByText('Nenhum bug parecido encontrado'),
      ).toBeInTheDocument();
    });
  });

  it('activates automatic lexical fallback when model fails to load and restores full list on clear', async () => {
    const user = userEvent.setup();

    const failingClient: EmbeddingClient = {
      load: vi.fn(async () => {
        throw new Error('Network offline');
      }),
      embedQuery: vi.fn(async () => [0, 0, 0]),
    };

    renderHomePage({
      embeddingClient: failingClient,
      loadEmbeddingsIndex: async () => createFakeIndex(),
    });

    // Switch to Conceitos tab first to ensure Pesquisar switches back to Bugs
    await user.click(screen.getByRole('tab', { name: 'Conceitos' }));
    expect(
      screen.queryByRole('button', {
        name: 'Tela branca ao limpar campo no formulário',
      }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pesquisar' }));

    const input = await screen.findByRole('searchbox');
    await waitFor(() => expect(input).toBeEnabled());
    expect(screen.getByText(/palavras-chave/i)).toBeInTheDocument();

    // Lexical fallback finds matching bug and opens details modal
    await user.type(input, 'apagar caractere backspace');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(
      screen.getByRole('button', {
        name: 'Tela branca ao limpar campo no formulário',
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', {
        name: 'Alteração de status de usuário sobrescrita ao salvar cadastro',
      }),
    ).not.toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: 'Tela branca ao limpar campo no formulário',
      }),
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Fechar painel de detalhes' }),
    );

    // Out-of-scope query in lexical fallback shows empty state
    await user.clear(input);
    await user.type(input, 'receita de bolo');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(
      screen.getByText('Nenhum bug parecido encontrado'),
    ).toBeInTheDocument();

    // Clearing/closing search restores full list of all bugs
    await user.click(screen.getByRole('button', { name: 'Limpar busca' }));
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Dashboard em branco por timing de montagem em micro-frontends',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Tela branca ao limpar campo no formulário',
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Alteração de status de usuário sobrescrita ao salvar cadastro',
      }),
    ).toBeInTheDocument();
  });
});
