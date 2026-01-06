import type { GoalNodeData } from "./GoalNode";

/**
 * Default data for this node
 */
export const GoalNodeDefaults: GoalNodeData = {
  label: "Goal Node",
  droppable: true,
  description: "",
  achieved: false,
  hasReduce: true,
  can_fail: false,
};