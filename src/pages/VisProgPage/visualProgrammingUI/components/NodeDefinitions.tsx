import {Handle, type NodeProps, NodeToolbar, Position} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from '../../VisProg.module.css';
import useFlowStore from "../VisProgStores.tsx";
import type {
  StartNode,
  EndNode,
  PhaseNode,
  NormNode
} from "../VisProgTypes.tsx";

//

type ToolbarProps = {
  nodeId: string;
  allowDelete: boolean;
};


/**
 * Node Toolbar definition:
 * handles: node deleting functionality
 * can be added to any custom node component as a React component
 *
 * @param {string} nodeId
 * @param {boolean} allowDelete
 * @returns {React.JSX.Element}
 * @constructor
 */
export function Toolbar({nodeId, allowDelete}: ToolbarProps) {
  const {deleteNode} = useFlowStore();

  const deleteParentNode = ()=> {
    deleteNode(nodeId);
  }
  return (
    <NodeToolbar>
      <button className="Node-toolbar__deletebutton" onClick={deleteParentNode} disabled={!allowDelete}>delete</button>
    </NodeToolbar>);
}


// Definitions of Nodes

/**
 * Start Node definition:
 *
 * @param {string} id
 * @param {defaultNodeData} data
 * @returns {React.JSX.Element}
 * @constructor
 */
export const StartNodeComponent = ({id, data}: NodeProps<StartNode>) => {
  return (
    <>
      <Toolbar nodeId={id} allowDelete={false}/>
      <div className={styles.defaultNodeStart}>
        <div> data test {data.label} </div>
        <Handle type="source" position={Position.Right} id="start"/>
      </div>
    </>
  );
};


/**
 * End node definition:
 *
 * @param {string} id
 * @param {defaultNodeData} data
 * @returns {React.JSX.Element}
 * @constructor
 */
export const EndNodeComponent = ({id, data}: NodeProps<EndNode>) => {
  return (
    <>
      <Toolbar nodeId={id} allowDelete={false}/>
      <div className={styles.defaultNodeEnd}>
        <div> {data.label} </div>
        <Handle type="target" position={Position.Left} id="end"/>
      </div>
    </>
  );
};


/**
 * Phase node definition:
 *
 * @param {string} id
 * @param {defaultNodeData & {number: number}} data
 * @returns {React.JSX.Element}
 * @constructor
 */
export const PhaseNodeComponent = ({id, data}: NodeProps<PhaseNode>) => {
  return (
    <>
      <Toolbar nodeId={id} allowDelete={true}/>
      <div className={styles.defaultNodePhase}>
        <div> phase {data.number} {data.label} </div>
        <Handle type="target" position={Position.Left} id="target"/>
        <Handle type="target" position={Position.Bottom} id="norms"/>
        <Handle type="source" position={Position.Right} id="source"/>
      </div>
    </>
  );
};


/**
 * Norm node definition:
 *
 * @param {string} id
 * @param {defaultNodeData & {value: string}} data
 * @returns {React.JSX.Element}
 * @constructor
 */
export const NormNodeComponent = ({id, data}: NodeProps<NormNode>) => {
  return (
    <>
      <Toolbar nodeId={id} allowDelete={true}/>
      <div className={styles.defaultNodeNorm}>
        <div> Norm {data.label} </div>
        <Handle type="source" position={Position.Right} id="NormSource"/>
      </div>
    </>
  );
};