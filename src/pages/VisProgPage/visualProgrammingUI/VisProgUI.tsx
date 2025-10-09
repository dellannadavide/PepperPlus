import './VisProgUI.css'

import {
  Background,
  Controls,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
  StartNode,
  EndNode,
  PhaseNode,
  NormNode
} from './components/NodeDefinitions.tsx';

import {Sidebar} from './components/DragDropSidebar.tsx';

import useFlowStore from './VisProgStores.tsx';
import {useShallow} from 'zustand/react/shallow';
import type {FlowState} from './VisProgTypes.tsx';

// --| config starting params for flow |--

/**
 * contains the types of all nodes that are available in the editor
 */
const NODE_TYPES = {
  start: StartNode,
  end: EndNode,
  phase: PhaseNode,
  norm: NormNode
};

/**
 * defines how the default edge looks inside the editor
 */
const DEFAULT_EDGE_OPTIONS = {
  type: 'default',
  markerEnd: {
    type: MarkerType.ArrowClosed,
    color: '#505050',
  },
};

const selector = (state: FlowState) => ({
  nodes: state.nodes,
  edges: state.edges,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  onReconnectStart: state.onReconnectStart,
  onReconnectEnd: state.onReconnectEnd,
  onReconnect: state.onReconnect
});

// --| define ReactFlow editor |--

const VisProgUI = () => {
  const {
    nodes, edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    onReconnect,
    onReconnectStart,
    onReconnectEnd
  } = useFlowStore(useShallow(selector)); // instructs the editor to use the corresponding functions from the FlowStore

  return (
    <div className={'outer-editor-container'}>
      <div className={'inner-editor-container'}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          defaultEdgeOptions={DEFAULT_EDGE_OPTIONS}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onReconnect={onReconnect}
          onReconnectStart={onReconnectStart}
          onReconnectEnd={onReconnectEnd}
          onConnect={onConnect}
          snapToGrid
          fitView
          proOptions={{hideAttribution: true}}
        >
          <Panel position="top-center" className={'dnd-panel'}>
            <Sidebar/> {/* contains the drag and drop panel for nodes */}
          </Panel>
          <Controls/>
          <Background/>
        </ReactFlow>
      </div>
    </div>
  );
};


/**
 * Places the VisProgUI component inside a ReactFlowProvider
 *
 * Wrapping the editor component inside a ReactFlowProvider
 * allows us to access and interact with the components inside the editor, outside the editor definition,
 * thus facilitating the addition of node specific functions inside their node definitions
 */
function VisualProgrammingUI() {
  return (
    <ReactFlowProvider>
      <VisProgUI/>
    </ReactFlowProvider>
  );
}

export default VisualProgrammingUI;