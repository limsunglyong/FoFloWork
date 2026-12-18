import { useEffect, useRef, useState, type ReactNode } from 'react';
import { EdgeToolbar, NodeToolbar, Position } from '@xyflow/react';
import { AppIcon } from '../app/AppIcon';
import type { IconName } from '../app/icons';
import {
  BLOCK_STROKE_PX,
  EDGE_COLORS,
  EDGE_PATH_TYPES,
  STROKE_WEIGHTS,
  SWATCHES,
  type EdgePathType,
  type StrokeWeight,
} from './blockCatalog';
import { useCanvasActions } from './canvasActions';
import { edgeColor, swatchColor } from './colors';
import { edgeData } from './edges';
import type { BlockData, FlowEdge } from './types';

/**
 * 캔버스 도구 막대 (R-023) — 선택한 블록·화살표 바로 위에 떠서 색·선 두께·모양을 그 자리에서 바꾼다.
 * 속성 패널은 앱에서의 기능·설명만 다룬다 (R-024).
 * NodeToolbar·EdgeToolbar 는 확대·축소와 상관없이 같은 크기로 보인다.
 */

type Popup = 'color' | 'weight' | 'path' | null;

/** 펼친 선택 목록 하나만 열고, 바깥을 누르거나 Esc 를 누르면 닫는다 */
function usePopup() {
  const [open, setOpen] = useState<Popup>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(null);
    };
    // Esc 는 목록만 닫는다 — React Flow 가 Esc 로 선택을 풀어 도구 막대까지 사라지지 않도록
    // 가장 먼저(window 캡처 단계) 받아 전파를 멈춘다
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setOpen(null);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  return {
    open,
    rootRef,
    toggle: (p: Exclude<Popup, null>) => setOpen((cur) => (cur === p ? null : p)),
    close: () => setOpen(null),
  };
}

/** 속성 패널의 설명 칸으로 이동 */
function focusDescription() {
  requestAnimationFrame(() => document.getElementById('inspector-description')?.focus());
}

function Shell({
  label,
  rootRef,
  children,
}: {
  label: string;
  rootRef: React.RefObject<HTMLDivElement | null>;
  children: ReactNode;
}) {
  return (
    <div
      ref={rootRef}
      role="toolbar"
      aria-label={label}
      onPointerDown={(e) => e.stopPropagation()}
      onDoubleClick={(e) => e.stopPropagation()}
      className="nodrag nopan nowheel relative flex items-center gap-0.5 p-1 rounded-md bg-surface-container-lowest border border-border-subtle shadow-menu"
    >
      {children}
    </div>
  );
}

