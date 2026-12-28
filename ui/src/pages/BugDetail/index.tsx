import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MarkdownView } from '../../components/MarkdownView';
import { loadNotes } from '../../data/loadNotes';
import { parseSections } from '../../data/parseNote';
import { BugLoaderScreen } from '../../components/BugLoader/index';
import type { GraphEdge, GraphNode } from '../../types/graph';
import * as S from './styles';

interface DetailSection {
  id: string;
  label: string;
  content?: string;
  isRelated?: boolean;
}

function formatRowNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}

function getConnectedNodes(
  nodeId: string,
  nodes: GraphNode[],
  edges: GraphEdge[],
): GraphNode[] {
  const connectedIds = new Set<string>();

  for (const edge of edges) {
    const sourceId =
      typeof edge.source === 'object' && edge.source !== null
        ? (edge.source as { id: string }).id
        : edge.source;
    const targetId =
      typeof edge.target === 'object' && edge.target !== null
        ? (edge.target as { id: string }).id
        : edge.target;

    if (sourceId === nodeId) {
      connectedIds.add(targetId);
    } else if (targetId === nodeId) {
      connectedIds.add(sourceId);
    }
  }

  return Array.from(connectedIds)
    .map((id) => nodes.find((n) => n.id === id))
    .filter((n): n is GraphNode => Boolean(n));
}

function normalizeHeading(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

const CONCEPT_COLORS = ['#a9ab8f', '#9aa6b5', '#c7a27a', '#d9cda6'] as const;
const DEFAULT_DRAWER_WIDTH = 620;
const MIN_DRAWER_WIDTH = 360;
const FOLDER_STRIP_WIDTH = 10;
const PAGE_VISIBLE_BUFFER = 80;
const DRAWER_WIDTH_STORAGE_KEY = 'bugpedia:concept-drawer-width';

function readStoredDrawerWidth(): number {
  if (typeof window === 'undefined') return DEFAULT_DRAWER_WIDTH;
  try {
    const raw = window.localStorage.getItem(DRAWER_WIDTH_STORAGE_KEY);
    if (!raw) return DEFAULT_DRAWER_WIDTH;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= MIN_DRAWER_WIDTH ? parsed : DEFAULT_DRAWER_WIDTH;
  } catch {
    return DEFAULT_DRAWER_WIDTH;
  }
}

function saveDrawerWidth(width: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAWER_WIDTH_STORAGE_KEY, String(Math.round(width)));
  } catch {
    // ignore storage errors
  }
}

function getMaxDrawerWidth(minimizedCount: number): number {
  if (typeof window === 'undefined') return DEFAULT_DRAWER_WIDTH;
  return Math.max(
    MIN_DRAWER_WIDTH,
    window.innerWidth - minimizedCount * FOLDER_STRIP_WIDTH - PAGE_VISIBLE_BUFFER,
  );
}

