import StartNode, { StartConnects, StartNodeDefaults, StartReduce } from "./nodes/StartNode";
import EndNode, { EndConnects, EndNodeDefaults, EndReduce } from "./nodes/EndNode";
import PhaseNode, { PhaseConnects, PhaseNodeDefaults, PhaseReduce } from "./nodes/PhaseNode";
import NormNode, { NormConnects, NormNodeDefaults, NormReduce } from "./nodes/NormNode";

export const NodeTypes = {
  start: StartNode,
  end: EndNode,
  phase: PhaseNode,
  norm: NormNode,
};

// Default node data for creation 
export const NodeDefaults = {
  start: StartNodeDefaults,
  end: EndNodeDefaults,
  phase: PhaseNodeDefaults,
  norm: NormNodeDefaults,
};

export const NodeReduces = {
  start: StartReduce,
  end: EndReduce,
  phase: PhaseReduce,
  norm: NormReduce,
}

export const NodeConnects = {
  start: StartConnects,
  end: EndConnects,
  phase: PhaseConnects,
  norm: NormConnects,
}