function ToolButton({
  label,
  onClick,
  pressed,
  expanded,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  expanded?: boolean;
  danger?: boolean;
  children: ReactNode;
}) {
  const tone = danger
    ? 'text-error hover:bg-error/10'
    : pressed || expanded
      ? 'bg-accent/12 text-accent'
      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      aria-haspopup={expanded === undefined ? undefined : 'menu'}
      aria-expanded={expanded}
      onClick={onClick}
      className={`h-8 min-w-8 px-1.5 rounded-sm flex items-center justify-center gap-0.5 transition-colors ${tone}`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden className="w-px h-5 mx-1 bg-border-subtle" />;
}

function Icon({ name }: { name: IconName }) {
  return <AppIcon name={name} size={18} className="block shrink-0" />;
}

/** 선 두께 견본 (아이콘이 아니라 실제 굵기를 보여 주는 선) */
function WeightSample({ weight, width = 18 }: { weight: StrokeWeight; width?: number }) {
  return (
    <span
      aria-hidden
      className="block rounded-full bg-current"
      style={{ width, height: BLOCK_STROKE_PX[weight] }}
    />
  );
}

function Popover({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="menu"
      aria-label={label}
      className="absolute top-full left-0 mt-1.5 z-10 p-1.5 rounded-md bg-surface-container-lowest border border-border-subtle shadow-menu"
    >
      {children}
    </div>
  );
}

/** 단추 + 그 아래 펼치는 목록 */
function Dropdown({
  label,
  open,
  onToggle,
  button,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  button: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative">
      <ToolButton label={label} expanded={open} onClick={onToggle}>
        {button}
        <AppIcon name="chevronDown" size={12} className="block shrink-0 opacity-70" />
      </ToolButton>
      {open && <Popover label={label}>{children}</Popover>}
    </div>
  );
}

function ColorMenu<K extends string>({
  options,
  value,
  colorOf,
  onPick,
}: {
  options: readonly { key: K; name: string }[];
  value: K;
  colorOf: (key: K) => string;
  onPick: (key: K) => void;
}) {
  return (
    <div className="grid grid-cols-4 gap-1 w-max">
      {options.map((o) => {
        const active = o.key === value;
        return (
          <button
            key={o.key}
            type="button"
            role="menuitemradio"
            aria-checked={active}
            aria-label={o.name}
            title={o.name}
            onClick={() => onPick(o.key)}
            className={`w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container-low ${
              active ? 'ring-2 ring-accent' : ''
            }`}
          >
            <span
              className="block w-5 h-5 rounded-full"
              style={{ backgroundColor: colorOf(o.key) }}
            />
          </button>
        );
      })}
    </div>
  );
}

function OptionRow({
  label,
  checked,
  onClick,
  children,
}: {
  label: string;
  checked: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
      className={`w-full h-8 px-2 rounded-sm flex items-center gap-2 font-body text-label-sm whitespace-nowrap ${
        checked ? 'bg-accent/12 text-accent' : 'text-on-surface hover:bg-surface-container-low'
      }`}
    >
      <span className="w-6 flex items-center justify-center">{children}</span>
      <span className="flex-1 text-left">{label}</span>
      <span className="w-4">{checked && <AppIcon name="check" size={14} className="block" />}</span>
    </button>
  );
}

function WeightMenu({ value, onPick }: { value: StrokeWeight; onPick: (w: StrokeWeight) => void }) {
  return (
    <div className="flex flex-col w-32">
      {STROKE_WEIGHTS.map((w) => (
        <OptionRow key={w.id} label={w.label} checked={w.id === value} onClick={() => onPick(w.id)}>
          <WeightSample weight={w.id} width={22} />
        </OptionRow>
      ))}
    </div>
  );
}

const PATH_ICON: Record<EdgePathType, IconName> = {
  smoothstep: 'pathOrtho',
  straight: 'pathStraight',
  default: 'pathCurve',
};

/** 선택한 블록 위의 도구 막대 — 색상 · 테두리 두께 | 복제 · 설명 편집 | 삭제 */
export function BlockToolbar({ id, data }: { id: string; data: BlockData }) {
  const actions = useCanvasActions();
  const popup = usePopup();
  const weight = data.stroke ?? 'normal';
  const colorName = SWATCHES.find((s) => s.key === data.color)?.name ?? '';

  return (
    <NodeToolbar position={Position.Top} align="end" offset={14}>
      <Shell label="블록 도구" rootRef={popup.rootRef}>
        <Dropdown
          label={`블록 색상: ${colorName}`}
          open={popup.open === 'color'}
          onToggle={() => popup.toggle('color')}
          button={
            <span
              className="block w-[18px] h-[18px] rounded-full border border-border-strong"
              style={{ backgroundColor: swatchColor(data.color) }}
            />
          }
        >
          <ColorMenu
            options={SWATCHES}
            value={data.color}
            colorOf={swatchColor}
            onPick={(color) => {
              actions.updateNodeData(id, { color });
              popup.close();
            }}
          />
        </Dropdown>
        <Dropdown
          label="테두리 두께"
          open={popup.open === 'weight'}
          onToggle={() => popup.toggle('weight')}
          button={<WeightSample weight={weight} />}
        >
          <WeightMenu
            value={weight}
            onPick={(stroke) => {
              actions.updateNodeData(id, { stroke });
              popup.close();
            }}
          />
        </Dropdown>
        <Divider />
        <ToolButton label="블록 복제" onClick={() => actions.duplicateNode(id)}>
          <Icon name="copy" />
        </ToolButton>
        <ToolButton label="설명 편집 (속성 패널)" onClick={focusDescription}>
          <Icon name="edit" />
        </ToolButton>
        <Divider />
        <ToolButton label="블록 삭제" danger onClick={() => actions.deleteNode(id)}>
          <Icon name="delete" />
        </ToolButton>
      </Shell>
    </NodeToolbar>
  );
}

/** 선택한 화살표 위의 도구 막대 — 색상 · 두께 · 경로 · 점선 · 애니메이션 | 설명 편집 | 삭제 */
export function EdgeStyleToolbar({
  edge,
  x,
  y,
}: {
  edge: Pick<FlowEdge, 'id' | 'data' | 'animated'>;
  x: number;
  y: number;
}) {
  const actions = useCanvasActions();
  const popup = usePopup();
  const data = edgeData(edge);
  const weight = data.weight ?? 'normal';
  const colorName = EDGE_COLORS.find((c) => c.key === data.color)?.name ?? '';
  const pathName = EDGE_PATH_TYPES.find((p) => p.id === data.path)?.label ?? '';

  return (
    <EdgeToolbar edgeId={edge.id} x={x} y={y} alignX="center" alignY="bottom">
      <Shell label="화살표 도구" rootRef={popup.rootRef}>
        <Dropdown
          label={`화살표 색상: ${colorName}`}
          open={popup.open === 'color'}
          onToggle={() => popup.toggle('color')}
          button={
            <span
              className="block w-[18px] h-[18px] rounded-full border border-border-strong"
              style={{ backgroundColor: edgeColor(data.color) }}
            />
          }
        >
          <ColorMenu
            options={EDGE_COLORS}
            value={data.color}
            colorOf={edgeColor}
            onPick={(color) => {
              actions.updateEdgeStyle(edge.id, { color });
              popup.close();
            }}
          />
        </Dropdown>
        <Dropdown
          label="화살표 두께"
          open={popup.open === 'weight'}
          onToggle={() => popup.toggle('weight')}
          button={<WeightSample weight={weight} />}
        >
          <WeightMenu
            value={weight}
            onPick={(w) => {
              actions.updateEdgeStyle(edge.id, { weight: w });
              popup.close();
            }}
          />
        </Dropdown>
        <Dropdown
          label={`화살표 경로: ${pathName}`}
          open={popup.open === 'path'}
          onToggle={() => popup.toggle('path')}
          button={<Icon name={PATH_ICON[data.path]} />}
        >
          <div className="flex flex-col w-44">
            {EDGE_PATH_TYPES.map((p) => (
              <OptionRow
                key={p.id}
                label={p.label}
                checked={p.id === data.path}
                onClick={() => {
                  actions.updateEdgeStyle(edge.id, { path: p.id });
                  popup.close();
                }}
              >
                <AppIcon name={PATH_ICON[p.id]} size={16} className="block" />
              </OptionRow>
            ))}
            <span aria-hidden className="my-1 h-px bg-border-subtle" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                actions.applyPathTypeToAll(data.path);
                popup.close();
              }}
              className="w-full h-8 px-2 rounded-sm flex items-center gap-2 font-body text-label-sm text-on-surface hover:bg-surface-container-low whitespace-nowrap"
            >
              <span className="w-6 flex items-center justify-center">
                <AppIcon name="route" size={16} className="block" />
              </span>
              모든 화살표에 적용
            </button>
          </div>
        </Dropdown>
        <ToolButton
          label="점선"
          pressed={data.dashed}
          onClick={() => actions.updateEdgeStyle(edge.id, { dashed: !data.dashed })}
        >
          <Icon name="dashed" />
        </ToolButton>
        <ToolButton
          label="흐름 애니메이션"
          pressed={!!edge.animated}
          onClick={() => actions.updateEdge(edge.id, { animated: !edge.animated })}
        >
          <Icon name="bolt" />
        </ToolButton>
        <Divider />
        <ToolButton label="설명 편집 (속성 패널)" onClick={focusDescription}>
          <Icon name="edit" />
        </ToolButton>
        <Divider />
        <ToolButton label="화살표 삭제" danger onClick={() => actions.deleteEdge(edge.id)}>
          <Icon name="delete" />
        </ToolButton>
      </Shell>
    </EdgeToolbar>
  );
}
