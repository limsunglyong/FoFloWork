import type { CSSProperties, ReactNode } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AppIcon } from '../app/AppIcon';
import type { IconName } from '../app/icons';
import { BLOCK_STROKE_PX } from './blockCatalog';
import { blockFill, blockText, boxBorderStyle, swatchColor } from './colors';
import { BlockToolbar } from './StyleToolbar';
import type { BlockNode } from './types';

/**
 * 포트 4개 (위·아래·왼쪽·오른쪽). 모두 'source' 형식이고 캔버스는 ConnectionMode.Loose 라서
 * 어느 포트끼리도 이을 수 있다 (R-010 — 프로토타입은 위·왼쪽 = 들어오는 쪽, 아래·오른쪽 = 나가는 쪽 고정).
 * 화살표 방향은 끌기 시작한 포트 → 놓은 포트.
 * ('target' 형식 포트에서 시작한 화살표는 React Flow 가 그리지 못하므로(error 008) 모두 source 로 둔다)
 */
function Ports() {
  return (
    <>
      <Handle type="source" position={Position.Top} id="top" />
      <Handle type="source" position={Position.Bottom} id="bottom" />
      <Handle type="source" position={Position.Left} id="left" />
      <Handle type="source" position={Position.Right} id="right" />
    </>
  );
}

/** SVG 모양 블록의 선택 표시 — 점선 상자 (위쪽에는 도구 막대가 뜬다, R-023) */
function SelectionBox() {
  return (
    <div className="absolute -inset-1.5 border border-dashed border-primary pointer-events-none" />
  );
}

function Icon({ name, color }: { name: IconName; color: string }) {
  return <AppIcon name={name} size={15} style={{ color }} />;
}

type ShapeProps = {
  width: number;
  height: number;
  selected: boolean;
  shape: ReactNode;
  children: ReactNode;
  contentClass: string;
};

/** SVG 도형 + 그 위에 겹친 글자 영역 */
function ShapeBlock({ width, height, selected, shape, children, contentClass }: ShapeProps) {
  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      <Ports />
      {selected && <SelectionBox />}
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-full drop-shadow-sm"
      >
        {shape}
      </svg>
      <div className={`absolute inset-0 flex flex-col pointer-events-none ${contentClass}`}>
        {children}
      </div>
    </div>
  );
}

