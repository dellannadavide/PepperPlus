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
import { useState } from 'react';
import { RealtimeTextField, TextField } from '../../../../components/TextField';
import duplicateIndices from '../../../../utils/duplicateIndices';

/**
 * The default data dot a Trigger node
 * @param label: the label of this Trigger
 * @param droppable: whether this node is droppable from the drop bar (initialized as true)
 * @param children: ID's of children of this node
 */
export type TriggerNodeData = {
  label: string;
  droppable: boolean;
  triggerType: "keywords" | string;
  triggers: Keyword[] | never;
  hasReduce: boolean;
};


export type TriggerNode = Node<TriggerNodeData>


export function TriggerNodeCanConnect(connection: Connection | Edge): boolean {
  return (connection != undefined);
}

/**
 * Defines how a Trigger node should be rendered
 * @param props NodeProps, like id, label, children
 * @returns React.JSX.Element
 */
export default function TriggerNode(props: NodeProps<TriggerNode>) {
  const data = props.data;
  const {updateNodeData} = useFlowStore();

  const setKeywords = (keywords: Keyword[]) => {
    updateNodeData(props.id, {...data, triggers: keywords});
  }

  return <>
    <Toolbar nodeId={props.id} allowDelete={true}/>
    <div className={`${styles.defaultNode} ${styles.nodeTrigger} flex-col gap-sm`}>
      {data.triggerType === "emotion" && (
        <div className={"flex-row gap-md"}>Emotion?</div>
      )}
      {data.triggerType === "keywords" && (
        <Keywords
          keywords={data.triggers}
          setKeywords={setKeywords}
        />
      )}
      <Handle type="source" position={Position.Right} id="TriggerSource"/>
    </div>
  </>;
}

/**
 * Reduces each Trigger, including its children down into its relevant data.
 * @param node The Node Properties of this node.
 * @param nodes all the nodes in the graph.
 */
export function TriggerReduce(node: TriggerNode, nodes: Node[]) {
  // Replace this for nodes functionality
  if (nodes.length <= -1) { 
    console.warn("Impossible nodes length in TriggerReduce") 
  } 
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
 * This function is called whenever a connection is made with this node type (trigger)
 * @param thisNode the node of this node type which function is called
 * @param otherNode the other node which was part of the connection
 * @param isThisSource whether this instance of the node was the source in the connection, true = yes.
 */
export function TriggerConnects(thisNode: Node, otherNode: Node, isThisSource: boolean) {
  // Replace this for connection logic
  if (thisNode == undefined && otherNode == undefined && isThisSource == false) { 
    console.warn("Impossible node connection called in EndConnects")
  }
}

// Definitions for the possible triggers, being keywords and emotions
type Keyword = { id: string, keyword: string };

export type EmotionTriggerNodeProps = {
  type: "emotion";
  value: string;
}
export type KeywordTriggerNodeProps = {
  type: "keywords";
  value: Keyword[];
}

export type TriggerNodeProps = EmotionTriggerNodeProps | KeywordTriggerNodeProps;

/**
 * The JSX element that is responsible for updating the field and showing the text
 * @param param0 the function that updates the field
 * @returns React.JSX.Element that handles adding keywords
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