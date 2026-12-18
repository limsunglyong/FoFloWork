import type { XYPosition } from '@xyflow/react';
import { BLOCK_SPECS, type BlockKind } from './blockCatalog';
import type { BlockNode } from './types';

/** 기존 블록 id(n1, n2 …) 중 가장 큰 번호 + 1 로 새 id 를 만든다 */
export function nextBlockId(nodes: readonly { id: string }[]): string {
  const max = nodes.reduce((acc, n) => {
    const m = /^n(\d+)$/.exec(n.id);
    return m ? Math.max(acc, Number(m[1])) : acc;
  }, 0);
  return `n${max + 1}`;
}

/** 블록 기본 크기 (위치를 가운데 맞출 때 사용) */
export const BLOCK_WIDTH = 200;
export const BLOCK_HEIGHT = 70;

/**
 * 팔레트에서 고른 종류로 새 블록을 만든다. 새 블록은 선택된 상태로 만든다.
 * @param center 블록의 가운데가 올 캔버스 좌표
 */
export function createBlock(
  kind: BlockKind,
  existing: readonly { id: string }[],
  center: XYPosition,
): BlockNode {
  const spec = BLOCK_SPECS[kind];
  return {
    id: nextBlockId(existing),
    type: 'block',
    position: { x: center.x - BLOCK_WIDTH / 2, y: center.y - BLOCK_HEIGHT / 2 },
    selected: true,
    data: {
      kind,
      label: spec.defaultLabel,
      badge: spec.defaultBadge || undefined,
      color: spec.defaultColor,
    },
  };
}

/** 복제한 블록이 놓이는 거리 (격자 20px 의 배수라 스냅과 어긋나지 않는다) */
export const DUPLICATE_OFFSET = 40;

/**
 * 블록을 복제한다 — 내용(종류·이름·부제·배지·색·두께·설명)은 같고 새 id, 오른쪽 아래로 40px.
 * 새 블록이 선택된 상태가 된다 (R-023 캔버스 도구 막대 '복제').
 */
export function duplicateBlock(source: BlockNode, existing: readonly { id: string }[]): BlockNode {
  return {
    id: nextBlockId(existing),
    type: 'block',
    position: {
      x: source.position.x + DUPLICATE_OFFSET,
      y: source.position.y + DUPLICATE_OFFSET,
    },
    selected: true,
    data: { ...source.data },
  };
}
