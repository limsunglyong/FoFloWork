import { describe, expect, it, vi } from 'vitest';
import { buildMenus, modKey, type MenuContext } from '../../src/app/appMenus';
import { isSelectable, type MenuItem } from '../../src/app/menuTypes';
import { undoRedoKey, zoomKey } from '../../src/app/shortcuts';

function ctx(over: Partial<MenuContext> = {}): MenuContext {
  return {
    view: {
      showRuler: true,
      showGrid: false,
      snapToGrid: true,
      showMinimap: true,
      texture: 'paper-2',
      textureOpacity: 0.6,
    },
    toggleView: vi.fn(),
    openTexturePicker: vi.fn(),
    undo: { enabled: true, label: '블록 이동', run: vi.fn() },
    redo: { enabled: false, run: vi.fn() },
    hasSelection: false,
    deleteSelection: vi.fn(),
    addBlock: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    fitView: vi.fn(),
    historyPanel: 'hidden',
    toggleHistory: vi.fn(),
    ...over,
  };
}

const find = (items: MenuItem[], id: string) => items.find((i) => i.id === id)!;

describe('상단 바 메뉴 (R-006)', () => {
  it('파일 · 편집 · 삽입 · 보기 · 창 순서', () => {
    expect(buildMenus(ctx(), 'Ctrl+').map((m) => m.label)).toEqual([
      '파일',
      '편집',
      '삽입',
      '보기',
      '창',
    ]);
  });

  it('보기 메뉴의 눈금자·격자·스냅은 체크 표시로 상태를 보여 준다', () => {
    const c = ctx();
    const view = buildMenus(c, 'Ctrl+')[3]!.items;
    expect(find(view, 'view-ruler')).toMatchObject({ type: 'check', checked: true });
    expect(find(view, 'view-grid')).toMatchObject({ type: 'check', checked: false });
    // R-020 배경 질감은 선택 창을 여는 항목 하나 — 현재 질감 이름을 함께 보여 준다
    const tex = find(view, 'view-texture');
    expect(tex).toMatchObject({ type: 'action', label: '배경 질감…', shortcut: '종이 2' });
    if (tex.type === 'action') tex.onSelect();
    expect(c.openTexturePicker).toHaveBeenCalled();
    expect(view.some((i) => i.type === 'radio')).toBe(false);
    expect(
      find(
        buildMenus(ctx({ view: { ...c.view, texture: null } }), 'Ctrl+')[3]!.items,
        'view-texture',
      ),
    ).toMatchObject({ shortcut: '없음' });
    const grid = find(view, 'view-grid');
    if (grid.type === 'check') grid.onSelect();
    expect(c.toggleView).toHaveBeenCalledWith('showGrid');
  });

  it('편집 메뉴는 되돌릴 작업 이름과 단축키를 보여 주고, 할 수 없는 항목은 비활성', () => {
    const edit = buildMenus(ctx(), 'Ctrl+')[1]!.items;
    expect(find(edit, 'edit-undo')).toMatchObject({
      label: '실행 취소: 블록 이동',
      shortcut: 'Ctrl+Z',
      disabled: false,
    });
    expect(isSelectable(find(edit, 'edit-redo'))).toBe(false);
    expect(isSelectable(find(edit, 'edit-delete'))).toBe(false);
  });

  it('삽입 메뉴에 블록 11종, 창 메뉴에 히스토리', () => {
    const menus = buildMenus(ctx({ historyPanel: 'collapsed' }), 'Ctrl+');
    expect(menus[2]!.items.filter((i) => i.type === 'action')).toHaveLength(11);
    expect(find(menus[4]!.items, 'window-history')).toMatchObject({ checked: true });
  });

  it('보기 메뉴의 확대·축소·화면에 맞추기에 단축키를 표시한다', () => {
    const view = buildMenus(ctx(), 'Ctrl+')[3]!.items;
    expect(find(view, 'view-zoom-in')).toMatchObject({ shortcut: 'Ctrl++' });
    expect(find(view, 'view-zoom-out')).toMatchObject({ shortcut: 'Ctrl+-' });
    expect(find(view, 'view-fit')).toMatchObject({ shortcut: 'Ctrl+0' });
  });

  it('Mac 이면 ⌘ 를 쓴다', () => {
    expect(modKey('MacIntel')).toBe('⌘');
    expect(modKey('Win32')).toBe('Ctrl+');
  });
});

describe('실행 취소 단축키', () => {
  const ev = (
    key: string,
    mods: Partial<{ ctrlKey: boolean; metaKey: boolean; shiftKey: boolean }>,
    target: EventTarget | null = null,
  ) => ({
    key,
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    target,
    ...mods,
  });

  it('Ctrl+Z 실행 취소, Ctrl+Y·Ctrl+Shift+Z 다시 실행', () => {
    expect(undoRedoKey(ev('z', { ctrlKey: true }))).toBe('undo');
    expect(undoRedoKey(ev('y', { ctrlKey: true }))).toBe('redo');
    expect(undoRedoKey(ev('Z', { metaKey: true, shiftKey: true }))).toBe('redo');
    expect(undoRedoKey(ev('z', {}))).toBeNull();
  });

  it('글자 입력 칸 안에서는 가로채지 않는다', () => {
    const input = document.createElement('input');
    expect(undoRedoKey(ev('z', { ctrlKey: true }, input))).toBeNull();
    const slider = document.createElement('input');
    slider.type = 'range';
    expect(undoRedoKey(ev('z', { ctrlKey: true }, slider))).toBe('undo');
  });
});

describe('확대·축소 단축키', () => {
  const ev = (
    key: string,
    code: string,
    mods: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = { ctrlKey: true },
  ) => ({
    key,
    code,
    ctrlKey: false,
    metaKey: false,
    ...mods,
  });

  it('숫자 줄 키와 키패드를 모두 받는다', () => {
    // 확대: 숫자 줄 '=' / Shift 누른 '+' / 키패드 '+'
    expect(zoomKey(ev('=', 'Equal'))).toBe('zoomIn');
    expect(zoomKey(ev('+', 'Equal'))).toBe('zoomIn');
    expect(zoomKey(ev('+', 'NumpadAdd'))).toBe('zoomIn');
    // 축소
    expect(zoomKey(ev('-', 'Minus'))).toBe('zoomOut');
    expect(zoomKey(ev('-', 'NumpadSubtract'))).toBe('zoomOut');
    // 화면에 맞추기 — Num Lock 이 꺼진 키패드 0 은 key 가 'Insert'
    expect(zoomKey(ev('0', 'Digit0'))).toBe('fitView');
    expect(zoomKey(ev('0', 'Numpad0'))).toBe('fitView');
    expect(zoomKey(ev('Insert', 'Numpad0'))).toBe('fitView');
    expect(zoomKey(ev('=', 'Equal', { metaKey: true }))).toBe('zoomIn');
  });

  it('Ctrl 없이, 또는 Alt 와 함께 누르면 무시한다', () => {
    expect(zoomKey(ev('+', 'NumpadAdd', {}))).toBeNull();
    expect(zoomKey(ev('0', 'Digit0', { ctrlKey: true, altKey: true }))).toBeNull();
    expect(zoomKey(ev('z', 'KeyZ'))).toBeNull();
  });
});
