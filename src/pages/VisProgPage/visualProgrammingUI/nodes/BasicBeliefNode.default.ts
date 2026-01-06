import type { BasicBeliefNodeData } from "./BasicBeliefNode";


/**
 * Default data for this node
 */
export const BasicBeliefNodeDefaults: BasicBeliefNodeData = {
  label: "Belief",
  droppable: true,
  belief: {type: "keyword", id: "help", value: "help", label: "Keyword said:"},
  hasReduce: true,
};