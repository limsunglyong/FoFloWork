import { BLOCK_KINDS, BLOCK_SPECS, PALETTE_GROUPS, type BlockKind } from '../canvas/blockCatalog';
import { BlockPreview } from '../canvas/BlockPreview';

type BlockPaletteProps = {
  onAdd: (kind: BlockKind) => void;
};

/** 왼쪽 패널 — 블록 팔레트(11종), 사용 안내 (배경 질감은 보기 › 배경 질감…) */
export function BlockPalette({ onAdd }: BlockPaletteProps) {
  return (
    <aside
      aria-label="블록 팔레트"
      className="w-60 bg-surface-container-lowest border-r border-border-subtle flex flex-col shrink-0 z-20 p-panel-pad gap-gutter-md overflow-y-auto"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-body text-label-lg text-on-surface">클릭하여 블록 추가</h2>
        <span className="font-mono text-mono-xs text-primary">{BLOCK_KINDS.length} TYPES</span>
      </div>

      {PALETTE_GROUPS.map((group) => (
        <div key={group.title} className="flex flex-col gap-gutter-xs">
          <span className="font-body text-label-sm text-on-surface-variant">{group.title}</span>
          <div className="grid grid-cols-2 gap-gutter-xs">
            {group.kinds.map((kind) => {
              const spec = BLOCK_SPECS[kind];
              return (
                <button
                  key={kind}
                  type="button"
                  onClick={() => onAdd(kind)}
                  data-testid={`palette-${kind}`}
                  className="rounded-sm bg-surface-container-low border border-border-subtle hover:border-primary hover:bg-primary-container/40 px-1.5 py-1.5 flex flex-col items-center gap-1 transition-colors"
                >
                  <BlockPreview kind={kind} color={spec.defaultColor} />
                  <span className="font-body text-label-sm text-on-surface text-center leading-tight">
                    {spec.paletteLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <p className="mt-auto p-gutter-sm rounded-sm bg-primary-container/60 border border-primary/20 font-body text-body-sm text-on-surface">
        블록을 드래그해 옮기고, 블록 가장자리의 점(포트)을 끌어 다른 블록에 놓으면 화살표가
        생깁니다. 선택한 블록·화살표 위에 뜨는 도구 막대에서 색·두께를 바꾸고, 앱에서의 기능은
        오른쪽 속성 패널에 적습니다.
      </p>
    </aside>
  );
}
