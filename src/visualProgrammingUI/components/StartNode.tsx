import { Handle, Position } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// @ts-ignore
export const StartNode = ({ data }) => {
    return (
        <>
            <div>
                <div style={{ padding: '10px 20px', backgroundColor: 'white', outlineStyle: 'solid', borderRadius: '5pt', outlineWidth: '1pt'}}> data test {data.label} </div>
                <Handle type="source" position={Position.Right} id="start" />
            </div>
        </>
    );
};
export default StartNode;