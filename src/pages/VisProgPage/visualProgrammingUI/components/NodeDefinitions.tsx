import {
  Handle,
  type NodeProps,
  NodeToolbar,
  Position
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import styles from '../../VisProg.module.css';
import useFlowStore from "../VisProgStores.tsx";
import type {
  StartNode,
  EndNode,
  PhaseNode,
  NormNode
} from "../VisProgTypes.tsx";

//Toolbar definitions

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

// Renaming component

/**
 * Adds a component that can be used to edit a node's label entry inside its Data
 * can be added to any custom node that has a label inside its Data
 *
 * @param {string} nodeLabel
 * @param {string} nodeId
 * @returns {React.JSX.Element}
 * @constructor
 */
export function EditableName({nodeLabel = "new node", nodeId} : { nodeLabel : string, nodeId: string}) {
  const {updateNodeData} = useFlowStore();

  const updateData  = (event: React.FocusEvent<HTMLInputElement>) => {
    const input = event.target.value;
    updateNodeData(nodeId, {label: input});
    event.currentTarget.setAttribute("readOnly", "true");
    window.getSelection()?.empty();
    event.currentTarget.classList.replace("nodrag", "drag"); // enable dragging of the node with cursor on the input box
  };

  const updateOnEnter = (event: React.KeyboardEvent<HTMLInputElement>) => { if (event.key === "Enter") (event.target as HTMLInputElement).blur(); };

  const enableEditing = (event: React.MouseEvent<HTMLInputElement>) => {
    if(event.currentTarget.hasAttribute("readOnly")) {
      event.currentTarget.removeAttribute("readOnly"); // enable editing
      event.currentTarget.select(); // select the text input
      window.getSelection()?.collapseToEnd(); // move the caret to the end of the current value
      event.currentTarget.classList.replace("drag", "nodrag"); // disable dragging using input box
    }
  }

  return (
    <div className={styles.NodeTextBar }>
      <label>name: </label>
      <input
        className={`drag ${styles.nodeTextInput}`} // prevents dragging the component when user has focused the text input
        type={"text"}
        defaultValue={nodeLabel}
        onKeyDown={updateOnEnter}
        onBlur={updateData}
        onClick={enableEditing}
        maxLength={25}
        readOnly
      />
    </div>
  )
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
      <div className={`${styles.defaultNode} ${styles.nodeStart}`}>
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
      <div className={`${styles.defaultNode} ${styles.nodeEnd}`}>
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
      <div className={`${styles.defaultNode} ${styles.nodePhase}`}>
        <EditableName nodeLabel={data.label} nodeId={id}/>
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
      <div className={`${styles.defaultNode} ${styles.nodeNorm}`}>
        <EditableName nodeLabel={data.label} nodeId={id}/>
        <Handle type="source" position={Position.Right} id="NormSource"/>
      </div>
    </>
  );
};