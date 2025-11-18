import {
  Handle,
  type NodeProps,
  Position,
  type Node,
} from '@xyflow/react';
import { Toolbar } from '../components/NodeComponents';
import styles from '../../VisProg.module.css';
import { NodeDefaults, NodeReduces, NodesInPhase, NodeTypes } from '../NodeRegistry';
import useFlowStore from '../VisProgStores';
import { TextField } from '../../../../components/TextField';

/**
 * The default data dot a phase node
 * @param label: the label of this phase
 * @param droppable: whether this node is droppable from the drop bar (initialized as true)
 * @param children: ID's of children of this node
 * @param hasReduce: whether this node has reducing functionality (true by default)
 */
export type PhaseNodeData = {
  label: string;
  droppable: boolean;
  children: string[];
  hasReduce: boolean;
};


export type PhaseNode = Node<PhaseNodeData>


/**
 * Defines how a phase node should be rendered
 * @param props NodeProps, like id, label, children
 * @returns React.JSX.Element
 */
export default function PhaseNode(props: NodeProps<Node>) {
  const data = props.data as PhaseNodeData;
  const {updateNodeData} = useFlowStore();

  const updateLabel = (value: string) => updateNodeData(props.id, {...data, label: value});

  const label_input_id = `phase_${props.id}_label_input`;

  return (
    <>
      <Toolbar nodeId={props.id} allowDelete={true}/>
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
 * Reduces each phase, including its children down into its relevant data.
 * @param props: The Node Properties of this node.
 */
export function PhaseReduce(node: Node, nodes: Node[]) {
    const thisnode = node as PhaseNode;
    const data = thisnode.data as PhaseNodeData;
    const reducableChildren = Object.entries(NodeDefaults)
              .filter(([, data]) => data.hasReduce)
              .map(([type]) => ( 
                type
              ));

    let childrenData: unknown = ""
    if (data.children != undefined) {
    childrenData = data.children.map((childId) => {
            // Reduce each of this phases' children.
            const child = nodes.find((node) => node.id == childId);
            
            // Make sure that we reduce only valid children nodes.
            if (child == undefined || child.type == undefined || !reducableChildren.includes(child.type)) return ''
            const reducer = NodeReduces[child.type as keyof typeof NodeReduces]

            if (!reducer) {
                console.warn(`No reducer found for node type ${child.type}`);
                return null;
            }

            return reducer(child, nodes);
        })}
    return {
        id: thisnode.id,
        name: data.label as string,
        children: childrenData,
    }
}


/**
 * Reduces each phase, including its children down into its relevant data.
 * @param props: The Node Properties of this node.
 */
export function PhaseReduce2(node: Node, nodes: Node[]) {
    const thisnode = node as PhaseNode;
    const data = thisnode.data as PhaseNodeData;

    // node typings that are not in phase
    let nodesNotInPhase: string[] = Object.entries(NodesInPhase)
        .filter(([, f]) => !f())
        .map(([t]) => t);

    // node typings that then are in phase
    let nodesInPhase: string[] = Object.entries(NodeTypes)
        .filter(([t]) => !nodesNotInPhase.includes(t))
        .map(([t]) => t);

    // children nodes
    let childrenNodes = nodes.filter((node) => data.children.includes(node.id));

    // Build the result object
    let result: Record<string, unknown> = {
        id: thisnode.id,
        label: data.label,
    };

    nodesInPhase.forEach((type) => {
        let typedChildren = childrenNodes.filter((child) => child.type == type);
        const reducer = NodeReduces[type as keyof typeof NodeReduces];
        if (!reducer) {
            console.warn(`No reducer found for node type ${type}`);
            result[type + "s"] = [];
        } else {
            result[type + "s"] = typedChildren.map((child) => reducer(child, nodes));
        }
    });

    return result;
}


export function PhaseConnects(thisNode: Node, otherNode: Node, isThisSource: boolean) {
  console.log("Connect functionality called.")
  const node = thisNode as PhaseNode
  const data = node.data as PhaseNodeData
  if (!isThisSource)
    data.children.push(otherNode.id)
}