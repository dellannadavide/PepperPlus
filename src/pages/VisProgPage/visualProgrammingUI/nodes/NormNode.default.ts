import type { NormNodeData } from "./NormNode";

/**
 * Default data for this node
 */
export const NormNodeDefaults: NormNodeData = {
  label: "Norm Node",
  droppable: true,
  conditions: [],
  norm: "",
  hasReduce: true,
  critical: false,
};