// VisProgTypes.ts
import type { Edge, OnNodesChange, OnEdgesChange, OnConnect, OnReconnect, Node } from '@xyflow/react';
import type { NodeTypes } from './NodeRegistry';

export type AppNode = typeof NodeTypes

export type FlowState = {
  nodes: Node[];
  edges: Edge[];
  edgeReconnectSuccessful: boolean;

  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  onReconnect: OnReconnect;
  onReconnectStart: () => void;
  onReconnectEnd: (_: unknown, edge: { id: string }) => void;

  deleteNode: (nodeId: string) => void;
  setNodes: (nodes: Node[]) => void;
  setEdges: (edges: Edge[]) => void;
  updateNodeData: (nodeId: string, data: object) => void;
  addNode: (node: Node) => void;
};