export function BugDetailPage() {
  const { bugId } = useParams<{ bugId: string }>();
  const navigate = useNavigate();
  const data = useMemo(() => loadNotes(), []);
  const contentPanelRef = useRef<HTMLDivElement>(null);
  const conceptModalRef = useRef<HTMLDivElement>(null);
  const [loadedBugId, setLoadedBugId] = useState<string>();
  const isLoading = loadedBugId !== bugId;

  useEffect(() => {
    const timer = window.setTimeout(() => setLoadedBugId(bugId), 900);
    return () => window.clearTimeout(timer);
  }, [bugId]);

  const [selectedConceptId, setSelectedConceptId] = useState<string | null>(null);
  const [minimizedConceptIds, setMinimizedConceptIds] = useState<string[]>([]);
  const [drawerWidth, setDrawerWidth] = useState<number>(() => readStoredDrawerWidth());
  const [viewportHeight, setViewportHeight] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerHeight : 900,
  );
  const dragStateRef = useRef<{ startX: number; startWidth: number } | null>(null);

  const conceptColorMap = useMemo(() => {
    const map = new Map<string, string>();
    let idx = 0;
    for (const node of data.nodes) {
      if (node.type !== 'bug') {
        map.set(node.id, CONCEPT_COLORS[idx % CONCEPT_COLORS.length]);
        idx += 1;
      }
    }
    return map;
  }, [data.nodes]);

  const getConceptColor = useCallback(
    (id: string) => conceptColorMap.get(id) ?? CONCEPT_COLORS[0],
    [conceptColorMap],
  );

  useEffect(() => {
    const handleResize = () => {
      setViewportHeight(window.innerHeight);
      setDrawerWidth((prev) => Math.min(prev, getMaxDrawerWidth(minimizedConceptIds.length)));
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [minimizedConceptIds.length]);

  const bugs = useMemo(
    () => data.nodes.filter((n) => n.type === 'bug'),
    [data],
  );

  const nodesById = useMemo(
    () => new Map(data.nodes.map((node) => [node.id, node])),
    [data],
  );

  const bugIndex = useMemo(
    () => bugs.findIndex((b) => b.id === bugId),
    [bugs, bugId],
  );

  const bug = bugIndex >= 0 ? bugs[bugIndex] : null;

  const connectedNodes = useMemo(() => {
    if (!bug) return [];
    return getConnectedNodes(bug.id, data.nodes, data.edges);
  }, [bug, data]);

  const { intro, detailSections } = useMemo(() => {
    if (!bug) {
      return { intro: '', detailSections: [] as DetailSection[] };
    }

    const parsed = parseSections(bug.body ?? '');
    let hasRelatedSection = false;

    const list: DetailSection[] = parsed.sections.map((section, idx) => {
      const normalized = normalizeHeading(section.heading);
      const isRelated = normalized === 'relacionados';
      if (isRelated) {
        hasRelatedSection = true;
      }
      return {
        id: `${normalized || 'section'}-${idx}`,
        label: section.heading,
        content: section.content,
        isRelated,
      };
    });

    if (!hasRelatedSection) {
      list.push({
        id: 'relacionados',
        label: 'Relacionados',
        isRelated: true,
      });
    }

    return { intro: parsed.intro, detailSections: list };
  }, [bug]);

  useEffect(() => {
    setSelectedConceptId(null);
    setMinimizedConceptIds([]);
    if (contentPanelRef.current) {
      contentPanelRef.current.scrollTo?.({ top: 0, behavior: 'auto' });
    }
    window.scrollTo?.({ top: 0, behavior: 'auto' });
  }, [bugId]);

  useEffect(() => {
    if (!selectedConceptId) return;
    if (conceptModalRef.current) {
      conceptModalRef.current.scrollTo?.({ top: 0, behavior: 'auto' });
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedConceptId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedConceptId]);

  const handleBack = () => {
    navigate('/', { state: { scrollToBugs: true } });
  };

  const openConcept = useCallback((conceptId: string) => {
    setSelectedConceptId((prevOpen) => {
      if (prevOpen === conceptId) return prevOpen;
      setMinimizedConceptIds((prevMin) => {
        const withoutTarget = prevMin.filter((id) => id !== conceptId);
        if (prevOpen && !withoutTarget.includes(prevOpen)) {
          return [...withoutTarget, prevOpen];
        }
        return withoutTarget;
      });
      return conceptId;
    });
  }, []);

  const handleMinimizeConcept = useCallback(() => {
    setSelectedConceptId((prevOpen) => {
      if (!prevOpen) return null;
      setMinimizedConceptIds((prevMin) =>
        prevMin.includes(prevOpen) ? prevMin : [...prevMin, prevOpen],
      );
      return null;
    });
  }, []);

  const handleCloseConcept = useCallback(() => {
    setSelectedConceptId(null);
  }, []);

  const handleSelectNote = useCallback(
    (noteId: string) => {
      const target = nodesById.get(noteId);
      if (!target) return;
      if (target.type === 'bug') {
        setSelectedConceptId(null);
        navigate(`/bugs/${target.id}`);
      } else {
        openConcept(target.id);
      }
    },
    [nodesById, navigate, openConcept],
  );

  const updateWidthClamped = useCallback(
    (nextWidth: number) => {
      const maxWidth = getMaxDrawerWidth(minimizedConceptIds.length);
      const clamped = Math.max(MIN_DRAWER_WIDTH, Math.min(maxWidth, nextWidth));
      setDrawerWidth(clamped);
      saveDrawerWidth(clamped);
    },
    [minimizedConceptIds.length],
  );

  const handleResizePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    dragStateRef.current = { startX: event.clientX, startWidth: drawerWidth };
  };

  const handleResizePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    const delta = dragStateRef.current.startX - event.clientX;
    updateWidthClamped(dragStateRef.current.startWidth + delta);
  };

  const handleResizePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current) return;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    dragStateRef.current = null;
  };

  const handleResizeDoubleClick = () => {
    updateWidthClamped(DEFAULT_DRAWER_WIDTH);
  };

  const handleResizeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 40 : 20;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      updateWidthClamped(drawerWidth + step);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      updateWidthClamped(drawerWidth - step);
    } else if (event.key === 'Home') {
      event.preventDefault();
      updateWidthClamped(MIN_DRAWER_WIDTH);
    } else if (event.key === 'End') {
      event.preventDefault();
      updateWidthClamped(getMaxDrawerWidth(minimizedConceptIds.length));
    }
  };

  const selectedConcept = selectedConceptId
    ? nodesById.get(selectedConceptId) ?? null
    : null;

  const conceptConnectedNodes = useMemo(() => {
    if (!selectedConcept) return [];
    return getConnectedNodes(selectedConcept.id, data.nodes, data.edges);
  }, [selectedConcept, data]);

  const backIcon = (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M19 12H5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 6L5 12L11 18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  if (!bug) {
    return (
      <S.PageWrapper>
        <S.TopBar>
          <S.BackButton
            type="button"
            onClick={handleBack}
            aria-label="Voltar para a listagem de bugs"
          >
            {backIcon}
          </S.BackButton>
        </S.TopBar>
        <S.NotFoundContainer>
          <S.NotFoundTitle>Bug não encontrado</S.NotFoundTitle>
          <S.NotFoundMessage>
            A nota solicitada não existe ou foi removida da base.
          </S.NotFoundMessage>
        </S.NotFoundContainer>
      </S.PageWrapper>
    );
  }

  return (
    <S.PageWrapper>
      {isLoading && <BugLoaderScreen theme="dark" />}
      <S.DetailHeader aria-label="Informações do bug">
        <S.BackRow>
          <S.BackButton
            type="button"
            onClick={handleBack}
            aria-label="Voltar para a listagem de bugs"
          >
            {backIcon}
          </S.BackButton>
        </S.BackRow>

        <S.HeaderGrid>
          <S.BugNumber>{formatRowNumber(bugIndex)}</S.BugNumber>

          <S.HeaderMain>
            <S.BugTitle>{bug.title}</S.BugTitle>

            <S.MetaColumns>
              <S.MetaColumn>
                <S.CellLabel>[ ÁREA ]</S.CellLabel>
                {bug.area ? (
                  <S.ChipList>
                    <S.Chip>{bug.area}</S.Chip>
                  </S.ChipList>
                ) : (
                  <S.EmptyMetaText>Não informada.</S.EmptyMetaText>
                )}
              </S.MetaColumn>

              <S.MetaColumn>
                <S.CellLabel>[ STACK ]</S.CellLabel>
                {bug.stack && bug.stack.length > 0 ? (
                  <S.ChipList>
                    {bug.stack.map((item) => (
                      <S.Chip key={item}>{item}</S.Chip>
                    ))}
                  </S.ChipList>
                ) : (
                  <S.EmptyMetaText>Não informada.</S.EmptyMetaText>
                )}
              </S.MetaColumn>

              <S.MetaColumn>
                <S.CellLabel>[ CONCEITOS ]</S.CellLabel>
                {bug.conceitos && bug.conceitos.length > 0 ? (
                  <S.ChipList>
                    {bug.conceitos.map((conceito) => (
                      <S.ConceptChipButton
                        key={conceito}
                        type="button"
                        onClick={() => handleSelectNote(conceito)}
                      >
                        <span>{conceito}</span>
                        <span aria-hidden="true">+</span>
                      </S.ConceptChipButton>
                    ))}
                  </S.ChipList>
                ) : (
                  <S.EmptyMetaText>Nenhum conceito vinculado.</S.EmptyMetaText>
                )}
              </S.MetaColumn>
            </S.MetaColumns>
          </S.HeaderMain>
        </S.HeaderGrid>
      </S.DetailHeader>

      <S.ContentPanel ref={contentPanelRef} aria-label="Conteúdo do relato">
        {intro && (
          <S.IntroBlock>
            <S.PanelMarkdown>
              <MarkdownView body={intro} onSelectNote={handleSelectNote} />
            </S.PanelMarkdown>
          </S.IntroBlock>
        )}

        {detailSections.map((section) => {
          const headingId = `section-${section.id}`;
          return (
            <S.SectionRow key={section.id} aria-labelledby={headingId}>
              <S.SectionHeadingGroup>
                <S.SectionHeading id={headingId}>{section.label}</S.SectionHeading>
                <S.SectionAccentRule aria-hidden="true" />
              </S.SectionHeadingGroup>

              <S.SectionContent>
                {section.content && (
                  <S.PanelMarkdown>
                    <MarkdownView
                      body={section.content}
                      onSelectNote={handleSelectNote}
                    />
                  </S.PanelMarkdown>
                )}

                {!section.content && !section.isRelated && (
                  <S.EmptyPanelText>
                    Esta seção não possui conteúdo registrado.
                  </S.EmptyPanelText>
                )}

                {section.isRelated && (
                  <S.ConnectedSection $hasMarkdown={Boolean(section.content)}>
                    <S.ConnectedTitle>
                      Notas conectadas ({connectedNodes.length})
                    </S.ConnectedTitle>
                    {connectedNodes.length > 0 ? (
                      <S.ConnectedList>
                        {connectedNodes.map((conn) => (
                          <li key={conn.id}>
                            <S.ConnectedItemButton
                              type="button"
                              onClick={() => handleSelectNote(conn.id)}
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
                      <S.EmptyPanelText>
                        Nenhuma nota conectada diretamente.
                      </S.EmptyPanelText>
                    )}
                  </S.ConnectedSection>
                )}
              </S.SectionContent>
            </S.SectionRow>
          );
        })}
      </S.ContentPanel>

      {selectedConcept && (
        <>
          <S.ModalBackdrop onClick={handleMinimizeConcept} aria-hidden="true" />
          <S.DrawerShell
            role="dialog"
            aria-modal="true"
            aria-label={`Detalhes da nota: ${selectedConcept.title}`}
            $width={drawerWidth}
            $minimizedCount={minimizedConceptIds.length}
          >
            <S.DrawerResizeHandle
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Redimensionar gaveta do conceito"
              aria-valuemin={MIN_DRAWER_WIDTH}
              aria-valuemax={getMaxDrawerWidth(minimizedConceptIds.length)}
              aria-valuenow={Math.round(drawerWidth)}
              onPointerDown={handleResizePointerDown}
              onPointerMove={handleResizePointerMove}
              onPointerUp={handleResizePointerUp}
              onPointerCancel={handleResizePointerUp}
              onDoubleClick={handleResizeDoubleClick}
              onKeyDown={handleResizeKeyDown}
              title="Arraste para redimensionar (duplo clique restaura 620px)"
            >
              <S.ResizeGrip
                $color={getConceptColor(selectedConcept.id)}
                aria-hidden="true"
              />
            </S.DrawerResizeHandle>

            <S.DrawerBody ref={conceptModalRef}>
              <S.ModalHeader>
                <S.Badge>Conceito</S.Badge>
                <S.DrawerActions>
                  <S.DrawerMinimizeButton
                    type="button"
                    onClick={handleMinimizeConcept}
                    aria-label="Minimizar"
                    title="Minimizar"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                    >
                      <rect
                        x="3"
                        y="4"
                        width="18"
                        height="16"
                        rx="2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <line
                        x1="15"
                        y1="4"
                        x2="15"
                        y2="20"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        d="M8.5 9.5L11 12L8.5 14.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </S.DrawerMinimizeButton>
                  <S.ModalCloseButton
                    type="button"
                    onClick={handleCloseConcept}
                    aria-label="Fechar painel de detalhes"
                  >
                    Fechar
                  </S.ModalCloseButton>
                </S.DrawerActions>
              </S.ModalHeader>

              <S.ModalTitle aria-live="polite">{selectedConcept.title}</S.ModalTitle>

              <S.DrawerMarkdown>
                <MarkdownView
                  body={selectedConcept.body}
                  onSelectNote={handleSelectNote}
                />
              </S.DrawerMarkdown>

              <S.ConnectedSection $hasMarkdown>
                <S.ConnectedTitle>
                  Notas conectadas ({conceptConnectedNodes.length})
                </S.ConnectedTitle>
                {conceptConnectedNodes.length > 0 ? (
                  <S.ConnectedList>
                    {conceptConnectedNodes.map((conn) => (
                      <li key={conn.id}>
                        <S.ModalConnectedItem
                          type="button"
                          $accentColor={
                            conn.type === 'bug'
                              ? '#1a1a17'
                              : getConceptColor(conn.id)
                          }
                          onClick={() => handleSelectNote(conn.id)}
                          aria-label={`Selecionar nota ${conn.title}`}
                        >
                          <span>{conn.title}</span>
                          <S.ConnectedItemType $isBug={conn.type === 'bug'}>
                            {conn.type === 'bug' ? 'Bug' : 'Conceito'}
                          </S.ConnectedItemType>
                        </S.ModalConnectedItem>
                      </li>
                    ))}
                  </S.ConnectedList>
                ) : (
                  <S.EmptyMetaText>
                    Nenhuma nota conectada diretamente.
                  </S.EmptyMetaText>
                )}
              </S.ConnectedSection>
            </S.DrawerBody>
          </S.DrawerShell>
        </>
      )}

      {minimizedConceptIds.length > 0 && (
        <S.MinimizedDock aria-label="Conceitos minimizados">
          {minimizedConceptIds.map((conceptId, index) => {
            const conceptNode = nodesById.get(conceptId);
            if (!conceptNode) return null;
            const color = getConceptColor(conceptId);
            const total = minimizedConceptIds.length;
            const defaultBottom = 72 + (total - 1) * 176 + 164;
            const needsCompact = defaultBottom > viewportHeight - 48;
            const tabStartTop = needsCompact ? 24 : 72;
            const available = Math.max(160, viewportHeight - 80);
            const tabStep = needsCompact
              ? Math.floor(available / total)
              : 176;
            const tabHeight = needsCompact
              ? Math.max(64, Math.min(164, tabStep - 8))
              : 164;
            const tabTop = tabStartTop + index * tabStep;

            return (
              <S.FolderStripButton
                key={conceptId}
                type="button"
                $color={color}
                onClick={() => openConcept(conceptId)}
                aria-label={`Reabrir conceito ${conceptNode.title}`}
                title={conceptNode.title}
              >
                <S.FolderTab
                  $color={color}
                  $top={tabTop}
                  $height={tabHeight}
                  aria-hidden="true"
                >
                  <S.FolderTabLabel>{conceptNode.title}</S.FolderTabLabel>
                </S.FolderTab>
                <S.FolderNumber aria-hidden="true">
                  {formatRowNumber(index)}
                </S.FolderNumber>
              </S.FolderStripButton>
            );
          })}
        </S.MinimizedDock>
      )}
    </S.PageWrapper>
  );
}
