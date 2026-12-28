export type NodeType = 'bug' | 'conceito' | string;

export interface GraphNode {
  id: string;
  title: string;
  type: NodeType;
  area?: string;
  degree: number;
  body?: string;
  symptom?: string;
  conceitos?: string[];
  date?: string;
  projeto?: string;
  stack?: string[];
  tags?: string[];
}

export interface GraphEdge {
  source: string;
  target: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
