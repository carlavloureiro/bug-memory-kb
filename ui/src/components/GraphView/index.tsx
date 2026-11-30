import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useTheme } from 'styled-components';
import type { GraphData, GraphNode } from '../../types/graph';
import * as S from './styles';

interface GraphViewProps {
  data: GraphData;
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string | null) => void;
}

export function GraphView({ data, selectedNodeId, onSelectNode }: GraphViewProps) {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  // ResizeObserver para manter o grafo ajustado ao tamanho do container
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDimensions({ width: rect.width, height: rect.height });
      }
    };

    updateSize();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          setDimensions({ width, height });
        }
      }
    });

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Detector de prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // Formatar dados para o react-force-graph-2d
  const graphData = useMemo(() => {
    return {
      nodes: data.nodes.map(n => ({ ...n })),
      links: data.edges.map(e => ({
        source: e.source,
        target: e.target,
      })),
    };
  }, [data]);

  // Função para desenhar cada nó customizado no Canvas
  const renderNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const degree = typeof node.degree === 'number' ? node.degree : 0;
      // Tamanho proporcional ao degree
      const radius = Math.max(5, Math.min(22, 5 + Math.sqrt(degree) * 4));

      // Cores obtidas exclusivamente via useTheme
      const isBug = node.type === 'bug';
      const nodeColor = isBug ? theme.colors.accent : theme.colors.text;

      const isSelected = selectedNodeId === node.id;
      const isHovered = hoveredNode?.id === node.id;

      // Anel de destaque para nó selecionado ou com mouse em cima
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, radius + (isSelected ? 4 : 2), 0, 2 * Math.PI, false);
        ctx.strokeStyle = theme.colors.accent;
        ctx.lineWidth = (isSelected ? 2.5 : 1.5) / globalScale;
        ctx.stroke();
      }

      // Círculo principal do nó
      ctx.beginPath();
      ctx.arc(node.x, node.y, radius, 0, 2 * Math.PI, false);
      ctx.fillStyle = nodeColor;
      ctx.fill();

      // Rótulo: sempre visível nos conceitos, e visível nos bugs ao passar o mouse ou selecionar
      const showLabel = node.type === 'conceito' || isHovered || isSelected;

      if (showLabel) {
        const label = node.title || node.id;
        const fontSize = Math.max(10, 12 / globalScale);
        ctx.font = `${fontSize}px ${theme.fonts.body}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';

        const textWidth = ctx.measureText(label).width;
        const padX = 4 / globalScale;
        const padY = 2 / globalScale;
        const textY = node.y + radius + 4;

        // Fundo do rótulo para legibilidade sobre as arestas do canvas
        ctx.fillStyle = theme.colors.background;
        ctx.fillRect(
          node.x - textWidth / 2 - padX,
          textY - padY,
          textWidth + padX * 2,
          fontSize + padY * 2
        );

        ctx.fillStyle = isBug && (isHovered || isSelected) ? theme.colors.accent : theme.colors.text;
        ctx.fillText(label, node.x, textY);
      }
    },
    [theme, selectedNodeId, hoveredNode]
  );

  // Área de clique correspondente ao tamanho do nó
  const renderPointerArea = useCallback((node: any, color: string, ctx: CanvasRenderingContext2D) => {
    const degree = typeof node.degree === 'number' ? node.degree : 0;
    const radius = Math.max(5, Math.min(22, 5 + Math.sqrt(degree) * 4));
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius + 4, 0, 2 * Math.PI, false);
    ctx.fill();
  }, []);

  return (
    <S.Container
      ref={containerRef}
      role="region"
      aria-label="Grafo interativo de conexões entre bugs e conceitos"
    >
      <S.Legend>
        <S.LegendItem>
          <S.LegendColor $color={theme.colors.accent} />
          <span>Bugs</span>
        </S.LegendItem>
        <S.LegendItem>
          <S.LegendColor $color={theme.colors.text} />
          <span>Conceitos</span>
        </S.LegendItem>
      </S.Legend>

      {dimensions.width > 0 && dimensions.height > 0 && (
        <ForceGraph2D
          width={dimensions.width}
          height={dimensions.height}
          graphData={graphData}
          nodeId="id"
          linkSource="source"
          linkTarget="target"
          nodeCanvasObject={renderNode}
          nodePointerAreaPaint={renderPointerArea}
          linkColor={() => theme.colors.border}
          linkWidth={1.5}
          backgroundColor={theme.colors.background}
          onNodeClick={(node) => onSelectNode(String(node.id))}
          onNodeHover={(node) => setHoveredNode((node as unknown as GraphNode) || null)}
          onBackgroundClick={() => onSelectNode(null)}
          // Configurações para prefers-reduced-motion
          warmupTicks={reducedMotion ? 100 : 0}
          cooldownTicks={reducedMotion ? 0 : 200}
          cooldownTime={reducedMotion ? 0 : 15000}
          d3AlphaDecay={reducedMotion ? 1 : 0.0228}
          enableNodeDrag={!reducedMotion}
        />
      )}
    </S.Container>
  );
}
