import {
  Handle,
  type NodeProps,
  Position,
  type Connection,
  type Edge,
  type Node,
} from '@xyflow/react';
import { Toolbar } from '../components/NodeComponents';
import styles from '../../VisProg.module.css';
import useFlowStore from '../VisProgStores';
import { useState, useRef } from 'react';
import { RealtimeTextField, TextField } from '../../../../components/TextField';
import duplicateIndices from '../../../../utils/duplicateIndices';
import type { Action, ActionTypes, Plan } from '../components/Plan';
import { defaultPlan } from '../components/Plan.default';

/**
 * The default data structure for a Trigger node
 *
 * Represents configuration for a node that activates when a specific condition is met,
 * such as keywords being spoken or emotions detected.
 *
 * @property label: the display label of this Trigger node.
 * @property droppable: Whether this node can be dropped from the toolbar (default: true).
 * @property triggerType - The type of trigger ("keywords" or a custom string).
 * @property triggers - The list of keyword triggers (if applicable).
 * @property hasReduce - Whether this node supports reduction logic.
 */
export type TriggerNodeData = {
  label: string;
  droppable: boolean;
  condition?: string; // id of the belief
  plan?: Plan;
  hasReduce: boolean;
};


export type TriggerNode = Node<TriggerNodeData>


/**
 * Determines whether a Trigger node can connect to another node or edge.
 *
 * @param connection - The connection or edge being attempted to connect towards.
 * @returns `true` if the connection is defined; otherwise, `false`.
 */
export function TriggerNodeCanConnect(connection: Connection | Edge): boolean {
  return (connection != undefined);
}

/**
 * Defines how a Trigger node should be rendered
 * @param props - Node properties provided by React Flow, including `id` and `data`.
 * @returns The rendered TriggerNode React element (React.JSX.Element).
 */
