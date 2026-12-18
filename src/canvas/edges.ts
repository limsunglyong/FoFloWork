import type { Connection } from '@xyflow/react';
import { EDGE_STROKE_PX, type EdgeColorKey, type EdgePathType } from './blockCatalog';
import { edgeColor, edgeMarkerId } from './colors';
import type { FlowEdge, FlowEdgeData } from './types';

export const DEFAULT_EDGE_COLOR: EdgeColorKey = 'charcoal';
export const EDGE_STROKE_WIDTH = EDGE_STROKE_PX.normal;
/** 선택한 화살표는 이만큼 굵게 그린다 */
export const EDGE_SELECTED_EXTRA = 0.75;
export const EDGE_STROKE_WIDTH_SELECTED = EDGE_STROKE_WIDTH + EDGE_SELECTED_EXTRA;
export const EDGE_DASH = '5 4';

const DEFAULT_DATA: FlowEdgeData = { color: DEFAULT_EDGE_COLOR, dashed: false, path: 'smoothstep' };

/** 포트를 연결해 만든 새 화살표 */
export function createEdge(connection: Connection, path: EdgePathType): FlowEdge {
  const { source, target } = connection;
  return {
    id: `e-${source}-${connection.sourceHandle ?? 'b'}-${target}-${connection.targetHandle ?? 't'}`,
    source,
    target,
    sourceHandle: connection.sourceHandle,
    targetHandle: connection.targetHandle,
    type: 'flow',
    data: { ...DEFAULT_DATA, path },
  };
}

/** 같은 블록끼리(자기 자신) 잇는 연결은 막는다. 포트 방향(위·아래·왼쪽·오른쪽)은 자유 (R-010) */
export function isValidConnection(c: { source: string; target: string }): boolean {
  return c.source !== c.target;
}

export function edgeData(edge: Pick<FlowEdge, 'data'>): FlowEdgeData {
  return { ...DEFAULT_DATA, ...edge.data };
}

/**
 * 화살표 표시 스타일 — 색은 테마 변수로만 지정하므로 테마가 바뀌면 화살표 색도 바뀐다.
 * 선택된 화살표는 선을 굵게 그린다 (빛 번짐은 FlowEdgeView 가 그린다).
 */
export function edgeVisual(data: FlowEdgeData, selected: boolean) {
  const color = edgeColor(data.color);
  return {
    color,
    markerId: edgeMarkerId(data.color),
    style: {
      stroke: color,
      strokeWidth: EDGE_STROKE_PX[data.weight ?? 'normal'] + (selected ? EDGE_SELECTED_EXTRA : 0),
      strokeDasharray: data.dashed ? EDGE_DASH : undefined,
    },
  };
}

/** 화살표 하나의 데이터만 바꾸는 도우미 */
export function updateEdgeData(
  edges: readonly FlowEdge[],
  id: string,
  patch: Partial<FlowEdgeData>,
): FlowEdge[] {
  return edges.map((e) => (e.id === id ? { ...e, data: { ...edgeData(e), ...patch } } : e));
}
