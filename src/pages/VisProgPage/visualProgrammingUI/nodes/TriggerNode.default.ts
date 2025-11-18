import type { TriggerNodeData } from "./TriggerNode";

/**
 * Default data for this node
 */
export const TriggerNodeDefaults: TriggerNodeData = {
  label: "Trigger Node",
  droppable: true,
  triggers: [],
  triggerType: "keywords",
  hasReduce: true,
};