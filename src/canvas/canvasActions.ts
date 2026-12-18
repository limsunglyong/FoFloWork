import { createContext, useContext } from 'react';
import type { EdgePathType } from './blockCatalog';
import type { BlockData, FlowEdgeData } from './types';

/** 캔버스 안의 블록·화살표 도구 막대(R-023)가 쓰는 편집 동작 */
export type CanvasActions = {
  deleteNode: (id: string) => void;
  deleteEdge: (id: string) => void;
  duplicateNode: (id: string) => void;
  updateNodeData: (id: string, patch: Partial<BlockData>) => void;
  updateEdge: (id: string, patch: { label?: string; animated?: boolean }) => void;
  updateEdgeStyle: (id: string, patch: Partial<FlowEdgeData>) => void;
  applyPathTypeToAll: (path: EdgePathType) => void;
};

const noop = () => {};

export const CanvasActionsContext = createContext<CanvasActions>({
  deleteNode: noop,
  deleteEdge: noop,
  duplicateNode: noop,
  updateNodeData: noop,
  updateEdge: noop,
  updateEdgeStyle: noop,
  applyPathTypeToAll: noop,
});

export function useCanvasActions(): CanvasActions {
  return useContext(CanvasActionsContext);
}
