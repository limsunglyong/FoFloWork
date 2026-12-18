import { BLOCK_SPECS, PALETTE_GROUPS, type BlockKind } from '../canvas/blockCatalog';
import { findTexture } from '../canvas/textureCatalog';
import type { ViewOptions, ViewToggle } from './useEditor';
import type { Menu, MenuItem } from './menuTypes';

export type HistoryPanelState = 'hidden' | 'open' | 'collapsed';

/** 메뉴를 만드는 데 필요한 현재 상태와 동작 */
export type MenuContext = {
  view: ViewOptions;
  toggleView: (key: ViewToggle) => void;
  openTexturePicker: () => void;
  undo: { enabled: boolean; label?: string; run: () => void };
  redo: { enabled: boolean; label?: string; run: () => void };
  hasSelection: boolean;
  deleteSelection: () => void;
  addBlock: (kind: BlockKind) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  fitView: () => void;
  historyPanel: HistoryPanelState;
  toggleHistory: () => void;
};

const sep = (id: string): MenuItem => ({ type: 'separator', id });

/** 단축키 표시 — Mac 이면 ⌘, 그 외 Ctrl */
export function modKey(platform = typeof navigator === 'undefined' ? '' : navigator.platform) {
  return /Mac|iPhone|iPad/.test(platform) ? '⌘' : 'Ctrl+';
}

/**
 * 상단 바 메뉴 (일반 Windows 앱 방식: 파일 · 편집 · 삽입 · 보기 · 창).
 * 순수 함수 — 현재 상태로 메뉴 항목을 만든다.
 */
export function buildMenus(ctx: MenuContext, mod = modKey()): Menu[] {
  const disabled = (id: string, label: string, shortcut?: string): MenuItem => ({
    type: 'action',
    id,
    label,
    shortcut,
    disabled: true,
    onSelect: () => {},
  });

  return [
    {
      id: 'file',
      label: '파일',
      items: [
        { type: 'header', id: 'file-note', label: 'Phase 2에서 제공 예정' },
        disabled('file-new', '새 프로젝트', `${mod}N`),
        disabled('file-open', '열기…', `${mod}O`),
        disabled('file-save', '저장', `${mod}S`),
        sep('file-sep'),
        disabled('file-export', '청사진 내보내기…'),
      ],
    },
    {
      id: 'edit',
      label: '편집',
      items: [
        {
          type: 'action',
          id: 'edit-undo',
          label: ctx.undo.label ? `실행 취소: ${ctx.undo.label}` : '실행 취소',
          icon: 'undo',
          shortcut: `${mod}Z`,
          disabled: !ctx.undo.enabled,
          onSelect: ctx.undo.run,
        },
        {
          type: 'action',
          id: 'edit-redo',
          label: ctx.redo.label ? `다시 실행: ${ctx.redo.label}` : '다시 실행',
          icon: 'redo',
          shortcut: `${mod}Y`,
          disabled: !ctx.redo.enabled,
          onSelect: ctx.redo.run,
        },
        sep('edit-sep'),
        {
          type: 'action',
          id: 'edit-delete',
          label: '선택 항목 삭제',
          icon: 'delete',
          shortcut: 'Delete',
          disabled: !ctx.hasSelection,
          onSelect: ctx.deleteSelection,
        },
      ],
    },
    {
      id: 'insert',
      label: '삽입',
      items: PALETTE_GROUPS.flatMap((group, gi) => [
        ...(gi > 0 ? [sep(`insert-sep-${gi}`)] : []),
        { type: 'header' as const, id: `insert-h-${gi}`, label: group.title },
        ...group.kinds.map((kind): MenuItem => ({
          type: 'action',
          id: `insert-${kind}`,
          label: BLOCK_SPECS[kind].paletteLabel,
          onSelect: () => ctx.addBlock(kind),
        })),
      ]),
    },
    {
      id: 'view',
      label: '보기',
      items: [
        check('view-ruler', '눈금자', ctx.view.showRuler, () => ctx.toggleView('showRuler')),
        check('view-grid', '격자', ctx.view.showGrid, () => ctx.toggleView('showGrid')),
        check('view-snap', '격자에 맞추기 (스냅)', ctx.view.snapToGrid, () =>
          ctx.toggleView('snapToGrid'),
        ),
        check('view-minimap', '미니맵', ctx.view.showMinimap, () => ctx.toggleView('showMinimap')),
        sep('view-sep1'),
        {
          type: 'action',
          id: 'view-zoom-in',
          label: '확대',
          icon: 'zoomIn',
          shortcut: `${mod}+`,
          onSelect: ctx.zoomIn,
        },
        {
          type: 'action',
          id: 'view-zoom-out',
          label: '축소',
          icon: 'zoomOut',
          shortcut: `${mod}-`,
          onSelect: ctx.zoomOut,
        },
        {
          type: 'action',
          id: 'view-fit',
          label: '화면에 맞추기',
          icon: 'fitView',
          shortcut: `${mod}0`,
          onSelect: ctx.fitView,
        },
        sep('view-sep2'),
        {
          type: 'action',
          id: 'view-texture',
          label: '배경 질감…',
          icon: 'texture',
          shortcut: findTexture(ctx.view.texture)?.label ?? '없음',
          onSelect: ctx.openTexturePicker,
        },
      ],
    },
    {
      id: 'window',
      label: '창',
      items: [
        check(
          'window-history',
          '히스토리 (History)',
          ctx.historyPanel !== 'hidden',
          ctx.toggleHistory,
        ),
      ],
    },
  ];
}

function check(id: string, label: string, checked: boolean, onSelect: () => void): MenuItem {
  return { type: 'check', id, label, checked, onSelect };
}
