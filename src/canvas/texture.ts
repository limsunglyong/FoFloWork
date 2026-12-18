import type { Viewport } from '@xyflow/react';

/** 질감 타일 1px 을 캔버스 몇 px 로 그릴지 — 0.5 면 고해상도 화면에서도 선명하다 */
export const TEXTURE_SCALE = 0.5;

/** 불투명도 기본값과 범위 (0~1) */
export const DEFAULT_TEXTURE_OPACITY = 0.6;
export const MIN_TEXTURE_OPACITY = 0.05;

const px = (n: number) => `${n.toFixed(2)}px`;

/**
 * 확대·이동에 맞춰 질감 타일 크기와 위치를 계산한다.
 * 질감이 블록과 함께 움직이도록 background-size / background-position 만 바꾼다.
 */
export function textureLayerStyle(
  tile: { width: number; height: number },
  { x, y, zoom }: Viewport,
): { backgroundSize: string; backgroundPosition: string } {
  const z = zoom || 1;
  return {
    backgroundSize: `${px(tile.width * TEXTURE_SCALE * z)} ${px(tile.height * TEXTURE_SCALE * z)}`,
    backgroundPosition: `${px(x)} ${px(y)}`,
  };
}

/** 불투명도를 허용 범위로 맞춘다 */
export function clampOpacity(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_TEXTURE_OPACITY;
  return Math.min(1, Math.max(MIN_TEXTURE_OPACITY, value));
}
