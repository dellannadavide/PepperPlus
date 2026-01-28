// This program has been developed by students from the bachelor Computer Science at Utrecht
// University within the Software Project course.
// © Copyright Utrecht University (Department of Information and Computing Sciences)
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