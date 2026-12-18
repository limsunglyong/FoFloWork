import type { CSSProperties } from 'react';
import type { BlockKind, SwatchKey } from './blockCatalog';
import { blockFill, swatchColor } from './colors';

/** 팔레트 버튼 안의 작은 블록 그림 (44×22, 프로토타입과 같은 도형) */
export function BlockPreview({ kind, color }: { kind: BlockKind; color: SwatchKey }) {
  const c = swatchColor(color);
  const body: CSSProperties = {
    fill: blockFill(kind, color),
    stroke: c,
    strokeWidth: 1.75,
    strokeLinejoin: 'round',
  };
  const line = (opacity: number): CSSProperties => ({
    stroke: c,
    strokeOpacity: opacity,
    strokeWidth: 1.5,
    strokeLinecap: 'round',
  });
  const thin: CSSProperties = {
    fill: 'none',
    stroke: c,
    strokeWidth: 1.4,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  };

  let content;
  switch (kind) {
    case 'terminal':
      content = (
        <>
          <rect x={2} y={3} width={40} height={16} rx={8} style={body} />
          <circle cx={11} cy={11} r={2.1} style={{ fill: c }} />
          <line x1={16} y1={11} x2={34} y2={11} style={line(0.45)} />
        </>
      );
      break;
    case 'trigger':
      content = (
        <>
          <path d="M 9,3 L 36,3 L 42,11 L 36,19 L 9,19 A 7,8 0 0,1 9,3 Z" style={body} />
          <path
            d="M14,6.5 L11.5,11.5 L14.5,11.5 L12.5,16 L17.5,10 L14.5,10 Z"
            style={{ fill: c }}
          />
          <line x1={20} y1={11} x2={33} y2={11} style={line(0.45)} />
        </>
      );
      break;
    case 'decision':
      content = (
        <>
          <polygon points="22,1.5 42,11 22,20.5 2,11" style={body} />
          <line x1={15} y1={11} x2={29} y2={11} style={line(0.5)} />
        </>
      );
      break;
    case 'io':
      content = (
        <>
          <polygon points="8,3 42,3 36,19 2,19" style={body} />
          <line x1={12} y1={11} x2={31} y2={11} style={line(0.5)} />
        </>
      );
      break;
    case 'database':
      content = (
        <>
          <path
            d="M 4,6 L 4,17 A 18,3 0 0,0 40,17 L 40,6 Z"
            style={{ ...body, strokeWidth: 1.65 }}
          />
          <ellipse cx={22} cy={6} rx={18} ry={3} style={{ ...body, strokeWidth: 1.65 }} />
          <line x1={11} y1={13} x2={33} y2={13} style={line(0.45)} />
        </>
      );
      break;
    case 'api':
      content = (
        <>
          <rect
            x={2}
            y={2.5}
            width={40}
            height={17}
            rx={3.5}
            style={{ ...body, strokeWidth: 1.65, strokeDasharray: '3.5 2' }}
          />
          <line x1={7} y1={11} x2={26} y2={11} style={line(0.5)} />
          <path d="M32,13 L36.5,8.5 M33,8.5 L36.5,8.5 L36.5,12" style={thin} />
        </>
      );
      break;
    case 'wait':
      content = (
        <>
          <path d="M 3,2.5 L 32,2.5 A 9,8.5 0 0,1 32,19.5 L 3,19.5 Z" style={body} />
          <circle cx={12} cy={11} r={3.5} style={{ ...thin, strokeWidth: 1.3 }} />
          <path d="M12,9 L12,11 L13.5,12" style={{ ...thin, strokeWidth: 1.2 }} />
          <line x1={19} y1={11} x2={32} y2={11} style={line(0.45)} />
        </>
      );
      break;
    case 'subflow':
      content = (
        <>
          <rect x={2} y={2.5} width={40} height={17} rx={3.5} style={body} />
          <line x1={7} y1={2.5} x2={7} y2={19.5} style={{ stroke: c, strokeWidth: 1.4 }} />
          <line x1={37} y1={2.5} x2={37} y2={19.5} style={{ stroke: c, strokeWidth: 1.4 }} />
          <line x1={12} y1={11} x2={32} y2={11} style={line(0.5)} />
        </>
      );
      break;
    case 'parentflow':
      content = (
        <>
          <rect x={2} y={2.5} width={40} height={17} rx={3.5} style={body} />
          <line
            x1={4}
            y1={2.5}
            x2={40}
            y2={2.5}
            style={{ stroke: c, strokeWidth: 2.5, strokeDasharray: '4 2' }}
          />
          <path d="M13,14 L9,10 M9,13.5 L9,10 L12.5,10" style={thin} />
          <line x1={17} y1={11.5} x2={35} y2={11.5} style={line(0.5)} />
        </>
      );
      break;
    case 'alert':
      content = (
        <>
          <rect x={2} y={2.5} width={40} height={17} rx={3.5} style={body} />
          <line x1={7} y1={9} x2={26} y2={9} style={line(0.7)} />
          <line x1={7} y1={14} x2={21} y2={14} style={line(0.35)} />
          <text
            x={37}
            y={11}
            textAnchor="end"
            className="font-mono"
            style={{ fill: c, fontSize: 7, fontWeight: 700 }}
          >
            !
          </text>
        </>
      );
      break;
    default:
      content = (
        <>
          <rect x={2} y={2.5} width={40} height={17} rx={3.5} style={body} />
          <line x1={7} y1={9} x2={25} y2={9} style={line(0.55)} />
          <line x1={7} y1={14} x2={19} y2={14} style={line(0.3)} />
          <circle cx={35} cy={9} r={1.6} style={{ fill: c }} />
        </>
      );
  }

  return (
    <svg width={44} height={22} viewBox="0 0 44 22" className="shrink-0" aria-hidden="true">
      {content}
    </svg>
  );
}
