import { Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '../VisProgUI.css';

// Datatypes for NodeTypes

type defaultNodeData = {
    label: string;
};

type startNodeData = defaultNodeData;
type endNodeData = defaultNodeData;
type phaseNodeData = defaultNodeData & {
    number: number;
};

export type nodeData = defaultNodeData | startNodeData | phaseNodeData | endNodeData;

// Definitions of Nodes


export const StartNode= ({ data } : {data : startNodeData}) => {
    return (
        <>
            <div>
                <div className="default-node"> data test {data.label} </div>
                <Handle type="source" position={Position.Right} id="start" />
            </div>
        </>
    );
};


export const EndNode= ({ data } : {data : endNodeData}) => {
    return (
        <>
            <div>
                <div className="default-node"> {data.label} </div>
                <Handle type="target" position={Position.Left} id="end" />
            </div>
        </>
    );
};

export const PhaseNode= ({ data } : {data : phaseNodeData}) => {
    return (
        <>
            <div>
                <div className="default-node"> phase {data.number} {data.label} </div>
                <Handle type="target" position={Position.Left} id="target" />
                <Handle type="source" position={Position.Right} id="source" />
            </div>
        </>
    );
};
