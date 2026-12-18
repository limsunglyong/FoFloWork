/**
 * 순서도 블록 종류·색상표·화살표·배경 질감 목록.
 * 프로토타입(Reference/flowcad_react_flow.html)의 블록 11종과 팔레트 구성을 그대로 따른다.
 * 색상은 이름(키)만 다루고 실제 값은 테마 변수(--fo-swatch-*)에서 온다.
 */

export type BlockKind =
  | 'terminal'
  | 'process'
  | 'decision'
  | 'trigger'
  | 'io'
  | 'database'
  | 'wait'
  | 'api'
  | 'alert'
  | 'subflow'
  | 'parentflow';

export type SwatchKey = 'crimson' | 'indigo' | 'emerald' | 'amber' | 'teal' | 'slate';

export type BlockSpec = {
  kind: BlockKind;
  /** 팔레트 버튼 이름 */
  paletteLabel: string;
  /** 속성 패널 상단에 표시하는 종류 이름 */
  typeLabel: string;
  /** 새 블록의 기본 이름 */
  defaultLabel: string;
  defaultColor: SwatchKey;
  defaultBadge: string;
};

export const BLOCK_SPECS: Record<BlockKind, BlockSpec> = {
  terminal: {
    kind: 'terminal',
    paletteLabel: '시작 · 종료',
    typeLabel: '시작 · 종료',
    defaultLabel: '시작',
    defaultColor: 'emerald',
    defaultBadge: '',
  },
  trigger: {
    kind: 'trigger',
    paletteLabel: '이벤트 · 트리거',
    typeLabel: '이벤트 · 트리거',
    defaultLabel: '새 이벤트',
    defaultColor: 'amber',
    defaultBadge: 'EVENT',
  },
  process: {
    kind: 'process',
    paletteLabel: '프로세스',
    typeLabel: '프로세스',
    defaultLabel: '새 프로세스',
    defaultColor: 'indigo',
    defaultBadge: '',
  },
  decision: {
    kind: 'decision',
    paletteLabel: '조건 분기',
    typeLabel: '조건 분기',
    defaultLabel: '조건?',
    defaultColor: 'amber',
    defaultBadge: '',
  },
  io: {
    kind: 'io',
    paletteLabel: '입/출력 (I/O)',
    typeLabel: '입/출력',
    defaultLabel: '새 입력',
    defaultColor: 'teal',
    defaultBadge: 'I/O',
  },
  database: {
    kind: 'database',
    paletteLabel: '데이터 저장소',
    typeLabel: '데이터 저장소',
    defaultLabel: '새 저장소',
    defaultColor: 'slate',
    defaultBadge: 'CLOUD',
  },
  api: {
    kind: 'api',
    paletteLabel: '외부 API 호출',
    typeLabel: '외부 API',
    defaultLabel: '외부 API 호출',
    defaultColor: 'indigo',
    defaultBadge: 'API ↗',
  },
  wait: {
    kind: 'wait',
    paletteLabel: '대기 · 비동기',
    typeLabel: '대기 · 비동기',
    defaultLabel: '대기',
    defaultColor: 'teal',
    defaultBadge: 'ASYNC',
  },
  alert: {
    kind: 'alert',
    paletteLabel: '예외 · 오류',
    typeLabel: '예외 · 오류',
    defaultLabel: '오류 처리',
    defaultColor: 'crimson',
    defaultBadge: 'ERR',
  },
  subflow: {
    kind: 'subflow',
    paletteLabel: '하위 순서도',
    typeLabel: '하위 순서도',
    defaultLabel: '하위 순서도',
    defaultColor: 'teal',
    defaultBadge: 'SUB ↗',
  },
  parentflow: {
    kind: 'parentflow',
    paletteLabel: '상위 순서도',
    typeLabel: '상위 순서도',
    defaultLabel: '상위 순서도',
    defaultColor: 'slate',
    defaultBadge: 'UP ↖',
  },
};

export const BLOCK_KINDS = Object.keys(BLOCK_SPECS) as BlockKind[];

/** 왼쪽 팔레트의 묶음 (프로토타입 순서) */
export const PALETTE_GROUPS: readonly { title: string; kinds: readonly BlockKind[] }[] = [
  { title: '기본 제어', kinds: ['terminal', 'trigger', 'process', 'decision', 'io'] },
  { title: '시스템 · 데이터', kinds: ['database', 'api', 'wait', 'alert'] },
  { title: '계층 링크', kinds: ['subflow', 'parentflow'] },
];

/** 블록 색상표 */
export const SWATCHES: readonly { key: SwatchKey; name: string }[] = [
  { key: 'crimson', name: '크림슨' },
  { key: 'indigo', name: '인디고' },
  { key: 'emerald', name: '에메랄드' },
  { key: 'amber', name: '앰버' },
  { key: 'teal', name: '틸' },
  { key: 'slate', name: '슬레이트' },
];

export function isSwatchKey(value: unknown): value is SwatchKey {
  return SWATCHES.some((s) => s.key === value);
}

/** 종류별 배지 선택지 (프로토타입: 저장소 환경 / 오류 처리 방식) */
export const BADGE_OPTIONS: Partial<
  Record<BlockKind, { title: string; options: readonly { id: string; label: string }[] }>
> = {
  database: {
    title: '저장소 환경',
    options: [
      { id: 'ON-PREM', label: '온프레미스' },
      { id: 'CLOUD', label: '클라우드' },
      { id: 'FILE', label: '로컬 파일' },
    ],
  },
  alert: {
    title: '오류 처리 방식',
    options: [
      { id: 'RETRY', label: '재시도' },
      { id: 'FALLBACK', label: '대체경로' },
      { id: 'ERR', label: '중단/알림' },
    ],
  },
};

/** 화살표 색상: 기본(차콜 = 본문 글자색) + 블록 색상 5종 (프로토타입과 동일하게 6개) */
export type EdgeColorKey = 'charcoal' | Exclude<SwatchKey, 'slate'>;

export const EDGE_COLORS: readonly { key: EdgeColorKey; name: string }[] = [
  { key: 'charcoal', name: '차콜' },
  { key: 'crimson', name: '크림슨' },
  { key: 'indigo', name: '인디고' },
  { key: 'emerald', name: '에메랄드' },
  { key: 'amber', name: '앰버' },
  { key: 'teal', name: '틸' },
];

/** 선 두께 — 블록 테두리와 화살표에 같은 3단계를 쓴다 (R-023) */
export type StrokeWeight = 'thin' | 'normal' | 'thick';

export const STROKE_WEIGHTS: readonly { id: StrokeWeight; label: string }[] = [
  { id: 'thin', label: '얇게' },
  { id: 'normal', label: '보통' },
  { id: 'thick', label: '굵게' },
];

/** 블록 테두리 굵기(px) */
export const BLOCK_STROKE_PX: Record<StrokeWeight, number> = { thin: 1, normal: 2, thick: 3 };

/** 화살표 선 굵기(px). 선택하면 EDGE_SELECTED_EXTRA 만큼 굵어진다 */
export const EDGE_STROKE_PX: Record<StrokeWeight, number> = {
  thin: 1.25,
  normal: 1.75,
  thick: 2.75,
};

export type EdgePathType = 'smoothstep' | 'straight' | 'default';

export const EDGE_PATH_TYPES: readonly { id: EdgePathType; label: string }[] = [
  { id: 'smoothstep', label: '직교' },
  { id: 'straight', label: '직선' },
  { id: 'default', label: '곡선' },
];
