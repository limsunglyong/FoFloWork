import type { BlockNode, FlowEdge } from '../canvas/types';

/** 편집 중인 순서도 한 장 (화면용 React Flow 노드·화살표) */
export type EditorDoc = { nodes: BlockNode[]; edges: FlowEdge[] };

/**
 * 히스토리에 넣을 스냅숏 — 선택·드래그 상태와 화면 측정값(measured)은 빼고 저장한다.
 * (선택은 작업 내용이 아니고, 크기는 화면이 다시 잰다)
 */
export function toSnapshot(doc: EditorDoc): EditorDoc {
  return {
    nodes: doc.nodes.map((n) => {
      const copy: BlockNode = { ...n, selected: false, dragging: false };
      delete copy.measured;
      return copy;
    }),
    edges: doc.edges.map((e) => ({ ...e, selected: false })),
  };
}

/**
 * 스냅숏을 화면에 되돌린다. 지금 화면에 있는 블록은 측정값(measured)을 이어받아
 * 화살표가 바로 다시 그려지게 한다.
 */
export function fromSnapshot(snapshot: EditorDoc, current: EditorDoc): EditorDoc {
  const measured = new Map(current.nodes.map((n) => [n.id, n.measured]));
  return {
    nodes: snapshot.nodes.map((n) => {
      const m = measured.get(n.id);
      return m ? { ...n, measured: m } : { ...n };
    }),
    edges: snapshot.edges.map((e) => ({ ...e })),
  };
}

export function sameSnapshot(a: EditorDoc, b: EditorDoc): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
