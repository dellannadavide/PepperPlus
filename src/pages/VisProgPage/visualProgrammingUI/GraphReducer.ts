import {
  type Edge,
  getIncomers,
  getOutgoers
} from '@xyflow/react';
import useFlowStore from "./VisProgStores.tsx";
import type {
  BehaviorProgram,
  GoalData,
  GoalReducer,
  GraphPreprocessor,
  NormData,
  NormReducer,
  OrderedPhases,
  Phase,
  PhaseReducer,
  PreparedGraph,
  PreparedPhase, Reduced, TriggerReducer
} from "./GraphReducerTypes.ts";
import type {
  AppNode,
  GoalNode,
  NormNode,
  PhaseNode, TriggerNode
} from "./VisProgTypes.tsx";
import type {TriggerNodeProps} from "./components/TriggerNodeComponent.tsx";

/**
 * Reduces the current graph inside the visual programming editor into a BehaviorProgram
 *
 * @param {GraphPreprocessor} graphPreprocessor
 * @param {PhaseReducer} phaseReducer
 * @param {NormReducer} normReducer
 * @param {GoalReducer} goalReducer
 * @param {TriggerReducer} triggerReducer
 * @returns {BehaviorProgram}
 */
export default function graphReducer(
  graphPreprocessor: GraphPreprocessor = defaultGraphPreprocessor,
  phaseReducer: PhaseReducer = defaultPhaseReducer,
  normReducer: NormReducer = defaultNormReducer,
  goalReducer: GoalReducer = defaultGoalReducer,
  triggerReducer: TriggerReducer = defaultTriggerReducer,
) : BehaviorProgram {
  const nodes: AppNode[] = useFlowStore.getState().nodes;
  const edges: Edge[] = useFlowStore.getState().edges;
  const preparedGraph: PreparedGraph = graphPreprocessor(nodes, edges);

  return preparedGraph.map((preparedPhase: PreparedPhase) : Phase =>
    phaseReducer(
      preparedPhase,
      normReducer,
      goalReducer,
      triggerReducer,
    ));
};

/**
 * reduces a single preparedPhase to a Phase object
 * the Phase object describes a single phase in a BehaviorProgram
 *
 * @param {PreparedPhase} phase
 * @param {NormReducer} normReducer
 * @param {GoalReducer} goalReducer
 * @param {TriggerReducer} triggerReducer
 * @returns {Phase}
 */
export function defaultPhaseReducer(
  phase: PreparedPhase,
  normReducer: NormReducer = defaultNormReducer,
  goalReducer: GoalReducer = defaultGoalReducer,
  triggerReducer: TriggerReducer = defaultTriggerReducer,
) : Phase {
  return {
    id: phase.phaseNode.id,
    name: phase.phaseNode.data.label,
    nextPhaseId: phase.nextPhaseId,
    phaseData: {
      norms: phase.connectedNorms.map(normReducer),
      goals: phase.connectedGoals.map(goalReducer),
      triggers: phase.connectedTriggers.map(triggerReducer),
    }
  }
}

/**
 * the default implementation of the goalNode reducer function
 *
 * @param {GoalNode} node
 * @returns {GoalData}
 */
function defaultGoalReducer(node: GoalNode) : Reduced<GoalData> {
  return {
    id: node.id,
    name: node.data.label,
    description: node.data.description,
    achieved: node.data.achieved,
  }
}

/**
 * the default implementation of the normNode reducer function
 *
 * @param {NormNode} node
 * @returns {NormData}
 */
function defaultNormReducer(node: NormNode) :Reduced<NormData> {
  return {
    id: node.id,
    name: node.data.label,
    value: node.data.value
  }
}

function defaultTriggerReducer(node: TriggerNode): Reduced<TriggerNodeProps> {
  return {
    id: node.id,
    ...node.data,
  }
}

// Graph preprocessing functions:

