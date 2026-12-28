import { forwardRef, Fragment, memo, useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import type { GraphNode } from '../../types/graph';
import { MarkdownView } from '../../components/MarkdownView';
import { loadNotes } from '../../data/loadNotes';
import { SEARCH_CONFIG, type EmbeddingsIndex } from '../../search/config';
import { buildIndexableText, formatModelInput } from '../../search/preprocessing';
import { BugLoaderArea } from '../../components/BugLoader';
import {
  getRelevanceBand,
  rankLexicalDocuments,
  rankSemanticVectors,
} from '../../search/similarity';
import type { SearchDeps, SearchResultItem } from '../../search/types';
import {
  createWorkerEmbeddingClient,
  fetchEmbeddingsIndex,
} from '../../search/workerClient';
import * as S from './styles';

type ActiveTab = 'bugs' | 'conceitos';
type ModelStatus = 'idle' | 'loading' | 'ready' | 'fallback';

interface BugPageProps {
  id?: string;
  searchOpen?: boolean;
  searchTrigger?: number;
  onCloseSearch?: () => void;
  searchDeps?: SearchDeps;
}

interface NoteDetailsContentProps {
  node: GraphNode;
  connectedNodes: GraphNode[];
  onSelectNote: (id: string) => void;
  onClose: () => void;
}

function formatRowNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function NoteDetailsContent({
  node,
  connectedNodes,
  onSelectNote,
  onClose,
}: NoteDetailsContentProps) {
  const hasMetadata = Boolean(
    node.date ||
      node.projeto ||
      node.area ||
      (node.stack && node.stack.length > 0) ||
      (node.conceitos && node.conceitos.length > 0) ||
      (node.tags && node.tags.length > 0)
  );

  return (
    <>
      <S.PanelHeader>
        <S.Badge $isBug={node.type === 'bug'}>
          {node.type === 'bug' ? 'Bug' : 'Conceito'}
        </S.Badge>
        <S.CloseButton
          type="button"
          onClick={onClose}
          aria-label="Fechar painel de detalhes"
        >
          Fechar
        </S.CloseButton>
      </S.PanelHeader>

      <S.PanelTitle aria-live="polite">{node.title}</S.PanelTitle>

      {hasMetadata && (
        <S.MetadataSection>
          {node.date && (
            <S.MetadataItem>
              <span className="label">Data:</span>
              <span>{node.date}</span>
            </S.MetadataItem>
          )}
          {node.projeto && (
            <S.MetadataItem>
              <span className="label">Projeto:</span>
              <span>{node.projeto}</span>
            </S.MetadataItem>
          )}
          {node.area && (
            <S.MetadataItem>
              <span className="label">Área:</span>
              <span>{node.area}</span>
            </S.MetadataItem>
          )}
          {node.stack && node.stack.length > 0 && (
            <S.ChipGroup>
              <S.ChipLabel>Stack</S.ChipLabel>
              <S.ChipList>
                {node.stack.map((item) => (
                  <S.Chip key={item}>{item}</S.Chip>
                ))}
              </S.ChipList>
            </S.ChipGroup>
          )}
          {node.conceitos && node.conceitos.length > 0 && (
            <S.ChipGroup>
              <S.ChipLabel>Conceitos</S.ChipLabel>
              <S.ChipList>
                {node.conceitos.map((conceito) => (
                  <S.ChipButton
                    key={conceito}
                    type="button"
                    onClick={() => onSelectNote(conceito)}
                  >
                    {conceito}
                  </S.ChipButton>
                ))}
              </S.ChipList>
            </S.ChipGroup>
          )}
          {node.tags && node.tags.length > 0 && (
            <S.ChipGroup>
              <S.ChipLabel>Tags</S.ChipLabel>
              <S.ChipList>
                {node.tags.map((tag) => (
                  <S.Chip key={tag}>#{tag}</S.Chip>
                ))}
              </S.ChipList>
            </S.ChipGroup>
          )}
        </S.MetadataSection>
      )}

      <S.ContentSection>
        <MarkdownView body={node.body} onSelectNote={onSelectNote} />
      </S.ContentSection>

      <S.ConnectedSection>
        <S.ConnectedTitle>
          Notas conectadas ({connectedNodes.length})
        </S.ConnectedTitle>
        {connectedNodes.length > 0 ? (
          <S.ConnectedList>
            {connectedNodes.map((conn) => (
              <li key={conn.id}>
                <S.ConnectedItemButton
                  type="button"
                  onClick={() => onSelectNote(conn.id)}
                  aria-label={`Selecionar nota ${conn.title}`}
                >
                  <span>{conn.title}</span>
                  <S.ConnectedItemType $isBug={conn.type === 'bug'}>
                    {conn.type === 'bug' ? 'Bug' : 'Conceito'}
                  </S.ConnectedItemType>
                </S.ConnectedItemButton>
              </li>
            ))}
          </S.ConnectedList>
        ) : (
          <S.EmptyConnected>Nenhuma nota conectada diretamente.</S.EmptyConnected>
        )}
      </S.ConnectedSection>
    </>
  );
}

const SymptomMarkdown = memo(function SymptomMarkdown({
  symptom,
  onSelectNote,
}: {
  symptom?: string;
  onSelectNote: (id: string) => void;
}) {
  if (!symptom) return null;

  return (
    <Markdown
      urlTransform={(url) =>
        url.startsWith('wikilink:') ? url : defaultUrlTransform(url)
      }
      components={{
        a: ({ href, children }) => {
          if (href && href.startsWith('wikilink:')) {
            const noteId = href.replace(/^wikilink:/, '');
            return (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectNote(noteId);
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: 'inherit',
                  font: 'inherit',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                {children}
              </button>
            );
          }

          return (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              {children}
            </a>
          );
        },
      }}
    >
      {symptom}
    </Markdown>
  );
});

const FOLDER_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'bugs', label: 'Bugs' },
  { id: 'conceitos', label: 'Conceitos' },
];

