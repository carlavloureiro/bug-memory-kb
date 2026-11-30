import { useState, useEffect, useMemo } from 'react';
import type { GraphData, GraphNode } from '../../types/graph';
import { GraphView } from '../../components/GraphView';
import * as S from './styles';

export function GraphPage() {
  const [data, setData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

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
        <S.BackLink to="/">← Página inicial</S.BackLink>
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
              <S.SidePanel aria-label={`Detalhes de ${selectedNode.title}`}>
                <S.PanelHeader>
                  <S.Badge $isBug={selectedNode.type === 'bug'}>
                    {selectedNode.type === 'bug' ? 'Bug' : 'Conceito'}
                  </S.Badge>
                  <S.CloseButton
                    onClick={() => setSelectedNodeId(null)}
                    aria-label="Fechar painel de detalhes"
                  >
                    Fechar
                  </S.CloseButton>
                </S.PanelHeader>

                <S.PanelTitle>{selectedNode.title}</S.PanelTitle>

                <S.PanelMeta>
                  {selectedNode.area && <span>Área: {selectedNode.area}</span>}
                  <span>Conexões: {selectedNode.degree}</span>
                </S.PanelMeta>

                <S.ConnectedSection>
                  <S.ConnectedTitle>Notas conectadas ({connectedNodes.length})</S.ConnectedTitle>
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
