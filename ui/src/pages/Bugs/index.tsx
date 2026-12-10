import { forwardRef, Fragment, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import Markdown, { defaultUrlTransform } from 'react-markdown';
import type { GraphNode } from '../../types/graph';
import { MarkdownView } from '../../components/MarkdownView';
import { loadNotes } from '../../data/loadNotes';
import { SEARCH_CONFIG, type EmbeddingsIndex } from '../../search/config';
import { buildIndexableText, formatModelInput } from '../../search/preprocessing';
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

function SymptomMarkdown({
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
}

const FOLDER_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'bugs', label: 'Bugs' },
  { id: 'conceitos', label: 'Conceitos' },
];

export const BugPage = forwardRef<HTMLElement, BugPageProps>(
  function BugPage(
    { id, searchOpen = false, searchTrigger = 0, onCloseSearch, searchDeps },
    ref,
  ) {
    const [activeTab, setActiveTab] = useState<ActiveTab>('bugs');
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [modelStatus, setModelStatus] = useState<ModelStatus>('idle');
    const [loadProgress, setLoadProgress] = useState<number | null>(null);
    const [queryText, setQueryText] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
    const panelRef = useRef<HTMLDivElement>(null);
    const modalRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);
    const indexRef = useRef<EmbeddingsIndex | null>(null);
    const isMountedRef = useRef(true);
    const loadStartedRef = useRef(false);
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

    useEffect(() => {
      isMountedRef.current = true;
      return () => {
        isMountedRef.current = false;
      };
    }, []);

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

    const existingNodeIds = useMemo(
      () => new Set(data.nodes.map((n) => n.id)),
      [data]
    );

    useEffect(() => {
      if (!searchOpen && searchTrigger === 0) return;

      setActiveTab('bugs');
      if (loadStartedRef.current) return;
      loadStartedRef.current = true;

      setModelStatus('loading');
      setLoadProgress(null);

      Promise.all([
        loadIndexFn(),
        getEmbeddingClient().load((progress) => {
          if (isMountedRef.current) {
            setLoadProgress(progress);
          }
        }),
      ])
        .then(([loadedIndex]) => {
          if (!isMountedRef.current) return;
          const isCompatible =
            loadedIndex.model === SEARCH_CONFIG.model &&
            loadedIndex.preprocessingVersion === SEARCH_CONFIG.preprocessingVersion &&
            Boolean(loadedIndex.prefixes);
          if (!isCompatible) {
            setModelStatus('fallback');
            return;
          }
          indexRef.current = loadedIndex;
          setModelStatus('ready');
        })
        .catch(() => {
          if (isMountedRef.current) {
            setModelStatus('fallback');
          }
        });
    }, [searchOpen, searchTrigger, searchDeps?.embeddingClient, loadIndexFn]);

    useEffect(() => {
      if (searchOpen && (modelStatus === 'ready' || modelStatus === 'fallback')) {
        searchInputRef.current?.focus();
      }
    }, [searchOpen, modelStatus, searchTrigger]);

    const handleTabChange = (tab: ActiveTab) => {
      setActiveTab(tab);
      setSelectedNodeId(null);
    };

    const handleSelectNote = (noteId: string) => {
      if (existingNodeIds.has(noteId)) {
        setSelectedNodeId(noteId);
      }
    };

    const handleClearOrCloseSearch = () => {
      setQueryText('');
      setHasSearched(false);
      setSearchResults([]);
      onCloseSearch?.();
    };

    const handleSearchSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const trimmed = queryText.trim();
      if (!trimmed || modelStatus === 'loading' || modelStatus === 'idle') {
        return;
      }

      setIsSearching(true);
      try {
        if (modelStatus === 'ready' && indexRef.current) {
          const index = indexRef.current;
          const formatted = formatModelInput(trimmed, 'query', index.prefixes);
          const queryVector = await getEmbeddingClient().embedQuery(formatted);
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
        setModelStatus('fallback');
      } finally {
        setIsSearching(false);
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

    const isSearchLocked =
      modelStatus === 'idle' || modelStatus === 'loading' || isSearching;
    const displayedBugs =
      searchOpen && hasSearched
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
                  <S.FolderTabShape
                    viewBox="0 0 160 44"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    $active={isActive}
                  >
                    <path
                      d="M 1 44 L 11 8 Q 13 1 20 1 L 140 1 Q 147 1 149 8 L 159 44"
                      vectorEffect="non-scaling-stroke"
                    />
                  </S.FolderTabShape>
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
              {searchOpen && (
                <S.SearchSection aria-label="Busca semântica de bugs">
                  <S.SearchHeader>
                    <S.SearchTitle>Descreva o problema com suas palavras</S.SearchTitle>
                    <S.SearchCloseButton
                      type="button"
                      onClick={handleClearOrCloseSearch}
                    >
                      Limpar busca
                    </S.SearchCloseButton>
                  </S.SearchHeader>

                  <S.SearchForm onSubmit={handleSearchSubmit}>
                    <S.SearchInput
                      ref={searchInputRef}
                      type="search"
                      value={queryText}
                      onChange={(e) => {
                        const value = e.target.value;
                        setQueryText(value);
                        if (value.trim() === '' && hasSearched) {
                          setHasSearched(false);
                          setSearchResults([]);
                        }
                      }}
                      placeholder="Ex.: minha tela fica branca quando clico em voltar"
                      aria-label="Descreva o problema"
                      disabled={isSearchLocked}
                    />
                    <S.SearchSubmitButton type="submit" disabled={isSearchLocked}>
                      Buscar
                    </S.SearchSubmitButton>
                  </S.SearchForm>

                  <S.SearchStatus aria-live="polite">
                    {modelStatus === 'loading' &&
                      (loadProgress !== null
                        ? `Carregando modelo de busca... ${loadProgress}%`
                        : 'Carregando modelo de busca...')}
                    {modelStatus === 'fallback' &&
                      'Busca semântica indisponível neste momento; usando busca por palavras-chave.'}
                  </S.SearchStatus>

                  {hasSearched && displayedBugs.length === 0 && (
                    <S.SearchEmpty>Nenhum bug parecido encontrado</S.SearchEmpty>
                  )}
                </S.SearchSection>
              )}

              <S.BugsList>
                {displayedBugs.map(({ bug, relevance }, index) => {
                  const isDark = index % 2 === 1;
                  return (
                    <S.BugRow
                      key={bug.id}
                      $isDark={isDark}
                      onClick={() => setSelectedNodeId(bug.id)}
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
                            setSelectedNodeId(bug.id);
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
