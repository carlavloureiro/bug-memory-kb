import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

  const handleSelectNote = useCallback(
    (noteId: string) => {
      const target = nodesById.get(noteId);
      if (!target) return;
      if (target.type === 'bug') {
        setSelectedConceptId(null);
        navigate(`/bugs/${target.id}`);
      } else {
        setSelectedConceptId(target.id);
      }
    },
    [nodesById, navigate],
  );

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
      <S.LayoutGrid>
        <S.LeftColumn aria-label="Informações do bug">
          <S.IdentityCell>
            <S.BackButton
              type="button"
              onClick={handleBack}
              aria-label="Voltar para a listagem de bugs"
            >
              {backIcon}
            </S.BackButton>

            <S.TitleRow>
              <S.BugNumber>{formatRowNumber(bugIndex)}</S.BugNumber>
              <S.BugTitle>{bug.title}</S.BugTitle>
            </S.TitleRow>

            <S.MetaList>
              <S.MetaPair>
                <S.Badge>Bug</S.Badge>
              </S.MetaPair>
              {bug.date && (
                <S.MetaPair>
                  <dt>Data:</dt>
                  <dd>{bug.date}</dd>
                </S.MetaPair>
              )}
              {bug.area && (
                <S.MetaPair>
                  <dt>Área:</dt>
                  <dd>{bug.area}</dd>
                </S.MetaPair>
              )}
              {bug.projeto && (
                <S.MetaPair>
                  <dt>Projeto:</dt>
                  <dd>{bug.projeto}</dd>
                </S.MetaPair>
              )}
            </S.MetaList>
          </S.IdentityCell>

          <S.LeftCell>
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
          </S.LeftCell>

          <S.LeftCell>
            <S.CellLabel>[ CONCEITOS ]</S.CellLabel>
            {bug.conceitos && bug.conceitos.length > 0 ? (
              <S.ChipList>
                {bug.conceitos.map((conceito) => (
                  <S.ConceptChipButton
                    key={conceito}
                    type="button"
                    onClick={() => handleSelectNote(conceito)}
                  >
                    {conceito}
                  </S.ConceptChipButton>
                ))}
              </S.ChipList>
            ) : (
              <S.EmptyMetaText>Nenhum conceito vinculado.</S.EmptyMetaText>
            )}
          </S.LeftCell>

          {bug.tags && bug.tags.length > 0 && (
            <S.LeftCell>
              <S.CellLabel>[ TAGS ]</S.CellLabel>
              <S.ChipList>
                {bug.tags.map((tag) => (
                  <S.Chip key={tag}>#{tag}</S.Chip>
                ))}
              </S.ChipList>
            </S.LeftCell>
          )}
        </S.LeftColumn>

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
      </S.LayoutGrid>

      {selectedConcept && (
        <S.ModalBackdrop onClick={() => setSelectedConceptId(null)}>
          <S.ModalDialog
            ref={conceptModalRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Detalhes da nota: ${selectedConcept.title}`}
            onClick={(e) => e.stopPropagation()}
          >
            <S.ModalHeader>
              <S.Badge>Conceito</S.Badge>
              <S.ModalCloseButton
                type="button"
                onClick={() => setSelectedConceptId(null)}
                aria-label="Fechar painel de detalhes"
              >
                Fechar
              </S.ModalCloseButton>
            </S.ModalHeader>

            <S.ModalTitle aria-live="polite">{selectedConcept.title}</S.ModalTitle>

            <MarkdownView
              body={selectedConcept.body}
              onSelectNote={handleSelectNote}
            />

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
          </S.ModalDialog>
        </S.ModalBackdrop>
      )}
    </S.PageWrapper>
  );
}
