// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from 'styled-components';
import { HomePage } from '../src/App';
import { BugDetailPage } from '../src/pages/BugDetail';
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
        <Routes>
          <Route path="/" element={<HomePage searchDeps={searchDeps} />} />
          <Route path="/bugs/:bugId" element={<BugDetailPage />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

describe('semantic search UI seam', { timeout: 15000 }, () => {
  it('keeps search bar always visible, loads model on search intent without locking input, and shows spinner after clicking Buscar', async () => {
    const user = userEvent.setup({ delay: null });
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;
    Element.prototype.scrollTo = vi.fn();

    const loadDeferred = createDeferred<void>();
    const loadSpy = vi.fn(async (onProgress?: (progress: number) => void) => {
      onProgress?.(42);
      return loadDeferred.promise;
    });
    const embedQuery = vi.fn(async () => [1, 0, 0]);

    const client: EmbeddingClient = {
      load: loadSpy,
      embedQuery,
    };

    render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  searchDeps={{
                    embeddingClient: client,
                    loadEmbeddingsIndex: async () => createFakeIndex(),
                  }}
                />
              }
            />
            <Route path="/bugs/:bugId" element={<BugDetailPage />} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );

    // Search bar is visible on initial render, without starting model download
    const input = screen.getByRole('searchbox');
    const submit = screen.getByRole('button', { name: 'Buscar' });
    expect(input).toBeInTheDocument();
    expect(input).toBeEnabled();
    expect(submit).toBeEnabled();
    expect(loadSpy).not.toHaveBeenCalled();

    // Clicking Hero Pesquisar scrolls, focuses input, and starts loading silently
    await user.click(screen.getByRole('button', { name: 'Pesquisar' }));

    expect(scrollIntoViewMock).toHaveBeenCalled();
    expect(loadSpy).toHaveBeenCalledTimes(1);
    expect(input).toHaveFocus();
    expect(input).toBeEnabled();
    expect(submit).toBeEnabled();
    expect(screen.queryByText(/carregando/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(/preparando a busca semântica/i),
    ).not.toBeInTheDocument();

    // User can type and submit while model is still downloading
    await user.type(input, 'tela branca');
    await user.click(submit);

    expect(screen.getByRole('status', { name: /buscando/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /buscando/i })).toBeDisabled();
    expect(
      screen.queryByText(/preparando a busca semântica/i),
    ).not.toBeInTheDocument();

    loadDeferred.resolve();

    await waitFor(() => {
      expect(embedQuery).toHaveBeenCalledWith('query: tela branca');
      expect(screen.queryByRole('status', { name: /buscando/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeEnabled();
  });

  it('shows friendly first-time hint only if initial search stays loading after 2.5s', async () => {
    vi.useFakeTimers();
    try {
      const loadDeferred = createDeferred<void>();
      const embedQuery = vi.fn(async () => [1, 0, 0]);
      const client: EmbeddingClient = {
        load: vi.fn(async () => loadDeferred.promise),
        embedQuery,
      };

      renderHomePage({
        embeddingClient: client,
        loadEmbeddingsIndex: async () => createFakeIndex(),
      });

      const input = screen.getByRole('searchbox');
      const submit = screen.getByRole('button', { name: 'Buscar' });

      // Focusing and typing stay silent even past 2.5s
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: 'tela branca' } });
      await act(async () => {
        vi.advanceTimersByTime(3000);
      });
      expect(screen.queryByText(/carregando/i)).not.toBeInTheDocument();
      expect(
        screen.queryByText(
          'Preparando a busca semântica pela primeira vez — isso leva só alguns segundos.',
        ),
      ).not.toBeInTheDocument();

      // Clicking Buscar shows spinner immediately, without hint yet
      fireEvent.click(submit);
      expect(screen.getByRole('status', { name: /buscando/i })).toBeInTheDocument();
      await act(async () => {
        vi.advanceTimersByTime(2499);
      });
      expect(
        screen.queryByText(
          'Preparando a busca semântica pela primeira vez — isso leva só alguns segundos.',
        ),
      ).not.toBeInTheDocument();

      // After 2.5s still waiting on initial load, shows friendly hint
      await act(async () => {
        vi.advanceTimersByTime(1);
      });
      expect(
        screen.getByText(
          'Preparando a busca semântica pela primeira vez — isso leva só alguns segundos.',
        ),
      ).toBeInTheDocument();

      // Resolving hides both spinner and hint
      await act(async () => {
        loadDeferred.resolve();
        await Promise.resolve();
      });
      expect(
        screen.queryByText(
          'Preparando a busca semântica pela primeira vez — isso leva só alguns segundos.',
        ),
      ).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('triggers model load on input focus and onChange intent independently', async () => {
    const focusLoadSpy = vi.fn(async () => {});
    renderHomePage({
      embeddingClient: {
        load: focusLoadSpy,
        embedQuery: vi.fn(async () => [1, 0, 0]),
      },
      loadEmbeddingsIndex: async () => createFakeIndex(),
    });

    const focusInput = screen.getByRole('searchbox');
    expect(focusLoadSpy).not.toHaveBeenCalled();
    fireEvent.focus(focusInput);
    await waitFor(() => expect(focusLoadSpy).toHaveBeenCalledTimes(1));

    cleanup();

    const changeLoadSpy = vi.fn(async () => {});
    renderHomePage({
      embeddingClient: {
        load: changeLoadSpy,
        embedQuery: vi.fn(async () => [1, 0, 0]),
      },
      loadEmbeddingsIndex: async () => createFakeIndex(),
    });

    const changeInput = screen.getByRole('searchbox');
    expect(changeLoadSpy).not.toHaveBeenCalled();
    fireEvent.change(changeInput, { target: { value: 'erro' } });
    await waitFor(() => expect(changeLoadSpy).toHaveBeenCalledTimes(1));
  });

  it('shows spinner while embedQuery runs on an already-loaded model', async () => {
    const user = userEvent.setup({ delay: null });
    const embedDeferred = createDeferred<number[]>();
    const client: EmbeddingClient = {
      load: vi.fn(async () => {}),
      embedQuery: vi.fn(async () => embedDeferred.promise),
    };

    renderHomePage({
      embeddingClient: client,
      loadEmbeddingsIndex: async () => createFakeIndex(),
    });

    const input = screen.getByRole('searchbox');
    await user.type(input, 'minha tela sumiu');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    expect(await screen.findByRole('status', { name: /buscando/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /buscando/i })).toBeDisabled();

    embedDeferred.resolve([1, 0, 0]);

    await waitFor(() => {
      expect(screen.queryByRole('status', { name: /buscando/i })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('button', { name: 'Buscar' })).toBeEnabled();
  });

  it('ranks matches above threshold with qualitative bands, opens detail modal, and shows empty state below threshold', async () => {
    const user = userEvent.setup({ delay: null });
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
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  searchDeps={{
                    embeddingClient: client,
                    loadEmbeddingsIndex: async () => createFakeIndex(),
                  }}
                />
              }
            />
            <Route path="/bugs/:bugId" element={<BugDetailPage />} />
          </Routes>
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

    // Clicking a result navigates to the bug detail page
    await user.click(
      screen.getByRole('button', {
        name: 'Dashboard em branco por timing de montagem em micro-frontends',
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /dashboard em branco por timing de montagem em micro-frontends/i,
      }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Voltar para a listagem de bugs' }),
    );
    expect(screen.getByRole('searchbox')).toBeInTheDocument();

    // Below threshold -> empty state
    nextVector = [0, 0, 1];
    const returnedInput = screen.getByRole('searchbox');
    await user.clear(returnedInput);
    await user.type(returnedInput, 'receita de bolo de cenoura');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));

    await waitFor(() => {
      expect(
        screen.getByText('Nenhum bug parecido encontrado'),
      ).toBeInTheDocument();
    });
  });

  it('activates automatic lexical fallback when model fails to load and restores full list on clear', async () => {
    const user = userEvent.setup({ delay: null });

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
      await screen.findByRole('button', {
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
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /tela branca ao limpar campo no formulário/i,
      }),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Voltar para a listagem de bugs' }),
    );
    expect(screen.getByRole('searchbox')).toBeInTheDocument();

    // Out-of-scope query in lexical fallback shows empty state
    const returnedInput = screen.getByRole('searchbox');
    await user.clear(returnedInput);
    await user.type(returnedInput, 'receita de bolo');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(
      await screen.findByText('Nenhum bug parecido encontrado'),
    ).toBeInTheDocument();

    // Clearing search restores full list of all bugs and keeps search bar visible
    await user.click(screen.getByRole('button', { name: 'Limpar busca' }));
    expect(screen.getByRole('searchbox')).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('');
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