export function BlockNodeView({ id, data, selected }: NodeProps<BlockNode>) {
  const accent = swatchColor(data.color);
  const fill = blockFill(data.kind, data.color);
  const text = blockText(data.kind, data.color);
  const shapeStyle: CSSProperties = {
    fill,
    stroke: accent,
    strokeWidth: BLOCK_STROKE_PX[data.stroke ?? 'normal'],
  };
  const isSelected = !!selected;

  const title = (extra = '') => (
    <span className={`font-body text-title-md truncate ${extra}`} style={{ color: text }}>
      {data.label}
    </span>
  );
  const badge = (fallback: string) => (
    <span className="font-mono text-mono-xs shrink-0" style={{ color: accent }}>
      {data.badge || fallback}
    </span>
  );
  const subtitle = (extra = '') =>
    data.subtitle ? (
      <span className={`font-body text-body-sm text-on-surface-variant truncate ${extra}`}>
        {data.subtitle}
      </span>
    ) : null;

  return (
    <>
      <BlockToolbar id={id} data={data} />
      {renderShape()}
    </>
  );

  function renderShape() {
    switch (data.kind) {
      case 'decision':
        return (
          <ShapeBlock
            width={200}
            height={100}
            selected={isSelected}
            contentClass="items-center justify-center text-center px-6"
            shape={<polygon points="100,2 198,50 100,98 2,50" style={shapeStyle} />}
          >
            {title()}
            {data.subtitle && (
              <span className="font-mono text-mono-xs text-on-surface-variant truncate max-w-full">
                {data.subtitle}
              </span>
            )}
          </ShapeBlock>
        );

      case 'trigger':
        return (
          <ShapeBlock
            width={200}
            height={72}
            selected={isSelected}
            contentClass="justify-center pl-4 pr-6"
            shape={
              <path
                d="M 24,2 L 180,2 L 198,36 L 180,70 L 24,70 A 22,34 0 0,1 24,2 Z"
                style={{ ...shapeStyle, strokeLinejoin: 'round' }}
              />
            }
          >
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Icon name="bolt" color={accent} />
                {title()}
              </div>
              {badge('EVENT')}
            </div>
            {subtitle('pl-4')}
          </ShapeBlock>
        );

      case 'io':
        return (
          <ShapeBlock
            width={204}
            height={70}
            selected={isSelected}
            contentClass="justify-center px-7"
            shape={
              <polygon
                points="22,2 202,2 182,68 2,68"
                style={{ ...shapeStyle, strokeLinejoin: 'round' }}
              />
            }
          >
            <div className="flex items-center justify-between gap-1">
              {title()}
              {badge('I/O')}
            </div>
            {subtitle()}
          </ShapeBlock>
        );

      case 'database':
        return (
          <ShapeBlock
            width={200}
            height={78}
            selected={isSelected}
            contentClass="inset-x-0 top-[22px] bottom-2 justify-center px-3"
            shape={
              <>
                <path d="M 2,13 L 2,65 A 98,10 0 0,0 198,65 L 198,13 Z" style={shapeStyle} />
                <ellipse cx="100" cy="13" rx="98" ry="10" style={shapeStyle} />
              </>
            }
          >
            <div className="flex items-center justify-between gap-1">
              {title()}
              <span
                className="px-1 py-0.5 rounded-xs font-mono text-mono-xs shrink-0 border"
                style={{ color: accent, borderColor: accent }}
              >
                {data.badge || 'CLOUD'}
              </span>
            </div>
            {subtitle()}
          </ShapeBlock>
        );

      case 'wait':
        return (
          <ShapeBlock
            width={200}
            height={70}
            selected={isSelected}
            contentClass="justify-center pl-3 pr-7"
            shape={
              <path
                d="M 2,2 L 154,2 A 44,33 0 0,1 154,68 L 2,68 Z"
                style={{ ...shapeStyle, strokeLinejoin: 'round' }}
              />
            }
          >
            <div className="flex items-center justify-between gap-1">
              <div className="flex items-center gap-1 min-w-0">
                <Icon name="hourglass" color={accent} />
                {title()}
              </div>
              {badge('ASYNC')}
            </div>
            {subtitle('pl-4')}
          </ShapeBlock>
        );

      default:
        return <BoxBlock {...{ data, isSelected, accent, fill, text, title, badge, subtitle }} />;
    }
  }
}

type BoxBlockProps = {
  data: BlockNode['data'];
  isSelected: boolean;
  accent: string;
  fill: string;
  text: string;
  title: (extra?: string) => ReactNode;
  badge: (fallback: string) => ReactNode;
  subtitle: (extra?: string) => ReactNode;
};

/** 사각형 계열: terminal(알약형), process, api(점선), alert, subflow(이중 세로선), parentflow(상단 점선) */
function BoxBlock({ data, isSelected, accent, fill, text, title, badge, subtitle }: BoxBlockProps) {
  const { kind } = data;
  const isTerminal = kind === 'terminal';

  return (
    <div
      className={[
        'shadow-soft relative w-[200px] py-gutter-sm flex transition-shadow',
        isTerminal
          ? 'rounded-full h-[46px] justify-center items-center'
          : 'rounded min-h-[68px] flex-col',
        kind === 'subflow' ? 'px-5' : 'px-gutter-md',
        isSelected ? 'ring-2 ring-primary ring-offset-2' : '',
      ].join(' ')}
      style={{
        backgroundColor: fill,
        ...boxBorderStyle(kind, accent, data.stroke),
        color: text,
      }}
    >
      <Ports />
      {kind === 'subflow' && (
        <>
          <div
            className="absolute inset-y-0 left-2 w-0.5 pointer-events-none"
            style={{ backgroundColor: accent }}
          />
          <div
            className="absolute inset-y-0 right-2 w-0.5 pointer-events-none"
            style={{ backgroundColor: accent }}
          />
        </>
      )}
      {isTerminal ? (
        <div className="flex items-center gap-gutter-sm min-w-0">
          <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: accent }} />
          {title('whitespace-nowrap')}
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-1 min-w-0">
              {kind === 'parentflow' && <Icon name="upLeft" color={accent} />}
              {title()}
            </div>
            {data.badge ? badge('') : null}
          </div>
          {subtitle()}
        </>
      )}
    </div>
  );
}
