import { describe, expect, it } from 'vitest';
import {
  COALESCE_MS,
  HISTORY_LIMIT,
  canRedo,
  canUndo,
  createHistory,
  currentEntry,
  formatHistoryTime,
  jumpTo,
  record,
  redo,
  undo,
} from '../../src/store/history';
import { fromSnapshot, sameSnapshot, toSnapshot } from '../../src/store/editorDoc';
import { createBlock } from '../../src/canvas/blockFactory';

const meta = (label: string, key?: string) => ({ label, icon: 'edit', key });

describe('history — 실행 취소·다시 실행·타임머신 (R-007)', () => {
  const base = () => {
    let h = createHistory(0, meta('처음 상태'), 0);
    h = record(h, 1, meta('A'), 10_000);
    h = record(h, 2, meta('B'), 20_000);
    h = record(h, 3, meta('C'), 30_000);
    return h;
  };

  it('기록을 쌓고 앞뒤로 이동한다', () => {
    const h = base();
    expect(h.entries.map((e) => e.label)).toEqual(['처음 상태', 'A', 'B', 'C']);
    expect(canUndo(h)).toBe(true);
    expect(canRedo(h)).toBe(false);
    const u = undo(undo(h));
    expect(currentEntry(u).snapshot).toBe(1);
    expect(canRedo(u)).toBe(true);
    expect(currentEntry(redo(u)).snapshot).toBe(2);
    expect(undo(createHistory(0, meta('x'), 0)).index).toBe(0);
  });

  it('특정 시점으로 바로 이동해도 이후 기록은 남는다', () => {
    const h = jumpTo(base(), 1);
    expect(currentEntry(h).label).toBe('A');
    expect(h.entries).toHaveLength(4);
    expect(jumpTo(h, 99).index).toBe(3);
    expect(jumpTo(h, -5).index).toBe(0);
  });

  it('과거 시점에서 새 작업을 하면 이후 기록은 버려진다', () => {
    const h = record(jumpTo(base(), 1), 9, meta('D'), 40_000);
    expect(h.entries.map((e) => e.label)).toEqual(['처음 상태', 'A', 'D']);
    expect(canRedo(h)).toBe(false);
  });

  it('같은 key 작업이 짧은 간격으로 이어지면 하나로 합친다 (글자 입력)', () => {
    let h = createHistory('', meta('처음 상태'), 0);
    h = record(h, 'a', meta('이름 변경 · a', 'n1:label'), 1000);
    h = record(h, 'ab', meta('이름 변경 · ab', 'n1:label'), 1000 + COALESCE_MS - 1);
    expect(h.entries).toHaveLength(2);
    expect(currentEntry(h)).toMatchObject({ snapshot: 'ab', label: '이름 변경 · ab' });
    // 시간이 지나거나 다른 key 면 새 기록
    h = record(h, 'abc', meta('이름 변경 · abc', 'n1:label'), 10_000);
    h = record(h, 'abc!', meta('부제 변경', 'n1:subtitle'), 10_100);
    expect(h.entries).toHaveLength(4);
  });

  it(`기록은 최대 ${HISTORY_LIMIT}개 — 넘으면 오래된 것부터 버린다`, () => {
    let h = createHistory(0, meta('처음'), 0);
    for (let i = 1; i <= HISTORY_LIMIT + 5; i++) h = record(h, i, meta(`#${i}`), i * 10_000);
    expect(h.entries).toHaveLength(HISTORY_LIMIT);
    expect(currentEntry(h).snapshot).toBe(HISTORY_LIMIT + 5);
    expect(new Set(h.entries.map((e) => e.id)).size).toBe(HISTORY_LIMIT);
  });

  it('시각 표시는 시:분:초', () => {
    expect(formatHistoryTime(new Date(2026, 0, 1, 9, 5, 7).getTime())).toBe('09:05:07');
  });
});

describe('editorDoc — 스냅숏', () => {
  const node = {
    ...createBlock('process', [], { x: 100, y: 100 }),
    measured: { width: 200, height: 70 },
  };

  it('선택·측정값은 스냅숏에 넣지 않는다', () => {
    const snap = toSnapshot({ nodes: [node], edges: [] });
    expect(snap.nodes[0]?.selected).toBe(false);
    expect(snap.nodes[0]?.measured).toBeUndefined();
    expect(
      sameSnapshot(snap, toSnapshot({ nodes: [{ ...node, selected: false }], edges: [] })),
    ).toBe(true);
  });

  it('되돌릴 때 화면에 있는 블록의 측정값을 이어받는다', () => {
    const snap = toSnapshot({ nodes: [{ ...node, position: { x: 0, y: 0 } }], edges: [] });
    const restored = fromSnapshot(snap, { nodes: [node], edges: [] });
    expect(restored.nodes[0]).toMatchObject({ position: { x: 0, y: 0 }, measured: node.measured });
  });
});
