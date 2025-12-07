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
 * @param _nodes all the nodes in the graph
 * @returns a reduced structure of this node
 */
export function StartReduce(node: Node, _nodes: Node[]) {
  // Replace this for nodes functionality
  return {
    id: node.id
  }
}

/**
 * This function is called whenever a connection is made with this node type (start)
 * @param _thisNode the node of this node type which function is called
 * @param _otherNode the other node which was part of the connection
 * @param _isThisSource whether this instance of the node was the source in the connection, true = yes.
 */
export function StartConnects(_thisNode: Node, _otherNode: Node, _isThisSource: boolean) {
}