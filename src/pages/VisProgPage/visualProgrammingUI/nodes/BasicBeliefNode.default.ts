import type { BasicBeliefNodeData } from "./BasicBeliefNode.tsx";


/**
 * Default data for this node
 */
export const BasicBeliefNodeDefaults: BasicBeliefNodeData = {
  label: "Belief",
  droppable: true,
  belief: {type: "keyword", id: "", value: "", label: "Keyword said:"},
  hasReduce: true,
};