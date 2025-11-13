import type {Edge} from "@xyflow/react";
import type {AppNode, GoalNode, NormNode, PhaseNode, TriggerNode} from "./VisProgTypes.tsx";
import type {TriggerNodeProps} from "./components/TriggerNodeComponent.tsx";


export type Reduced<T> = { id: string } & T;

/**
 * defines how a norm is represented in the simplified behavior program
  */
export type NormData = {
  name: string;
  value: string;
};

/**
 * defines how a goal is represented in the simplified behavior program
 */
export type GoalData = {
  name: string;
  description: string;
  achieved: boolean;
};

/**
 * definition of a PhaseData object, it contains all phaseData that is relevant
 * for further processing and execution of a phase.
 */
export type PhaseData = {
  norms: NormData[];
  goals: GoalData[];
  triggers: TriggerNodeProps[];
};

/**
 * Describes a single phase within the simplified representation of a behavior program,
 *
 * Contains:
 * - the id of the described phase,
 * - the name of the described phase,
 * - the id of the next phase in the user defined behavior program
 * - the data property of the described phase node
 *
 * @NOTE at the moment the type definitions do not support branching programs,
 * if branching of phases is to be supported in the future, the type definition for Phase has to be updated
 */
export type Phase = {
  id: string;
  name: string;
  nextPhaseId: string;
  phaseData: PhaseData;
};

/**
 * Describes a simplified behavior program as a list of Phase objects
 */
export type BehaviorProgram = Phase[];



export type NormReducer = (node: NormNode) => Reduced<NormData>;
export type GoalReducer = (node: GoalNode) => Reduced<GoalData>;
export type TriggerReducer = (node: TriggerNode) => Reduced<TriggerNodeProps>;
export type PhaseReducer = (
  preparedPhase: PreparedPhase,
  normReducer: NormReducer,
  goalReducer: GoalReducer,
  triggerReducer: TriggerReducer,
) => Phase;

/**
 * contains:
 *
 * - list of phases, sorted based on position in chain between the start and end node
 * - a dictionary containing all outgoing connections,
 * to other phase or end nodes, for each phase node uses the id of the source node as key
 * and the id of the target node as value
 *
 */
export type OrderedPhases = {
  phaseNodes: PhaseNode[];
  connections: Map<string, string>;
};

/**
 * A single prepared phase,
 * contains:
 * - the described phaseNode,
 * - the id of the next phaseNode or "end" for the end node
 * - a list of the normNodes that are connected to the described phase
 * - a list of the goalNodes that are connected to the described phase
 */
export type PreparedPhase = {
  phaseNode: PhaseNode;
  nextPhaseId: string;
  connectedNorms: NormNode[];
  connectedGoals: GoalNode[];
  connectedTriggers: TriggerNode[];
};

/**
 * a list of PreparedPhase objects,
 * describes the preprocessed state of a program,
 * before the contents of the node
 */
export type PreparedGraph = PreparedPhase[];

export type GraphPreprocessor = (nodes: AppNode[], edges: Edge[]) => PreparedGraph;




