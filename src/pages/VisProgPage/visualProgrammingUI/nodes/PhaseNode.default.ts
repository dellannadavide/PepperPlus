import type { PhaseNodeData } from "./PhaseNode";

/**
 * Default data for this node
 */
export const PhaseNodeDefaults: PhaseNodeData = {
  label: "Phase Node",
  droppable: true,
  children: [],
  hasReduce: true,
  nextPhaseId: null,
  isFirstPhase: false,
};