export const BugPage = forwardRef<HTMLElement, BugPageProps>(
  function BugPage(
    { id, searchOpen = false, searchTrigger = 0, onCloseSearch, searchDeps },
    ref,
  ) {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<ActiveTab>('bugs');
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [modelStatus, setModelStatus] = useState<ModelStatus>('idle');
    const [showSlowSearchHint, setShowSlowSearchHint] = useState(false);
    const [queryText, setQueryText] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
    const panelRef = useRef<HTMLDivElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const indexRef = useRef<EmbeddingsIndex | null>(null);
    const isMountedRef = useRef(true);
    const loadPromiseRef = useRef<Promise<'ready' | 'fallback'> | null>(null);
    const latestSubmitIdRef = useRef(0);
    const pendingFocusRef = useRef(false);
    const defaultClientRef = useRef<ReturnType<typeof createWorkerEmbeddingClient> | null>(
      null,
    );
    const getEmbeddingClient = () => {
      if (searchDeps?.embeddingClient) return searchDeps.embeddingClient;
      if (!defaultClientRef.current) {
        defaultClientRef.current = createWorkerEmbeddingClient();
      }
      return defaultClientRef.current;
    };
    const loadIndexFn = searchDeps?.loadEmbeddingsIndex ?? fetchEmbeddingsIndex;
    const data = useMemo(() => loadNotes(), []);

    const startModelLoad = (): Promise<'ready' | 'fallback'> => {
      if (loadPromiseRef.current) return loadPromiseRef.current;

      setModelStatus('loading');

      const promise = Promise.all([
        loadIndexFn(),
        getEmbeddingClient().load(),
      ])
        .then(([loadedIndex]): 'ready' | 'fallback' => {
          const isCompatible =
            loadedIndex.model === SEARCH_CONFIG.model &&
            loadedIndex.preprocessingVersion === SEARCH_CONFIG.preprocessingVersion &&
            Boolean(loadedIndex.prefixes);
          if (!isCompatible) {
            if (isMountedRef.current) {
              setModelStatus('fallback');
            }
            return 'fallback';
          }
          indexRef.current = loadedIndex;
          if (isMountedRef.current) {
            setModelStatus('ready');
          }
          return 'ready';
        })
        .catch((): 'fallback' => {
          if (isMountedRef.current) {
            setModelStatus('fallback');
          }
          return 'fallback';
        });

      loadPromiseRef.current = promise;
      return promise;
    };

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
      };
    }, []);

    useEffect(() => {
      if (!isSearching || modelStatus !== 'loading') {
        setShowSlowSearchHint(false);
        return;
      }

      const timer = window.setTimeout(() => {
        if (isMountedRef.current) {
          setShowSlowSearchHint(true);
        }
      }, 2500);

      return () => {
        window.clearTimeout(timer);
      };
    }, [isSearching, modelStatus]);

    useEffect(() => {
      if (panelRef.current) {
        panelRef.current.scrollTo({ top: 0, behavior: 'instant' });
      }
      if (modalRef.current) {
        modalRef.current.scrollTo({ top: 0, behavior: 'instant' });
      }
    }, [selectedNodeId]);

    useEffect(() => {
      if (activeTab !== 'bugs' || !selectedNodeId) return;

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setSelectedNodeId(null);
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTab, selectedNodeId]);

    const selectedNode = useMemo(() => {
      if (!selectedNodeId || !data) return null;
      return data.nodes.find((n) => n.id === selectedNodeId) || null;
    }, [selectedNodeId, data]);

    const connectedNodes = useMemo(() => {
      if (!selectedNodeId || !data) return [];
      const connectedIds = new Set<string>();

      for (const edge of data.edges) {
        const sourceId =
          typeof edge.source === 'object' && edge.source !== null
            ? (edge.source as { id: string }).id
            : edge.source;
        const targetId =
          typeof edge.target === 'object' && edge.target !== null
            ? (edge.target as { id: string }).id
            : edge.target;

        if (sourceId === selectedNodeId) {
          connectedIds.add(targetId);
        } else if (targetId === selectedNodeId) {
          connectedIds.add(sourceId);
        }
      }

      return Array.from(connectedIds)
        .map((nodeId) => data.nodes.find((n) => n.id === nodeId))
        .filter((n): n is GraphNode => Boolean(n));
    }, [selectedNodeId, data]);

    const bugs = useMemo(
      () => data.nodes.filter((n) => n.type === 'bug'),
      [data]
    );

    const bugsById = useMemo(
      () => new Map(bugs.map((bug) => [bug.id, bug])),
      [bugs]
    );

    const lexicalDocs = useMemo(
      () =>
        bugs.map((bug) => ({
          id: bug.id,
          text: buildIndexableText(bug.title, bug.symptom),
          tags: [...(bug.tags ?? []), ...(bug.stack ?? [])],
        })),
      [bugs]
    );

    const conceitos = useMemo(
      () => data.nodes.filter((n) => n.type === 'conceito'),
      [data]
    );

    const nodesById = useMemo(
      () => new Map(data.nodes.map((n) => [n.id, n])),
      [data]
    );

    useEffect(() => {
      if (!searchOpen && searchTrigger === 0) return;

      startModelLoad();
      if (activeTab !== 'bugs') {
        pendingFocusRef.current = true;
        setActiveTab('bugs');
        return;
      }
      searchInputRef.current?.focus();
    }, [searchOpen, searchTrigger]);

    useEffect(() => {
      if (activeTab === 'bugs' && pendingFocusRef.current) {
        pendingFocusRef.current = false;
        searchInputRef.current?.focus();
      }
    }, [activeTab]);

    const handleTabChange = (tab: ActiveTab) => {
      setActiveTab(tab);
      setSelectedNodeId(null);
    };

    const handleSelectNote = useCallback(
      (noteId: string) => {
        const target = nodesById.get(noteId);
        if (!target) return;
        if (target.type === 'bug') {
          setSelectedNodeId(null);
          navigate(`/bugs/${target.id}`);
          return;
        }
        setSelectedNodeId(target.id);
      },
      [nodesById, navigate],
    );

    const handleClearOrCloseSearch = () => {
      latestSubmitIdRef.current += 1;
      setIsSearching(false);
      setQueryText('');
      setHasSearched(false);
      setSearchResults([]);
      onCloseSearch?.();
    };

    const handleSearchSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = queryText.trim();
      if (!trimmed || isSearching) {
        return;
      }

      const submitId = ++latestSubmitIdRef.current;
      setIsSearching(true);
      try {
        const status = await startModelLoad();
        if (!isMountedRef.current || submitId !== latestSubmitIdRef.current) {
          return;
        }

        if (status === 'ready' && indexRef.current) {
          const index = indexRef.current;
          const formatted = formatModelInput(trimmed, 'query', index.prefixes);
          const queryVector = await getEmbeddingClient().embedQuery(formatted);
          if (!isMountedRef.current || submitId !== latestSubmitIdRef.current) {
            return;
          }
          const matches = rankSemanticVectors(
            queryVector,
            index.items,
            SEARCH_CONFIG.similarityThreshold,
            5,
          );
          setSearchResults(
            matches.map((match) => ({
              id: match.id,
              relevance: getRelevanceBand(match.score, 'semantic'),
              mode: 'semantic',
            })),
          );
          setHasSearched(true);
          return;
        }
      } catch {
        if (!isMountedRef.current || submitId !== latestSubmitIdRef.current) {
          return;
        }
        loadPromiseRef.current = Promise.resolve('fallback');
        setModelStatus('fallback');
      } finally {
        if (isMountedRef.current && submitId === latestSubmitIdRef.current) {
          setIsSearching(false);
        }
      }

      if (!isMountedRef.current || submitId !== latestSubmitIdRef.current) {
        return;
      }
      const lexicalMatches = rankLexicalDocuments(
        trimmed,
        lexicalDocs,
        5,
        SEARCH_CONFIG.lexicalThreshold,
      );
      setSearchResults(
        lexicalMatches.map((match) => ({
          id: match.id,
          relevance: getRelevanceBand(match.score, 'lexical'),
          mode: 'lexical',
        })),
      );
      setHasSearched(true);
    };

    const displayedBugs = hasSearched
      ? searchResults
          .map((result) => {
            const bug = bugsById.get(result.id);
            return bug ? { bug, relevance: result.relevance } : null;
          })
          .filter(
            (entry): entry is { bug: GraphNode; relevance: SearchResultItem['relevance'] } =>
              Boolean(entry),
          )
      : bugs.map((bug) => ({ bug, relevance: undefined }));

    return (
      <S.PageContainer ref={ref} id={id} aria-label="Listagem de bugs e conceitos">
        <S.FolderTabsBar>
          <S.FolderTabsInner role="tablist" aria-label="Seções da base de conhecimento">
            {FOLDER_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <S.FolderTabButton
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  $active={isActive}
                  onClick={() => handleTabChange(tab.id)}
                >
                  <S.FolderTabLabel>{tab.label}</S.FolderTabLabel>
                </S.FolderTabButton>
              );
            })}
          </S.FolderTabsInner>
        </S.FolderTabsBar>

        <S.SectionContent>
          {data.nodes.length === 0 && (
            <S.StateContainer>
              <S.StateMessage>Nenhuma nota encontrada.</S.StateMessage>
            </S.StateContainer>
          )}

          {data.nodes.length > 0 && activeTab === 'bugs' && (
            <div role="tabpanel" aria-label="Bugs">
              <S.SearchSection aria-label="Busca semântica de bugs">
                <S.SearchHeader>
                  <S.SearchTitle>Encontre um bug</S.SearchTitle>
                  <S.SearchSubtitle>Descreva o problema com suas palavras</S.SearchSubtitle>
                </S.SearchHeader>

                <S.SearchForm onSubmit={handleSearchSubmit}>
                  <S.SearchInputWrapper>
                    <S.SearchIcon aria-hidden="true">
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
                        <path
                          d="M20 20l-4.05-4.05"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                    </S.SearchIcon>
                    <S.SearchInput
                      ref={searchInputRef}
                      type="search"
                      value={queryText}
                      onFocus={startModelLoad}
                      onChange={(e) => {
                        const value = e.target.value;
                        startModelLoad();
                        setQueryText(value);
                        if (value.trim() === '' && hasSearched) {
                          setHasSearched(false);
                          setSearchResults([]);
                        }
                      }}
                      placeholder="Ex.: minha tela fica branca quando clico em voltar"
                      aria-label="Descreva o problema"
                    />
                  </S.SearchInputWrapper>
                  <S.SearchSubmitButton
                    type="submit"
                    disabled={isSearching}
                    aria-busy={isSearching}
                  >
                    {isSearching ? (
                      <>
                        <S.Spinner role="status" aria-label="Buscando bugs" />
                        <span>Buscando...</span>
                      </>
                    ) : (
                      'Buscar'
                    )}
                  </S.SearchSubmitButton>
                </S.SearchForm>

                <S.SearchStatus aria-live="polite">
                  {showSlowSearchHint &&
                    modelStatus === 'loading' &&
                    'Preparando a busca semântica pela primeira vez — isso leva só alguns segundos.'}
                  {modelStatus === 'fallback' &&
                    'Busca semântica indisponível neste momento; usando busca por palavras-chave.'}
                </S.SearchStatus>
              </S.SearchSection>

              <BugLoaderArea
                open={isSearching}
                onCancel={() => {
                  latestSubmitIdRef.current += 1;
                  setIsSearching(false);
                }}
              >
                {hasSearched && displayedBugs.length === 0 && (
                  <S.SearchEmpty>Nenhum bug parecido encontrado</S.SearchEmpty>
                )}
                <S.BugsList>
                  {displayedBugs.map(({ bug, relevance }, index) => {
                    const isDark = index % 2 === 1;
                    return (
                      <S.BugRow
                        key={bug.id}
                        $isDark={isDark}
                        onClick={() => navigate(`/bugs/${bug.id}`)}
                      >
                        <S.BugNumber>{formatRowNumber(index)}</S.BugNumber>

                        <S.BugInfoColumn>
                          {relevance && (
                            <S.RelevanceBadge>{relevance}</S.RelevanceBadge>
                          )}
                          <S.BugTitleButton
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/bugs/${bug.id}`);
                            }}
                          >
                            {bug.title}
                          </S.BugTitleButton>

                          {((bug.stack && bug.stack.length > 0) ||
                            (bug.conceitos && bug.conceitos.length > 0)) && (
                            <S.BugMetaBlock $isDark={isDark}>
                              {bug.stack && bug.stack.length > 0 && (
                                <S.BugMetaRow>
                                  <S.BugMetaLabel>Stack:</S.BugMetaLabel>
                                  <span>{bug.stack.join(', ')}</span>
                                </S.BugMetaRow>
                              )}
                              {bug.conceitos && bug.conceitos.length > 0 && (
                                <S.BugMetaRow>
                                  <S.BugMetaLabel>Conceitos:</S.BugMetaLabel>
                                  <span>
                                    {bug.conceitos.map((conceito, cIdx) => (
                                      <Fragment key={conceito}>
                                        {cIdx > 0 && ', '}
                                        <S.ConceptInlineButton
                                          type="button"
                                          $isDark={isDark}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            handleSelectNote(conceito);
                                          }}
                                        >
                                          {conceito}
                                        </S.ConceptInlineButton>
                                      </Fragment>
                                    ))}
                                  </span>
                                </S.BugMetaRow>
                              )}
                            </S.BugMetaBlock>
                          )}
                        </S.BugInfoColumn>

                        <S.BugSymptomColumn $isDark={isDark}>
                          <SymptomMarkdown
                            symptom={bug.symptom}
                            onSelectNote={handleSelectNote}
                          />
                        </S.BugSymptomColumn>
                      </S.BugRow>
                    );
                  })}
                </S.BugsList>
              </BugLoaderArea>
            </div>
          )}

          {data.nodes.length > 0 && activeTab === 'conceitos' && (
            <div role="tabpanel" aria-label="Conceitos">
              <S.MainContent>
                <S.ListSection>
                  <S.ListGroup>
                    <S.ListGroupTitle>
                      Conceitos ({conceitos.length})
                    </S.ListGroupTitle>
                    <S.TextList>
                      {conceitos.map((conceito) => (
                        <S.TextListItem key={conceito.id}>
                          <S.TextLinkButton
                            type="button"
                            onClick={() => setSelectedNodeId(conceito.id)}
                          >
                            {conceito.title}
                          </S.TextLinkButton>
                        </S.TextListItem>
                      ))}
                    </S.TextList>
                  </S.ListGroup>
                </S.ListSection>

                {selectedNode && (
                  <S.SidePanel
                    ref={panelRef}
                    role="region"
                    aria-label={`Detalhes da nota: ${selectedNode.title}`}
                  >
                    <NoteDetailsContent
                      node={selectedNode}
                      connectedNodes={connectedNodes}
                      onSelectNote={handleSelectNote}
                      onClose={() => setSelectedNodeId(null)}
                    />
                  </S.SidePanel>
                )}
              </S.MainContent>
            </div>
          )}
        </S.SectionContent>

        {activeTab === 'bugs' && selectedNode && (
          <S.ModalBackdrop onClick={() => setSelectedNodeId(null)}>
            <S.ModalDialog
              ref={modalRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Detalhes da nota: ${selectedNode.title}`}
              onClick={(e) => e.stopPropagation()}
            >
              <NoteDetailsContent
                node={selectedNode}
                connectedNodes={connectedNodes}
                onSelectNote={handleSelectNote}
                onClose={() => setSelectedNodeId(null)}
              />
            </S.ModalDialog>
          </S.ModalBackdrop>
        )}
      </S.PageContainer>
    );
  }
);
