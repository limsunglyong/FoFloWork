import type { BlockNode, FlowEdge } from './types';

/**
 * 처음 열었을 때 보여 주는 예제 순서도 (A1 §2.6 의 로그인 흐름 예시).
 * Phase 2에서 저장 기능이 생기면 "새 프로젝트" 템플릿으로 옮긴다.
 */
export const SAMPLE_NODES: BlockNode[] = [
  {
    id: 'n1',
    type: 'block',
    position: { x: 220, y: 40 },
    data: { kind: 'terminal', label: '로그인 화면 진입', color: 'emerald' },
  },
  {
    id: 'n2',
    type: 'block',
    position: { x: 218, y: 130 },
    data: {
      kind: 'io',
      label: '이메일·비밀번호 입력',
      subtitle: 'email, password',
      badge: 'I/O',
      color: 'teal',
    },
  },
  {
    id: 'n3',
    type: 'block',
    position: { x: 220, y: 240 },
    data: { kind: 'decision', label: '입력값 유효?', subtitle: '형식·필수 확인', color: 'amber' },
  },
  {
    id: 'n4',
    type: 'block',
    position: { x: 520, y: 256 },
    data: {
      kind: 'alert',
      label: '오류 메시지 표시',
      subtitle: '입력 칸 아래 안내',
      badge: 'ERR',
      color: 'crimson',
    },
  },
  {
    id: 'n5',
    type: 'block',
    position: { x: 220, y: 400 },
    data: {
      kind: 'process',
      label: '세션 생성',
      subtitle: '24시간 유지',
      badge: '01',
      color: 'indigo',
    },
  },
  {
    id: 'n6',
    type: 'block',
    position: { x: 520, y: 396 },
    data: {
      kind: 'database',
      label: '세션 저장소',
      subtitle: 'Session',
      badge: 'CLOUD',
      color: 'slate',
    },
  },
  {
    id: 'n7',
    type: 'block',
    position: { x: 220, y: 520 },
    data: { kind: 'terminal', label: '대시보드 이동', color: 'emerald' },
  },
];

export const SAMPLE_EDGES: FlowEdge[] = [
  {
    id: 'e1-2',
    source: 'n1',
    sourceHandle: 'bottom',
    target: 'n2',
    targetHandle: 'top',
    type: 'flow',
    data: { color: 'charcoal', dashed: false, path: 'smoothstep' },
  },
  {
    id: 'e2-3',
    source: 'n2',
    sourceHandle: 'bottom',
    target: 'n3',
    targetHandle: 'top',
    type: 'flow',
    data: { color: 'charcoal', dashed: false, path: 'smoothstep' },
  },
  {
    id: 'e3-5',
    source: 'n3',
    sourceHandle: 'bottom',
    target: 'n5',
    targetHandle: 'top',
    type: 'flow',
    label: '예',
    data: { color: 'emerald', dashed: false, path: 'smoothstep' },
  },
  {
    id: 'e3-4',
    source: 'n3',
    sourceHandle: 'right',
    target: 'n4',
    targetHandle: 'left',
    type: 'flow',
    label: '아니오',
    data: { color: 'crimson', dashed: false, path: 'smoothstep' },
  },
  {
    id: 'e5-6',
    source: 'n5',
    sourceHandle: 'right',
    target: 'n6',
    targetHandle: 'left',
    type: 'flow',
    label: '저장',
    animated: true,
    data: { color: 'indigo', dashed: true, path: 'smoothstep' },
  },
  {
    id: 'e5-7',
    source: 'n5',
    sourceHandle: 'bottom',
    target: 'n7',
    targetHandle: 'top',
    type: 'flow',
    data: { color: 'emerald', dashed: false, path: 'smoothstep' },
  },
];
