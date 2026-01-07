import {
  Handle,
  type HandleProps,
  type Connection,
  useNodeId, useNodeConnections
} from '@xyflow/react';
import {useState} from 'react';
import { type HandleRule, useHandleRules} from "../HandleRuleLogic.ts";
import "./RuleBasedHandle.module.css";



export function MultiConnectionHandle({
  id,
  type,
  rules = [],
  ...otherProps
} : HandleProps & { rules?: HandleRule[]}) {
  let nodeId = useNodeId();
  // this check is used to make sure that the handle code doesn't break when used inside a test,
  // since useNodeId would be undefined if the handle is not used inside a node
  nodeId = nodeId ? nodeId : "mockId";
  const validate = useHandleRules(nodeId, id!, type!, rules);


  const connections = useNodeConnections({
    id: nodeId,
    handleType: type,
    handleId: id!
  })

  // initialise the handles state with { isValid: true } to show that connections are possible
  const [handleState, setHandleState] = useState<{ isSatisfied: boolean, message?: string }>({ isSatisfied: true });

  return (
    <Handle
      {...otherProps}
      id={id}
      type={type}
      className={"multiConnectionHandle" + (connections.length === 0 ? " unconnected" : " connected")}
      isValidConnection={(connection) => {
        const result = validate(connection as Connection);
        setHandleState(result);
        return result.isSatisfied;
      }}
      title={handleState.message}
    />
  );
}

export function SingleConnectionHandle({
  id,
  type,
  rules = [],
  ...otherProps
} : HandleProps & { rules?: HandleRule[]}) {
  let nodeId = useNodeId();
  // this check is used to make sure that the handle code doesn't break when used inside a test,
  // since useNodeId would be undefined if the handle is not used inside a node
  nodeId = nodeId ? nodeId : "mockId";
  const validate = useHandleRules(nodeId, id!, type!, rules);

  const connections = useNodeConnections({
    id: nodeId,
    handleType: type,
    handleId: id!
  })

  // initialise the handles state with { isValid: true } to show that connections are possible
  const [handleState, setHandleState] = useState<{ isSatisfied: boolean, message?: string }>({ isSatisfied: true });

  return (
    <Handle
      {...otherProps}
      id={id}
      type={type}
      className={"singleConnectionHandle" + (connections.length === 0 ? " unconnected" : " connected")}
      isConnectable={connections.length === 0}
      isValidConnection={(connection) => {
        const result = validate(connection as Connection);
        setHandleState(result);
        return result.isSatisfied;
      }}
      title={handleState.message}
    />
  );
}

