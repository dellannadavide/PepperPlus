import type { TriggerNodeData } from "./TriggerNode";

/**
 * Default data for this node
 */
export const TriggerNodeDefaults: TriggerNodeData = {
  label: "Trigger Node",
  droppable: true,
  triggers: [{id: "help-trigger", keyword:"help"}],
  triggerType: "keywords",
  hasReduce: true,
};