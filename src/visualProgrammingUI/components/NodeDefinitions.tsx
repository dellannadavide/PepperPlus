import { Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import '../VisProgUI.css';

// Datatypes for NodeTypes

type startNodeData = { label: string; };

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
export default StartNode;