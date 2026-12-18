import { useEffect, useRef } from 'react';
import type { EditorHistory } from '../app/useEditor';
import { AppIcon } from '../app/AppIcon';
import type { IconName } from '../app/icons';
import { formatHistoryTime } from '../store/history';

type HistoryPanelProps = {
  history: EditorHistory;
  onCollapse: () => void;
  onClose: () => void;
};

/**
 * 히스토리 창 (R-007) — 속성 패널 왼쪽에 열린다.
 * 기록을 누르거나 위쪽 시간 막대를 움직이면 그 시점으로 돌아간다 (타임머신).
 * 현재 시점 뒤의 기록은 흐리게 보이고, 새 작업을 하면 사라진다.
 */
export function HistoryPanel({ history, onCollapse, onClose }: HistoryPanelProps) {
  const { entries, index } = history;
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView({ block: 'nearest' });
  }, [index, entries.length]);

  return (
    <aside
      aria-label="히스토리"
      className="w-[240px] bg-surface-container-lowest border-l border-border-subtle flex flex-col shrink-0"
    >
      <div className="px-panel-pad h-11 border-b border-border-subtle flex items-center gap-gutter-sm bg-surface-container-low">
        <AppIcon name="history" size={17} className="text-accent" />
        <h2 className="font-body text-title-md text-on-surface flex-1">히스토리</h2>
        <span
          className="font-mono text-mono-xs text-on-surface-variant"
          data-testid="history-count"
        >
          {index + 1} / {entries.length}
        </span>
        <IconButton icon="chevronRight" label="히스토리 접기" onClick={onCollapse} />
        <IconButton icon="close" label="히스토리 닫기" onClick={onClose} />
      </div>

      <div className="px-panel-pad py-gutter-sm border-b border-border-subtle flex flex-col gap-1">
        <label className="flex items-center justify-between font-body text-label-sm text-on-surface-variant">
          <span>타임머신</span>
          <span className="font-mono text-mono-xs">
            {formatHistoryTime(entries[index]?.time ?? 0)}
          </span>
        </label>
        <input
          type="range"
          aria-label="작업 시점"
          min={0}
          max={Math.max(0, entries.length - 1)}
          value={index}
          onChange={(e) => history.jumpTo(Number(e.target.value))}
          className="w-full accent-accent"
        />
      </div>

      <ol className="flex-1 overflow-y-auto py-1" aria-label="작업 기록">
        {entries.map((entry, i) => {
          const isCurrent = i === index;
          const isFuture = i > index;
          return (
            <li key={entry.id}>
              <button
                ref={isCurrent ? currentRef : undefined}
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                onClick={() => history.jumpTo(i)}
                className={`w-full flex items-center gap-gutter-sm px-panel-pad py-1.5 text-left border-l-2 transition-colors ${
                  isCurrent
                    ? 'border-accent bg-accent/10'
                    : 'border-transparent hover:bg-primary-container/50'
                } ${isFuture ? 'opacity-45' : ''}`}
              >
                <AppIcon
                  name={entry.icon}
                  size={15}
                  className={isCurrent ? 'text-accent' : 'text-on-surface-variant'}
                />
                <span
                  className={`flex-1 truncate font-body text-body-sm ${
                    isCurrent ? 'text-on-surface font-semibold' : 'text-on-surface'
                  } ${isFuture ? 'italic' : ''}`}
                >
                  {entry.label}
                </span>
                <span className="font-mono text-mono-xs text-on-surface-variant shrink-0">
                  {formatHistoryTime(entry.time)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <div className="p-panel-pad border-t border-border-subtle grid grid-cols-2 gap-gutter-sm">
        <FooterButton
          icon="undo"
          label="실행 취소"
          disabled={!history.canUndo}
          onClick={history.undo}
        />
        <FooterButton
          icon="redo"
          label="다시 실행"
          disabled={!history.canRedo}
          onClick={history.redo}
        />
      </div>
    </aside>
  );
}

/** 히스토리를 접었을 때 속성 패널 옆에 붙는 책갈피 — 누르면 다시 펼친다 */
export function HistoryTab({ onOpen, count }: { onOpen: () => void; count: number }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label="히스토리 펼치기"
      title="히스토리 펼치기"
      className="history-tab absolute right-full top-16 w-8 py-gutter-md rounded-l-md bg-surface-container-lowest border border-r-0 border-border-strong text-on-surface flex flex-col items-center gap-1.5 hover:bg-primary-container transition-colors"
    >
      <AppIcon name="history" size={16} className="text-accent" />
      <span className="font-body text-label-lg [writing-mode:vertical-rl] tracking-widest">
        히스토리
      </span>
      <span className="font-mono text-mono-xs text-on-surface-variant">{count}</span>
    </button>
  );
}

function IconButton({
  icon,
  label,
  onClick,
}: {
  icon: IconName;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="w-6 h-6 rounded-xs flex items-center justify-center text-on-surface-variant hover:bg-primary-container hover:text-on-surface"
    >
      <AppIcon name={icon} size={16} />
    </button>
  );
}

function FooterButton({
  icon,
  label,
  disabled,
  onClick,
}: {
  icon: IconName;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="py-1.5 rounded-sm border border-border-subtle bg-surface-container-low font-body text-label-sm text-on-surface flex items-center justify-center gap-1 hover:border-primary disabled:opacity-40 disabled:hover:border-border-subtle"
    >
      <AppIcon name={icon} size={15} />
      {label}
    </button>
  );
}