/**
 * Preprocesses the provide state of the behavior editor graph, preparing it for further processing in
 * the graphReducer function
 *
 * @param {AppNode[]} nodes
 * @param {Edge[]} edges
 * @returns {PreparedGraph}
 */
export function defaultGraphPreprocessor(nodes: AppNode[], edges: Edge[]) : PreparedGraph {
  const norms : NormNode[] = nodes.filter((node) => node.type === 'norm') as NormNode[];
  const goals : GoalNode[] = nodes.filter((node) => node.type === 'goal') as GoalNode[];
  const triggers : TriggerNode[] = nodes.filter((node) => node.type === 'trigger') as TriggerNode[];
  const orderedPhases : OrderedPhases = orderPhases(nodes, edges);

  return orderedPhases.phaseNodes.map((phase: PhaseNode) : PreparedPhase => {
    const nextPhase = orderedPhases.connections.get(phase.id);
      return {
        phaseNode: phase,
        nextPhaseId: nextPhase as string,
        connectedNorms: getIncomers({id: phase.id}, norms,edges),
        connectedGoals: getIncomers({id: phase.id}, goals,edges),
        connectedTriggers: getIncomers({id: phase.id}, triggers, edges),
      };
    });
}

/**
 * orderPhases takes the state of the graph created by the editor and turns it into an OrderedPhases object.
 *
 * @param {AppNode[]} nodes
 * @param {Edge[]} edges
 * @returns {OrderedPhases}
 */
export function orderPhases(nodes: AppNode[],edges: Edge[]) : OrderedPhases {
  // find the first Phase node
  const phaseNodes : PhaseNode[] = nodes.filter((node) => node.type === 'phase') as PhaseNode[];
  const startNodeIndex = nodes.findIndex((node : AppNode):boolean  => {return (node.type === 'start');});
  const firstPhaseNode = getOutgoers({ id: nodes[startNodeIndex].id },phaseNodes,edges);

  // recursively adds the phase nodes to a list in the order they are connected in the graph
  const nextPhase  = (
    currentIndex: number,
    { phaseNodes: phases, connections: connections} : OrderedPhases
  ) : OrderedPhases => {
    // get the current phase and the next phases;
    const currentPhase = phases[currentIndex];
    const nextPhaseNodes = getOutgoers(currentPhase,phaseNodes,edges);
    const nextNodes = getOutgoers(currentPhase,nodes, edges);

    // handles adding of the next phase to the chain, and error handle if an invalid state is received
    if (nextPhaseNodes.length === 1 && nextNodes.length === 1) {
      connections.set(currentPhase.id, nextPhaseNodes[0].id);
      return nextPhase(phases.push(nextPhaseNodes[0] as PhaseNode) - 1, {phaseNodes: phases, connections: connections});
    } else {
      // handle erroneous states
      if (nextNodes.length === 0){
        throw new Error(`| INVALID PROGRAM | the source handle of "${currentPhase.id}" doesn't have any outgoing connections`);
      } else {
        if (nextNodes.length > 1) {
          throw new Error(`| INVALID PROGRAM | the source handle of "${currentPhase.id}" connects to too many targets`);
        } else {
          if (nextNodes[0].type === "end"){
            connections.set(currentPhase.id, "end");
            // returns the final output of the function
            return { phaseNodes: phases, connections: connections};
          } else {
            throw new Error(`| INVALID PROGRAM | the node "${nextNodes[0].id}" that "${currentPhase.id}" connects to is not a phase or end node`);
          }
        }
      }
    }
  }
  // initializes the Map describing the connections between phase nodes
  // we need this Map to make sure we preserve this information,
  // so we don't need to do checks on the entire set of edges in further stages of the reduction algorithm
  const connections : Map<string, string> = new Map();

  // returns an empty list if no phase nodes are present, otherwise returns an ordered list of phaseNodes
  if (firstPhaseNode.length > 0) {
      return nextPhase(0, {phaseNodes: [firstPhaseNode[0] as PhaseNode], connections: connections})
  } else { return {phaseNodes: [], connections: connections} }
}