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
  NormNode, GoalNode
} from "../VisProgTypes.tsx";
import {TextField} from "../../../../components/TextField.tsx";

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
  const {updateNodeData} = useFlowStore();

  const updateLabel = (value: string) => updateNodeData(id, {...data, label: value});

  const label_input_id = `phase_${id}_label_input`;

  return (
    <>
      <Toolbar nodeId={id} allowDelete={true}/>
      <div className={`${styles.defaultNode} ${styles.nodePhase}`}>
        <div className={"flex-row gap-sm"}>
          <label htmlFor={label_input_id}>Name:</label>
          <TextField
            id={label_input_id}
            value={data.label}
            setValue={updateLabel}
            placeholder={"Phase ..."}
          />
        </div>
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
 */
export const NormNodeComponent = ({id, data}: NodeProps<NormNode>) => {
  const {updateNodeData} = useFlowStore();

  const text_input_id = `norm_${id}_text_input`;

  const setValue = (value: string) => {
    updateNodeData(id, {value: value});
  }

  return <>
    <Toolbar nodeId={id} allowDelete={true}/>
    <div className={`${styles.defaultNode} ${styles.nodeNorm}`}>
      <div className={"flex-row gap-sm"}>
        <label htmlFor={text_input_id}>Norm:</label>
        <TextField
          id={text_input_id}
          value={data.value}
          setValue={(val) => setValue(val)}
          placeholder={"Pepper should ..."}
        />
      </div>
      <Handle type="source" position={Position.Right} id="NormSource"/>
    </div>
  </>;
};

export const GoalNodeComponent = ({id, data}: NodeProps<GoalNode>) => {
  const {updateNodeData} = useFlowStore();

  const text_input_id = `goal_${id}_text_input`;
  const checkbox_id = `goal_${id}_checkbox`;

  const setDescription = (value: string) => {
    updateNodeData(id, {...data, description: value});
  }

  const setAchieved = (value: boolean) => {
    updateNodeData(id, {...data, achieved: value});
  }

  return <>
    <Toolbar nodeId={id} allowDelete={true}/>
    <div className={`${styles.defaultNode} ${styles.nodeGoal} flex-col gap-sm`}>
      <div className={"flex-row gap-md"}>
        <label htmlFor={text_input_id}>Goal:</label>
        <TextField
          id={text_input_id}
          value={data.description}
          setValue={(val) => setDescription(val)}
          placeholder={"To ..."}
        />
      </div>
      <div className={"flex-row gap-md align-center"}>
        <label htmlFor={checkbox_id}>Achieved:</label>
        <input
          id={checkbox_id}
          type={"checkbox"}
          value={data.achieved ? "checked" : ""}
          onChange={(e) => setAchieved(e.target.checked)}
        />
      </div>
      <Handle type="source" position={Position.Right} id="GoalSource"/>
    </div>
  </>;
}
