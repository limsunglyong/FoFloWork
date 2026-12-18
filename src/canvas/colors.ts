/**
 * 블록·화살표 색상 키 → CSS 값 변환.
 * 결과는 모두 테마 변수(var(--fo-*))와 color-mix() 로만 만든다. 색상 값을 직접 쓰지 않는다.
 */
import type { CSSProperties } from 'react';
import {
  BLOCK_STROKE_PX,
  type BlockKind,
  type EdgeColorKey,
  type StrokeWeight,
  type SwatchKey,
} from './blockCatalog';

/** 블록 테두리·배지·아이콘 색 */
export function swatchColor(key: SwatchKey): string {
  return `var(--fo-swatch-${key})`;
}

/**
 * 블록 바탕색 — 예외·오류 블록은 블록 색을 바탕에 살짝 섞는다 (프로토타입의 붉은 바탕).
 * 모양은 블록 종류(kind)가 정하고, 색상은 색조만 바꾼다 (R-008).
 */
export function blockFill(kind: BlockKind, key: SwatchKey): string {
  return kind === 'alert'
    ? `color-mix(in srgb, var(--fo-swatch-${key}) 6%, var(--fo-surface-container-lowest))`
    : 'var(--fo-surface-container-lowest)';
}

/** 블록 이름 글자색 — 예외·오류 블록은 블록 색을 섞는다 */
export function blockText(kind: BlockKind, key: SwatchKey): string {
  return kind === 'alert'
    ? `color-mix(in srgb, var(--fo-swatch-${key}) 65%, var(--fo-on-surface))`
    : 'var(--fo-on-surface)';
}

/** 화살표 선·머리·라벨 색 */
export function edgeColor(key: EdgeColorKey): string {
  return key === 'charcoal' ? 'var(--fo-on-surface)' : `var(--fo-swatch-${key})`;
}

/** 화살표 머리(marker) 요소 id — EdgeMarkers 컴포넌트가 색상별로 하나씩 정의한다 */
export function edgeMarkerId(key: EdgeColorKey): string {
  return `fo-arrow-${key}`;
}

const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;

/**
 * 사각형 계열 블록의 테두리 (R-016).
 * React 에서 'border' 같은 줄임 속성과 'borderTop' 을 섞으면 처음 그릴 때와 다시 그릴 때 결과가 달라진다
 * (처음에는 위 테두리가 빠졌다가 색을 바꾸면 생김). 그래서 네 변을 각각 지정하는 속성만 쓴다.
 * - api: 점선, parentflow: 위쪽만 1px 더 굵은 점선, 그 외: 실선
 * - 굵기는 선 두께 설정(얇게 1px · 보통 2px · 굵게 3px, R-023)
 */
export function boxBorderStyle(
  kind: BlockKind,
  accent: string,
  weight: StrokeWeight = 'normal',
): CSSProperties {
  const width = BLOCK_STROKE_PX[weight];
  const style: Record<string, string | number> = {};
  for (const side of SIDES) {
    const parentTop = kind === 'parentflow' && side === 'Top';
    style[`border${side}Width`] = parentTop ? width + 1 : width;
    style[`border${side}Style`] = parentTop || kind === 'api' ? 'dashed' : 'solid';
    style[`border${side}Color`] = accent;
  }
  return style as CSSProperties;
}
