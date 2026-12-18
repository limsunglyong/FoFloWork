/**
 * FOCUSTONE 로고 — 원본: Logos/focustone_logo.svg
 *
 * 상단 바(높이 48px)에서는 원 안의 "FOCUSTONE" 글자가 3px 정도로 작아져 읽을 수 없으므로,
 * 원형 엠블럼에 마크만 가운데 둔다. 글자는 표시하지 않는다 (v0.0.4, A4 R-005).
 * 이름은 aria-label·title("FOCUSTONE")로만 제공한다.
 * 색상은 테마 변수(--fo-logo-*)를 따른다 — 원본의 하드코딩 색상·필터·외부 글꼴은 쓰지 않는다.
 */

/** 원본 마크의 사각형들 (viewBox 0 0 512 512, 원본 y 이동 49.5 반영) */
const MARK_RECTS = [
  { x: 156, y: 121.5, width: 200, height: 40 },
  { x: 236, y: 160.5, width: 40, height: 60 },
  { x: 156, y: 180.5, width: 40, height: 176 },
  { x: 195.383, y: 239.5, width: 118, height: 40 },
  { x: 236, y: 296.5, width: 40, height: 60 },
] as const;

/** 마크의 세로 범위(121.5~356.5) 중심 239 → 원 중심 256 으로 맞추는 이동량 */
const MARK_CENTER_OFFSET_Y = 17;

type FocustoneEmblemProps = {
  size?: number;
};

export function FocustoneEmblem({ size = 32 }: FocustoneEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      aria-hidden="true"
      focusable="false"
      className="shrink-0"
    >
      <circle
        cx="256"
        cy="256"
        r="240"
        className="fill-logo-bg stroke-logo-ring"
        strokeWidth="20"
      />
      <g transform={`translate(0 ${MARK_CENTER_OFFSET_Y})`} className="fill-logo-mark">
        {MARK_RECTS.map((r) => (
          <rect key={`${r.x}-${r.y}`} x={r.x} y={r.y} width={r.width} height={r.height} />
        ))}
      </g>
    </svg>
  );
}

export function FocustoneLogo() {
  return (
    <div className="flex items-center" role="img" aria-label="FOCUSTONE" title="FOCUSTONE">
      <FocustoneEmblem size={32} />
    </div>
  );
}
