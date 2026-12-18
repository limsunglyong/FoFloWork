import { EDGE_COLORS } from './blockCatalog';
import { edgeColor, edgeMarkerId } from './colors';

/**
 * 화살표 머리 모양 정의 — 색상마다 하나씩.
 * React Flow 의 기본 marker 는 색을 id 에 넣는 방식이라 CSS 변수를 쓸 수 없어,
 * 테마 변수로 칠한 marker 를 직접 정의하고 화살표가 id 로 참조한다 (edges.ts 의 decorateEdge).
 */
export function EdgeMarkers() {
  return (
    <svg className="absolute w-0 h-0" aria-hidden="true" focusable="false">
      <defs>
        {EDGE_COLORS.map(({ key }) => (
          <marker
            key={key}
            id={edgeMarkerId(key)}
            viewBox="-10 -10 20 20"
            markerWidth="12.5"
            markerHeight="12.5"
            markerUnits="strokeWidth"
            orient="auto-start-reverse"
            refX="0"
            refY="0"
          >
            <polyline
              points="-5,-4 0,0 -5,4 -5,-4"
              style={{
                stroke: edgeColor(key),
                fill: edgeColor(key),
                strokeWidth: 1,
                strokeLinecap: 'round',
                strokeLinejoin: 'round',
              }}
            />
          </marker>
        ))}
      </defs>
    </svg>
  );
}
