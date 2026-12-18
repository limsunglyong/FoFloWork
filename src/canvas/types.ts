import type { Edge, Node } from '@xyflow/react';
import type {
  BlockKind,
  EdgeColorKey,
  EdgePathType,
  StrokeWeight,
  SwatchKey,
} from './blockCatalog';

export type BlockData = {
  kind: BlockKind;
  label: string;
  subtitle?: string;
  badge?: string;
  color: SwatchKey;
  /** 테두리 두께 (없으면 보통) — 캔버스 도구 막대에서 바꾼다 */
  stroke?: StrokeWeight;
  /** 앱에서 이 블록이 하는 일·규칙·예외 등 자세한 설명. 청사진에 참고 내용으로 들어간다 (R-024) */
  description?: string;
  /** subflow·parentflow 가 가리키는 순서도 (Phase 3에서 사용) */
  targetFlowId?: string;
};

export type BlockNode = Node<BlockData, 'block'>;

export type FlowEdgeData = {
  color: EdgeColorKey;
  dashed: boolean;
  /** 경로 모양: 직교(smoothstep) / 직선(straight) / 곡선(default) */
  path: EdgePathType;
  /** 선 두께 (없으면 보통) */
  weight?: StrokeWeight;
  /** 이 연결의 의미·조건 설명. 청사진에 참고 내용으로 들어간다 (R-024) */
  description?: string;
};

/** 모든 화살표는 FlowEdgeView('flow') 하나로 그린다 — 경로 모양은 data.path */
export type FlowEdge = Edge<FlowEdgeData, 'flow'>;
