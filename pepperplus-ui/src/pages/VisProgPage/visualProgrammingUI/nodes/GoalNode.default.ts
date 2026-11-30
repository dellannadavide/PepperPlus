// This program has been developed by students from the bachelor Computer Science at Utrecht
// University within the Software Project course.
// © Copyright Utrecht University (Department of Information and Computing Sciences)
import type { GoalNodeData } from "./GoalNode";

/**
 * Default data for this node
 */
export const GoalNodeDefaults: GoalNodeData = {
  label: "Goal Node",
  name: "",
  droppable: true,
  description: "",
  achieved: false,
  hasReduce: true,
  can_fail: false,
};