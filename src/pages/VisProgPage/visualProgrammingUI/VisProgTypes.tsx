import {
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type OnReconnect,
} from '@xyflow/react';
import type {TriggerNodeProps} from "./components/TriggerNodeComponent.tsx";


type defaultNodeData = {
  label: string;
};

type OurNode<T> = Node<T & defaultNodeData>;

export type StartNode = Node<defaultNodeData, 'start'>;
export type EndNode = Node<defaultNodeData, 'end'>;
export type GoalNode = Node<defaultNodeData & { description: string; achieved: boolean; }, 'goal'>;
export type NormNode = Node<defaultNodeData & { value: string; }, 'norm'>;
export type PhaseNode = Node<defaultNodeData & { number: number; }, 'phase'>;
export type TriggerNode = OurNode<TriggerNodeProps>;

/**
 * a type meant to house different node types, currently not used
 * but will allow us to more clearly define nodeTypes when we implement
 * computation of the Graph inside the ReactFlow editor
 */
export type AppNode = Node | StartNode | EndNode | NormNode | GoalNode | PhaseNode;


/**
 * The type for the Zustand store object used to manage the state of the ReactFlow editor
 */
export type FlowState = {
  nodes: AppNode[];
  edges: Edge[];
  edgeReconnectSuccessful: boolean;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  onReconnect: OnReconnect;
  onReconnectStart: () => void;
  onReconnectEnd: (_: unknown, edge: { id: string }) => void;
  deleteNode: (nodeId: string) => void;
  setNodes: (nodes: AppNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  updateNodeData: (nodeId: string, data: object) => void;
};