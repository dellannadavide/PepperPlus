import './VisProgUI.css'

import {
    useCallback,
    useRef
} from 'react';
import {
    Background,
    Controls,
    ReactFlow,
    ReactFlowProvider,
    useNodesState,
    useEdgesState,
    reconnectEdge,
    addEdge,
    MarkerType,
    type Edge,
    type Connection, Panel,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
    StartNode,
    EndNode,
    PhaseNode,
    NormNode
} from "./components/NodeDefinitions.tsx";

import { Sidebar } from './components/DragDropSidebar.tsx';

// --| config starting params for flow |--


const nodeTypes = {
    start: StartNode,
    end: EndNode,
    phase: PhaseNode,
    norm: NormNode
};



const initialNodes = [
    {
        id: 'start',
        type: 'start',
        position: {x: 0, y: 0},
        data: {label: 'start'}
    },
    {
        id: 'genericPhase',
        type: 'phase',
        position: {x: 0, y: 150},
        data: {label: 'Generic Phase', number: 1},
    },
    {
        id: 'end',
        type: 'end',
        position: {x: 0, y: 300},
        data: {label: 'End'}
    }
];

const initialEdges = [{id: 'start-end', source: 'start', target: 'end'}];

const defaultEdgeOptions = {
    type: 'default',
    markerEnd: {
        type: MarkerType.ArrowClosed,
        color: '#505050',
    },
};

// --| define ReactFlow editor |--

const VisProgUI = ()=>  {
    const edgeReconnectSuccessful = useRef(true);
    const [nodes, , onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    // handles connection of newly created edges
    const onConnect = useCallback(
        (params: Edge | Connection) => setEdges((els) => addEdge(params, els)),
        [setEdges],
    );


    // Handles initiation of reconnection of edges that are manually disconnected from a node
    const onReconnectStart = useCallback(() => {
        edgeReconnectSuccessful.current = false;
    }, []);

    // handles attempted reconnections of a previously disconnected edge
    const onReconnect = useCallback((oldEdge: Edge, newConnection: Connection) => {
        edgeReconnectSuccessful.current = true;
        setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
    }, [setEdges]);

    // Drops the edge from the set of edges, removing it from the flow, if no successful reconnection occurred
    const onReconnectEnd = useCallback((_: unknown, edge: { id: string; }) => {
        if (!edgeReconnectSuccessful.current) {
            setEdges((eds) => eds.filter((e) => e.id !== edge.id));
        }
        edgeReconnectSuccessful.current = true;
    }, [setEdges]);

    return (
        <div style={{marginInline: 'auto',display: 'flex',justifySelf: 'center', padding:'10px', alignItems: 'center', width: '80vw', height: '60vh'}}>
            <div style={{outlineStyle: 'solid', borderRadius: '10pt', marginInline: '1em',width: '70%', height:'100%' }}>
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    defaultEdgeOptions={defaultEdgeOptions}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    nodeTypes={nodeTypes}
                    snapToGrid
                    onReconnect={onReconnect}
                    onReconnectStart={onReconnectStart}
                    onReconnectEnd={onReconnectEnd}
                    onConnect={onConnect}
                    fitView
                    proOptions={{hideAttribution: true }}
                >
                    <Panel position="center-right" style={{marginInlineStart: 'auto', marginInlineEnd:'0.5em',backgroundColor: 'canvas' ,marginBottom: 'auto', marginTop:'auto', width: '20%'}}>
                        <Sidebar />
                    </Panel>
                    <Controls />
                    <Background />
                </ReactFlow>
            </div>

        </div>

    );
};

/* --| Places the VisProgUI component inside a ReactFlowProvider
 *
 * Wrapping the editor component inside a ReactFlowProvider
 * allows us to access and interact with the components inside the editor,
 * thus facilitating the addition of node specific functions inside their node definitions
 */
function VisualProgrammingUI(){
    return (
        <ReactFlowProvider>
            <VisProgUI />
        </ReactFlowProvider>
    );
}

export default VisualProgrammingUI;