/**
 * 작업 기록(History) — 실행 취소/다시 실행과 "타임머신"(특정 시점으로 이동)의 순수 함수.
 *
 * - 기록은 시점별 스냅숏 목록이고, index 가 현재 화면에 보이는 시점이다.
 * - 과거 시점으로 이동해도 이후 기록은 지우지 않는다 (다시 실행·앞 시점 이동 가능).
 *   그 상태에서 새 작업을 하면 이후 기록은 버려진다 (일반 앱과 같은 방식).
 * - 같은 key 의 작업이 짧은 시간 안에 이어지면(글자 입력 등) 한 기록으로 합친다.
 */

export type HistoryMeta = {
  /** 히스토리 창에 보이는 이름 (예: "블록 추가 · 새 저장소") */
  label: string;
  /** Material Symbols 아이콘 이름 */
  icon: string;
  /** 같은 key 가 이어지면 하나로 합친다 (예: "node:n3:label") */
  key?: string;
};

export type HistoryEntry<T> = HistoryMeta & {
  id: number;
  /** 기록 시각 (ms) */
  time: number;
  snapshot: T;
};

export type History<T> = {
  entries: HistoryEntry<T>[];
  index: number;
  nextId: number;
};

/** 보관하는 최대 기록 수. 넘으면 가장 오래된 기록부터 버린다 */
export const HISTORY_LIMIT = 100;
/** 같은 key 작업을 하나로 합치는 시간 간격 (ms) */
export const COALESCE_MS = 1500;

export function createHistory<T>(snapshot: T, meta: HistoryMeta, time: number): History<T> {
  return { entries: [{ ...meta, id: 0, time, snapshot }], index: 0, nextId: 1 };
}

export function currentEntry<T>(h: History<T>): HistoryEntry<T> {
  const entry = h.entries[h.index];
  if (!entry) throw new Error('history index out of range');
  return entry;
}

/** 새 작업을 기록한다 */
export function record<T>(h: History<T>, snapshot: T, meta: HistoryMeta, time: number): History<T> {
  const head = h.entries[h.index];
  const atEnd = h.index === h.entries.length - 1;

  if (
    meta.key &&
    head &&
    h.index > 0 &&
    atEnd &&
    head.key === meta.key &&
    time - head.time < COALESCE_MS
  ) {
    const merged = { ...head, label: meta.label, snapshot, time };
    return { ...h, entries: [...h.entries.slice(0, h.index), merged] };
  }

  let entries = [...h.entries.slice(0, h.index + 1), { ...meta, id: h.nextId, time, snapshot }];
  if (entries.length > HISTORY_LIMIT) entries = entries.slice(entries.length - HISTORY_LIMIT);
  return { entries, index: entries.length - 1, nextId: h.nextId + 1 };
}

/** 특정 시점으로 이동 (범위를 벗어나면 가장 가까운 끝으로) */
export function jumpTo<T>(h: History<T>, index: number): History<T> {
  const i = Math.max(0, Math.min(h.entries.length - 1, Math.round(index)));
  return i === h.index ? h : { ...h, index: i };
}

export const canUndo = <T>(h: History<T>) => h.index > 0;
export const canRedo = <T>(h: History<T>) => h.index < h.entries.length - 1;
export const undo = <T>(h: History<T>) => jumpTo(h, h.index - 1);
export const redo = <T>(h: History<T>) => jumpTo(h, h.index + 1);

/** 기록 시각 표시 (시:분:초, 24시간) */
export function formatHistoryTime(time: number): string {
  const d = new Date(time);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}
