export type NodeType = 'bug' | 'conceito' | string;

export interface GraphNode {
  id: string;
  title: string;
  type: NodeType;
  area?: string;
  degree: number;
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
