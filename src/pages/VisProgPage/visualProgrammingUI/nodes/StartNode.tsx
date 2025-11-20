import {
  Handle,
  type NodeProps,
  Position,
  type Node,
} from '@xyflow/react';
import { Toolbar } from '../components/NodeComponents';
import styles from '../../VisProg.module.css';


export type StartNodeData = {
  label: string;
  droppable: boolean;
  hasReduce: boolean;
};


export type StartNode = Node<StartNodeData>


/**
 * Defines how a Norm node should be rendered
 * @param props NodeProps, like id, label, children
 * @returns React.JSX.Element
 */
export default function StartNode(props: NodeProps<StartNode>) {
  return (
    <>
      <Toolbar nodeId={props.id} allowDelete={false}/>
      <div className={`${styles.defaultNode} ${styles.nodeStart}`}>
        <div className={"flex-row gap-sm"}>
          Start
        </div>
        <Handle type="source" position={Position.Right} id="source"/>
      </div>
    </>
  );
}

/**
 * The reduce function for this node type.
 * @param node this node
 * @param nodes all the nodes in the graph
 * @returns a reduced structure of this node
 */
export function StartReduce(node: Node, nodes: Node[]) {
  // Replace this for nodes functionality
  if (nodes.length <= -1) { 
    console.warn("Impossible nodes length in StartReduce") 
  } 
  return {
    id: node.id
  }
}

/**
 * This function is called whenever a connection is made with this node type (start)
 * @param thisNode the node of this node type which function is called
 * @param otherNode the other node which was part of the connection
 * @param isThisSource whether this instance of the node was the source in the connection, true = yes.
 */
export function StartConnects(thisNode: Node, otherNode: Node, isThisSource: boolean) {
  // Replace this for connection logic
  if (thisNode == undefined && otherNode == undefined && isThisSource == false) { 
    console.warn("Impossible node connection called in EndConnects")
  }
}