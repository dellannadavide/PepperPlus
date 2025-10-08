import {
    type Edge,
    type Node,
    type OnNodesChange,
    type OnEdgesChange,
    type OnConnect,
    type OnReconnect,
} from '@xyflow/react';


export type AppNode = Node;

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
    setNodes: (nodes: AppNode[]) => void;
    setEdges: (edges: Edge[]) => void;
};