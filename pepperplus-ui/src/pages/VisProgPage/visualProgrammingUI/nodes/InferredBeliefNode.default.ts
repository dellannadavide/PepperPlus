// This program has been developed by students from the bachelor Computer Science at Utrecht
// University within the Software Project course.
// © Copyright Utrecht University (Department of Information and Computing Sciences)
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