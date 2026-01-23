import type { InferredBeliefNodeData } from "./InferredBeliefNode.tsx";


/**
 * Default data for this node
 */
export const InferredBeliefNodeDefaults: InferredBeliefNodeData = {
  label: "AND/OR",
  droppable: true,
  inferredBelief: {
    left: undefined,
    operator: true,
    right: undefined
  },
  hasReduce: true,
};