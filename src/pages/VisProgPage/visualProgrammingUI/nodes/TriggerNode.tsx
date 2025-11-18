import {
  Handle,
  type NodeProps,
  Position,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react';
import { Toolbar } from '../components/NodeComponents';
import styles from '../../VisProg.module.css';

/**
 * The default data dot a Trigger node
 * @param label: the label of this Trigger
 * @param droppable: whether this node is droppable from the drop bar (initialized as true)
 * @param children: ID's of children of this node
 */
export type TriggerNodeData = {
  label: string;
  droppable: boolean;
  TriggerList: string[];
  hasReduce: boolean;
};



export type TriggerNode = Node<TriggerNodeData>


export function TriggerNodeCanConnect(connection: Connection | Edge): boolean {
  return (connection != undefined);
}

/**
 * Defines how a Trigger node should be rendered
 * @param props NodeProps, like id, label, children
 * @returns React.JSX.Element
 */
export default function TriggerNode(props: NodeProps<Node>) {
  const label_input_id = `Trigger_${props.id}_label_input`;
  const data = props.data as TriggerNodeData;
  return (
    <>
      <Toolbar nodeId={props.id} allowDelete={true}/>
      <div className={`${styles.defaultNode} ${styles.nodeTrigger}`}>
        <div className={"flex-row gap-sm"}>
          <label htmlFor={label_input_id}></label>
          {props.data.label as string}
        </div>
        {data.TriggerList.map((Trigger) => (<div>{Trigger}</div>))}
        <Handle type="target" position={Position.Right} id="phase"/>
      </div>
    </>
  );
}

/**
 * Reduces each Trigger, including its children down into its relevant data.
 * @param props: The Node Properties of this node.
 */
export function TriggerReduce(node: Node, nodes: Node[]) {
  // Replace this for nodes functionality
  if (nodes.length <= -1) { 
    console.warn("Impossible nodes length in TriggerReduce") 
  } 
  const data = node.data as TriggerNodeData;
    return {
      label: data.label,
      list: data.TriggerList,
    }
}

export function TriggerConnects(thisNode: Node, otherNode: Node, isThisSource: boolean) {
  // Replace this for connection logic
  if (thisNode == undefined && otherNode == undefined && isThisSource == false) { 
    console.warn("Impossible node connection called in EndConnects")
  }
}