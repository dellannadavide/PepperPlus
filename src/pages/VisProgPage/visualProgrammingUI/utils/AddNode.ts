import type { XYPosition } from "@xyflow/react";
import { NodeDefaults, type NodeTypes } from "../NodeRegistry";
import useFlowStore from "../VisProgStores";


/**
 * addNode — adds a new node to the flow using the unified class-based system.
 * Keeps numbering logic for phase/norm nodes.
 */
export default function addNode(nodeType: keyof typeof NodeTypes, position: XYPosition) {
  const { nodes, setNodes } = useFlowStore.getState();

  // Find out if there's any default data about our ndoe
  const defaultData = NodeDefaults[nodeType] ?? {}

  // Currently, we find out what the Id is by checking the last node and adding one
  const sameTypeNodes = nodes.filter((node) => node.type === nodeType);
  const nextNumber =
    sameTypeNodes.length > 0
      ? (() => {
          const lastNode = sameTypeNodes[sameTypeNodes.length - 1];
          const parts = lastNode.id.split('-');
          const lastNum = Number(parts[1]);
          return Number.isNaN(lastNum) ? sameTypeNodes.length + 1 : lastNum + 1;
        })()
      : 1;
  const id = `${nodeType}-${nextNumber}`;
  
  // Create new node
  const newNode = {
    id: id,
    type: nodeType,
    position,
    // Deep copy using JSON because thats how things work:
    // Ref: https://developer.mozilla.org/en-US/docs/Glossary/Deep_copy
    data: JSON.parse(JSON.stringify(defaultData))
  }
  setNodes([...nodes, newNode]);
}