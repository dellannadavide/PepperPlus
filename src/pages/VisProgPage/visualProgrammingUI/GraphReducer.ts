import useFlowStore from './VisProgStores';
import { NodeReduces } from './NodeRegistry'

/**
 * Reduces a graph by reducing each of its phases down
 * @returns an array of the reduced data types.
 */
export function graphReducer() {
  const { nodes } = useFlowStore.getState();
  return nodes
    .filter((n) => n.type == 'phase')
    .map((n) => {
      const reducer = NodeReduces['phase'];
      return reducer(n, nodes)
    });
}