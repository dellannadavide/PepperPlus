// This program has been developed by students from the bachelor Computer Science at Utrecht
// University within the Software Project course.
// © Copyright Utrecht University (Department of Information and Computing Sciences)
import type { NormNodeData } from "./NormNode";

/**
 * Default data for this node
 */
export const NormNodeDefaults: NormNodeData = {
  label: "Norm Node",
  droppable: true,
  condition: undefined,
  norm: "",
  hasReduce: true,
  critical: false,
};