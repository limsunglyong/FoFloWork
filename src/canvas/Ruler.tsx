import { getRulerTicks } from './rulerTicks';

type RulerProps = {
  orientation: 'horizontal' | 'vertical';
  /** 뷰포트 이동량(px) */
  offset: number;
  zoom: number;
  /** 눈금자 길이(px) */
  length: number;
};

const THICKNESS = 24;

/** 캔버스 위·왼쪽 눈금자. 확대·이동에 맞춰 숫자가 함께 움직인다. */
export function Ruler({ orientation, offset, zoom, length }: RulerProps) {
  const { majors, minors } = getRulerTicks(offset, zoom, length);
  const horizontal = orientation === 'horizontal';

  return (
    <svg
      width={horizontal ? '100%' : THICKNESS}
      height={horizontal ? THICKNESS : '100%'}
      className="block select-none"
      data-testid={`ruler-${orientation}`}
      aria-hidden="true"
    >
      {minors.map((t) =>
        horizontal ? (
          <line
            key={`m${t.world}`}
            x1={t.pos}
            y1={16}
            x2={t.pos}
            y2={24}
            className="stroke-ruler-ink/25"
          />
        ) : (
          <line
            key={`m${t.world}`}
            x1={16}
            y1={t.pos}
            x2={24}
            y2={t.pos}
            className="stroke-ruler-ink/25"
          />
        ),
      )}
      {majors.map((t) => (
        <g key={`M${t.world}`}>
          {horizontal ? (
            <line x1={t.pos} y1={0} x2={t.pos} y2={24} className="stroke-ruler-ink/45" />
          ) : (
            <line x1={0} y1={t.pos} x2={24} y2={t.pos} className="stroke-ruler-ink/45" />
          )}
          <text
            x={horizontal ? t.pos + 4 : 3}
            y={horizontal ? 11 : t.pos + 10}
            className="fill-ruler-ink font-mono"
            style={{ fontSize: 9 }}
          >
            {t.world}
          </text>
        </g>
      ))}
    </svg>
  );
}
