import { useState, useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import type { GraphData, GraphNode } from '../../types/graph';
import { GraphView } from '../../components/GraphView';
import { MarkdownView } from '../../components/MarkdownView';
import * as S from './styles';

export function GraphPage() {
  const [data, setData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const baseUrl = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const dataUrl = `${baseUrl}data/graph.json`;

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Falha ao carregar grafo: ${res.status} ${res.statusText}`);
        }
        return res.json();
      })
      .then((jsonData: GraphData) => {
        if (!cancelled) {
          setData(jsonData);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar os dados');
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [dataUrl]);

  // Ao trocar de nota, a rolagem do painel lateral volta ao topo
  useEffect(() => {
    if (panelRef.current) {
      panelRef.current.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [selectedNodeId]);

  // Nó selecionado no momento
  const selectedNode = useMemo(() => {
    if (!selectedNodeId || !data) return null;
    return data.nodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, data]);

  // Lista de nós conectados diretamente ao nó selecionado
  const connectedNodes = useMemo(() => {
    if (!selectedNodeId || !data) return [];
    const connectedIds = new Set<string>();

    for (const edge of data.edges) {
      const sourceId =
        typeof edge.source === 'object' && edge.source !== null
          ? (edge.source as any).id
          : edge.source;
      const targetId =
        typeof edge.target === 'object' && edge.target !== null
          ? (edge.target as any).id
          : edge.target;

      if (sourceId === selectedNodeId) {
        connectedIds.add(targetId);
      } else if (targetId === selectedNodeId) {
        connectedIds.add(sourceId);
      }
    }

    return Array.from(connectedIds)
      .map((id) => data.nodes.find((n) => n.id === id))
      .filter((n): n is GraphNode => Boolean(n));
  }, [selectedNodeId, data]);

  // Metadados existentes do nó selecionado
  const hasMetadata = useMemo(() => {
    if (!selectedNode) return false;
    return Boolean(
      selectedNode.date ||
      selectedNode.projeto ||
      selectedNode.area ||
      (selectedNode.stack && selectedNode.stack.length > 0) ||
      (selectedNode.tags && selectedNode.tags.length > 0)
    );
  }, [selectedNode]);

  const location = useLocation();

  // Agrupamento para a lista acessível
  const bugs = useMemo(() => {
    return data?.nodes.filter((n) => n.type === 'bug') || [];
  }, [data]);

  const conceitos = useMemo(() => {
    return data?.nodes.filter((n) => n.type === 'conceito') || [];
  }, [data]);

  return (
    <S.PageContainer>
      <S.Header>
        <S.HeaderTitle>Grafo de Conhecimento</S.HeaderTitle>
        {location.pathname !== '/' && (
          <S.BackLink to="/">← Início</S.BackLink>
        )}
      </S.Header>

      {loading && (
        <S.StateContainer>
          <S.StateMessage>Carregando grafo...</S.StateMessage>
        </S.StateContainer>
      )}

      {error && !loading && (
        <S.StateContainer>
          <S.StateMessage $isError>Erro ao carregar o grafo: {error}</S.StateMessage>
        </S.StateContainer>
      )}

      {!loading && !error && (!data || data.nodes.length === 0) && (
        <S.StateContainer>
          <S.StateMessage>Nenhuma nota encontrada no grafo.</S.StateMessage>
        </S.StateContainer>
      )}

      {!loading && !error && data && data.nodes.length > 0 && (
        <>
          <S.MainContent>
            <S.GraphArea>
              <GraphView
                data={data}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
              />
            </S.GraphArea>

            {selectedNode && (
              <S.SidePanel
                ref={panelRef}
                role="region"
                aria-label={`Detalhes da nota: ${selectedNode.title}`}
              >
                {/* 1. Etiqueta do tipo e botão Fechar */}
                <S.PanelHeader>
                  <S.Badge $isBug={selectedNode.type === 'bug'}>
                    {selectedNode.type === 'bug' ? 'Bug' : 'Conceito'}
                  </S.Badge>
                  <S.CloseButton
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    aria-label="Fechar painel de detalhes"
                  >
                    Fechar
                  </S.CloseButton>
                </S.PanelHeader>

                {/* 2. Título com aria-live="polite" */}
                <S.PanelTitle aria-live="polite">{selectedNode.title}</S.PanelTitle>

                {/* 3. Metadados que existirem (data, projeto, área; stack e tags como chips) */}
                {hasMetadata && (
                  <S.MetadataSection>
                    {selectedNode.date && (
                      <S.MetadataItem>
                        <span className="label">Data:</span>
                        <span>{selectedNode.date}</span>
                      </S.MetadataItem>
                    )}
                    {selectedNode.projeto && (
                      <S.MetadataItem>
                        <span className="label">Projeto:</span>
                        <span>{selectedNode.projeto}</span>
                      </S.MetadataItem>
                    )}
                    {selectedNode.area && (
                      <S.MetadataItem>
                        <span className="label">Área:</span>
                        <span>{selectedNode.area}</span>
                      </S.MetadataItem>
                    )}
                    {selectedNode.stack && selectedNode.stack.length > 0 && (
                      <S.ChipGroup>
                        <S.ChipLabel>Stack</S.ChipLabel>
                        <S.ChipList>
                          {selectedNode.stack.map((item) => (
                            <S.Chip key={item}>{item}</S.Chip>
                          ))}
                        </S.ChipList>
                      </S.ChipGroup>
                    )}
                    {selectedNode.tags && selectedNode.tags.length > 0 && (
                      <S.ChipGroup>
                        <S.ChipLabel>Tags</S.ChipLabel>
                        <S.ChipList>
                          {selectedNode.tags.map((tag) => (
                            <S.Chip key={tag}>#{tag}</S.Chip>
                          ))}
                        </S.ChipList>
                      </S.ChipGroup>
                    )}
                  </S.MetadataSection>
                )}

                {/* 4. CONTEÚDO da nota */}
                <S.ContentSection>
                  <MarkdownView
                    body={selectedNode.body}
                    onSelectNote={setSelectedNodeId}
                  />
                </S.ContentSection>

                {/* 5. Notas conectadas */}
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
                            onClick={() => setSelectedNodeId(conn.id)}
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
              </S.SidePanel>
            )}
          </S.MainContent>

          <S.AccessibleDetails>
            <S.AccessibleSummary>Ver como lista</S.AccessibleSummary>
            <S.ListSection>
              <S.ListGroup>
                <S.ListGroupTitle>Bugs ({bugs.length})</S.ListGroupTitle>
                <S.TextList>
                  {bugs.map((bug) => (
                    <S.TextListItem key={bug.id}>
                      <S.TextLinkButton
                        type="button"
                        onClick={() => setSelectedNodeId(bug.id)}
                      >
                        {bug.title}
                      </S.TextLinkButton>
                    </S.TextListItem>
                  ))}
                </S.TextList>
              </S.ListGroup>

              <S.ListGroup>
                <S.ListGroupTitle>Conceitos ({conceitos.length})</S.ListGroupTitle>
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
          </S.AccessibleDetails>
        </>
      )}
    </S.PageContainer>
  );
}