export default function TriggerNode(props: NodeProps<TriggerNode>) {
  const data = props.data;
  const {updateNodeData} = useFlowStore();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [draftPlan, setDraftPlan] = useState<Plan | null>(null);

  // Helpers for inside plan creation
  const [newActionType, setNewActionType] = useState<ActionTypes>("speech");
  const [newActionName, setNewActionName] = useState("");
  const [newActionValue, setNewActionValue] = useState("");


  // Create a new Plan
  const openCreateDialog = () => {
  setDraftPlan(JSON.parse(JSON.stringify(defaultPlan)));
  dialogRef.current?.showModal();
  };

  // Edit our current plan
  const openEditDialog = () => {
    if (!data.plan) return;
    setDraftPlan(JSON.parse(JSON.stringify(data.plan)));
    dialogRef.current?.showModal();
    };

  // Close the creating/editing of our plan
  const closeDialog = () => {
    dialogRef.current?.close();
  };


  // Define the function for creating actions
    const buildAction = (): Action => {
    const id = crypto.randomUUID();
    
    switch (newActionType) {
      case "speech":
        return {
          id,
          name: newActionName,
          text: newActionValue,
          type: "speech"
        };
      case "gesture":
        return {
          id,
          name: newActionName,
          gesture: newActionValue,
          type: "gesture"
        };
      case "llm":
        return {
          id,
          name: newActionName,
          goal: newActionValue,
          type: "llm"
        };
    }
  };


  return <>
    <Toolbar nodeId={props.id} allowDelete={true}/>
    <div className={`${styles.defaultNode} ${styles.nodeTrigger} flex-col gap-sm`}>
      <div className={"flex-row gap-md"}>Triggers when the condition is met.</div>
      <div className={"flex-row gap-md"}>Condition/ Belief is currently {data.condition ? "" : "not"} set. {data.condition ? "🟢" : "🔴"}</div>
      <div className={"flex-row gap-md"}>Plan{data.plan ? (": " + data.plan.name) : ""} is currently {data.plan ? "" : "not"} set. {data.plan ? "🟢" : "🔴"}</div>
      <Handle type="source" position={Position.Right} id="TriggerSource"/>
      <Handle type="target" position={Position.Bottom} id="ConditionTarget"/>

      {/* We don't have a plan yet, show our create plan button */}
      {!data.plan && (
        <button
          className={styles.nodeButton}
          onClick={openCreateDialog}
        >
          Create Plan
        </button>
      )}
      
      {/* We have a plan, show our edit plan button */}
      {data.plan && (
        <button
          className={styles.nodeButton}
          onClick={openEditDialog}
        >
          Edit Plan
        </button>
      )}
    </div>

    {/* Define how our dialog should work */}
    <dialog ref={dialogRef} 
    className={styles.planDialog}
    onCancel={(e) => e.preventDefault()}
    >
      <form method="dialog" className="flex-col gap-md">
        <h3>{draftPlan?.id === data.plan?.id ? "Edit Plan" : "Create Plan"}</h3>

        {/*Text field to edit the name of our draft plan*/}
        <div className={styles.planEditor}>
          {/* LEFT: plan info + add action */}
          <div className={styles.planEditorLeft}>
            {/* Plan name */}
            {draftPlan && (
              <div className="flex-col gap-sm">
                <label htmlFor="plan-name">Plan Name</label>
                <TextField
                  id="plan-name"
                  value={draftPlan.name}
                  setValue={(name) =>
                    setDraftPlan({
                      ...draftPlan,
                      name,
                    })
                  }
                />
              </div>
            )}

            {/* Add action UI */}
            {draftPlan && (
              <div className="flex-col gap-sm">
                <h4>Add Action</h4>
            
                <label>
                  Action Type  <wbr></wbr> {/* Just moves the selector over a bit :) */}
                  <select
                    value={newActionType}
                    onChange={(e) =>
                      setNewActionType(e.target.value as ActionTypes)
                    }
                  >
                    <option value="speech">Speech Action</option>
                    <option value="gesture">Gesture Action</option>
                    <option value="llm">LLM Action</option>
                  </select>
                </label>
                  
                <TextField
                  value={newActionName}
                  setValue={setNewActionName}
                  placeholder="Action name"
                />

                <TextField
                  value={newActionValue}
                  setValue={setNewActionValue}
                  placeholder={
                    newActionType === "speech"
                      ? "Speech text"
                      : newActionType === "gesture"
                      ? "Gesture name"
                      : "LLM goal"
                  }
                />

                <button
                  type="button"
                  disabled={!newActionName || !newActionValue}
                  onClick={() => {
                    if (!draftPlan) return;
                  
                    const action = buildAction();
                  
                    setDraftPlan({
                      ...draftPlan,
                      steps: [...draftPlan.steps, action],
                    });
                  
                    setNewActionName("");
                    setNewActionValue("");
                    setNewActionType("speech");
                  }}
                >
                  Add Step
                </button>
              </div>
            )}
          </div>
          
          {/* RIGHT: steps list */}
          <div className={styles.planEditorRight}>
            <h4>Steps</h4>
          
            {draftPlan && draftPlan.steps.length === 0 && (
              <div className={styles.emptySteps}>
                No steps yet
              </div>
            )}

            {draftPlan?.steps.map((step, index) => (
              <div
                key={step.id}
                className={styles.planStep}
                onClick={() => {
                  if (!draftPlan) return;
                  setDraftPlan({
                    ...draftPlan,
                    steps: draftPlan.steps.filter((s) => s.id !== step.id),
                  });
                }}
              >
                <span className={styles.stepIndex}>{index + 1}.</span>
                <span className={styles.stepName}>{step.name}</span>
                <span className={styles.stepType}>{step.type}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-row gap-md">
          {/*Button to close the plan editor.*/}
          <button
            type="button"
            onClick={() => {
              setDraftPlan(null);
              closeDialog();
            }}
          >
            Cancel
          </button>
          
          {/*Button to save the draftPlan to the plan in the Node.*/}
          <button
            type="button"
            disabled={!draftPlan}
            onClick={() => {
              if (!draftPlan) return;
            
              updateNodeData(props.id, {
                ...data,
                plan: draftPlan,
              });
              setDraftPlan(null);
              closeDialog();
            }}
          >
            {draftPlan?.id === data.plan?.id ? "Confirm" : "Create"}
          </button>

          {/*Button to reset the plan*/}
          <button
            type="button"
            disabled={!draftPlan}
            onClick={() => {
              if (!draftPlan) return;
              updateNodeData(props.id, {
                ...data,
                plan: undefined,
              });
              setNewActionName("")
              setNewActionType("speech")
              setNewActionValue("")
              setDraftPlan(defaultPlan)
            }}
          >
            Reset
          </button>
        </div>
      </form>
    </dialog>
  </>;
}

/**
 * Reduces each Trigger, including its children down into its core data.
 * @param node - The Trigger node to reduce.
 * @param _nodes - The list of all nodes in the current flow graph.
 * @returns A simplified object containing the node label and its list of triggers.
 */
export function TriggerReduce(node: Node, _nodes: Node[]) {
  const data = node.data;
  switch (data.triggerType) {
    case "keywords":
      return {
        id: node.id,
        type: "keywords",
        label: data.label,
        keywords: data.triggers,
      };
    default:
      return {
        ...data,
        id: node.id,
      };
  }
}

/**
 * This function is called whenever a connection is made with this node type as the target
 * @param _thisNode the node of this node type which function is called
 * @param _sourceNodeId the source of the received connection
 */
export function TriggerConnectionTarget(_thisNode: Node, _sourceNodeId: string) {
  // no additional connection logic exists yet
  const data = _thisNode.data as TriggerNodeData;
  // If we got a belief connected, this is the condition for the norm.
  if ((useFlowStore.getState().nodes.find((node) => node.id === _sourceNodeId && node.type === 'basic_belief' /* TODO: Add the option for an inferred belief */))) {
      data.condition = _sourceNodeId;
    }
}

/**
 * This function is called whenever a connection is made with this node type as the source
 * @param _thisNode the node of this node type which function is called
 * @param _targetNodeId the target of the created connection
 */
export function TriggerConnectionSource(_thisNode: Node, _targetNodeId: string) {
  // no additional connection logic exists yet
}

/**
 * This function is called whenever a connection is disconnected with this node type as the target
 * @param _thisNode the node of this node type which function is called
 * @param _sourceNodeId the source of the disconnected connection
 */
export function TriggerDisconnectionTarget(_thisNode: Node, _sourceNodeId: string) {
  // no additional connection logic exists yet
  const data = _thisNode.data as TriggerNodeData;
    // remove if the target of disconnection was our condition
    if (_sourceNodeId == data.condition) data.condition = undefined
}

/**
 * This function is called whenever a connection is disconnected with this node type as the source
 * @param _thisNode the node of this node type which function is called
 * @param _targetNodeId the target of the diconnected connection
 */
export function TriggerDisconnectionSource(_thisNode: Node, _targetNodeId: string) {
  // no additional connection logic exists yet
}

// Definitions for the possible triggers, being keywords and emotions

/** Represents a single keyword trigger entry. */
type Keyword = { id: string, keyword: string };

/** Properties for an emotion-type trigger node. */
export type EmotionTriggerNodeProps = {
  type: "emotion";
  value: string;
}

/** Props for a keyword-type trigger node. */
export type KeywordTriggerNodeProps = {
  type: "keywords";
  value: Keyword[];
}

/** Union type for all possible Trigger node configurations. */
export type TriggerNodeProps = EmotionTriggerNodeProps | KeywordTriggerNodeProps;

/**
 * Renders an input element that allows users to add new keyword triggers.
 *
 * When the input is committed, the `addKeyword` callback is called with the new keyword.
 *
 * @param param0 - An object containing the `addKeyword` function.
 * @returns A React element(React.JSX.Element) providing an input for adding keywords.
 */
function KeywordAdder({ addKeyword }: { addKeyword: (keyword: string) => void }) {
  const [input, setInput] = useState("");

  const text_input_id = "keyword_adder_input";

  return <div className={"flex-row gap-md"}>
    <label htmlFor={text_input_id}>New Keyword:</label>
    <RealtimeTextField
      id={text_input_id}
      value={input}
      setValue={setInput}
      onCommit={() => {
        if (!input) return;
        addKeyword(input);
        setInput("");
      }}
      placeholder={"..."}
      className={"flex-1"}
    />
  </div>;
}

/**
 * Displays and manages a list of keyword triggers for a Trigger node.
 * Handles adding, editing, and removing keywords, as well as detecting duplicate entries.
 *
 * @param keywords - The current list of keyword triggers.
 * @param setKeywords - A callback to update the keyword list in the parent node.
 * @returns A React element(React.JSX.Element) for editing keyword triggers.
 */
function Keywords({
  keywords,
  setKeywords,
}: {
  keywords: Keyword[];
  setKeywords: (keywords: Keyword[]) => void;
}) {
  type Interpolatable = string | number | boolean | bigint | null | undefined;

  const inputElementId = (id: Interpolatable) => `keyword_${id}_input`;

  /** Indices of duplicates in the keyword array. */
  const [duplicates, setDuplicates] = useState<number[]>([]);

  function replace(id: string, value: string) {
    value = value.trim();
    const newKeywords = value === ""
      ? keywords.filter((kw) => kw.id != id)
      : keywords.map((kw) => kw.id === id ? {...kw, keyword: value} : kw);
    setKeywords(newKeywords);
    setDuplicates(duplicateIndices(newKeywords.map((kw) => kw.keyword)));
  }

  function add(value: string) {
    value = value.trim();
    if (value === "") return;
    const newKeywords = [...keywords, {id: crypto.randomUUID(), keyword: value}];
    setKeywords(newKeywords);
    setDuplicates(duplicateIndices(newKeywords.map((kw) => kw.keyword)));
  }

  return <>
    <span>Triggers when {keywords.length <= 1 ? "the keyword is" : "all keywords are"} spoken.</span>
    {[...keywords].map(({id, keyword}, index) => {
      return <div key={id} className={"flex-row gap-md"}>
        <label htmlFor={inputElementId(id)}>Keyword:</label>
        <TextField
          id={inputElementId(id)}
          value={keyword}
          setValue={(val) => replace(id, val)}
          placeholder={"..."}
          className={"flex-1"}
          invalid={duplicates.includes(index)}
        />
      </div>;
    })}
    <KeywordAdder addKeyword={add} />
  </>;
}