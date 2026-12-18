import {
  BaseEdge,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from '@xyflow/react';
import type { EdgePathType } from './blockCatalog';
import { EdgeStyleToolbar } from './StyleToolbar';
import { edgeData, edgeVisual } from './edges';
import type { FlowEdge } from './types';

type PathInput = Pick<
  EdgeProps,
  'sourceX' | 'sourceY' | 'targetX' | 'targetY' | 'sourcePosition' | 'targetPosition'
>;

function buildPath(type: EdgePathType, p: PathInput): [string, number, number] {
  switch (type) {
    case 'straight': {
      const [path, x, y] = getStraightPath(p);
      return [path, x, y];
    }
    case 'default': {
      const [path, x, y] = getBezierPath(p);
      return [path, x, y];
    }
    case 'smoothstep': {
      const [path, x, y] = getSmoothStepPath({ ...p, borderRadius: 6 });
      return [path, x, y];
    }
  }
}

/**
 * 화살표 — 경로 모양(data.path)·색·점선을 그리고, 선택되면
 * 빛 번짐 + 굵은 선 + 라벨 테두리 + [X] 삭제 버튼을 보여 준다 (R-009, R-011).
 */
export function FlowEdgeView(props: EdgeProps<FlowEdge>) {
  const { id, label, selected } = props;
  const data = edgeData(props);
  const isSelected = !!selected;
  const visual = edgeVisual(data, isSelected);
  const [path, labelX, labelY] = buildPath(data.path, props);

  const labelText = typeof label === 'string' ? label : '';

  return (
    <>
      {isSelected && <path d={path} className="fo-edge-halo" fill="none" />}
      <BaseEdge
        id={id}
        path={path}
        markerEnd={`url(#${visual.markerId})`}
        style={visual.style}
        label={labelText || undefined}
        labelX={labelX}
        labelY={labelY}
        labelStyle={{ fill: visual.color, fontWeight: 600, fontSize: 11 }}
        labelShowBg
        labelBgStyle={{
          fill: 'var(--fo-surface-container-lowest)',
          stroke: isSelected ? 'var(--fo-accent)' : 'none',
          strokeWidth: 1,
        }}
        labelBgPadding={[4, 2]}
        labelBgBorderRadius={3}
        interactionWidth={20}
      />
      {/* 도구 막대는 라벨(없으면 화살표 가운데) 바로 위 (R-023) */}
      {isSelected && (
        <EdgeStyleToolbar
          edge={{ id, data: props.data, animated: props.animated }}
          x={labelX}
          y={labelY - (labelText ? 20 : 12)}
        />
      )}
    </>
  );
}
