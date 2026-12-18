import { useCallback, useMemo, useState } from 'react';
import {
  addEdge,
  EdgeChangeset,
  NodeChangeset,
  type Connection,
  type Viewport,
  type XYPosition,
} from '@xyflow/react';
import {
  BLOCK_SPECS,
  EDGE_PATH_TYPES,
  type BlockKind,
  type EdgePathType,
} from '../canvas/blockCatalog';
import { clampOpacity, DEFAULT_TEXTURE_OPACITY } from '../canvas/texture';
import { createBlock, duplicateBlock } from '../canvas/blockFactory';
import { createEdge, edgeData, updateEdgeData } from '../canvas/edges';
import { SAMPLE_EDGES, SAMPLE_NODES } from '../canvas/sampleFlow';
import type { BlockData, BlockNode, FlowEdge, FlowEdgeData } from '../canvas/types';
import { fromSnapshot, sameSnapshot, toSnapshot, type EditorDoc } from '../store/editorDoc';
import {
  canRedo,
  canUndo,
  createHistory,
  currentEntry,
  jumpTo,
  record,
  redo,
  undo,
  type History,
  type HistoryMeta,
} from '../store/history';

export type ViewOptions = {
  showRuler: boolean;
  showGrid: boolean;
  snapToGrid: boolean;
  showMinimap: boolean;
  /** 배경 질감 id (`materials/` 파일 이름). null = 질감 없음 */
  texture: string | null;
  /** 배경 질감 불투명도 0~1 */
  textureOpacity: number;
};

export type ViewToggle = 'showRuler' | 'showGrid' | 'snapToGrid' | 'showMinimap';

type EditorState = { doc: EditorDoc; history: History<EditorDoc> };

const INITIAL_META: HistoryMeta = { label: '처음 상태', icon: 'flag' };

function initialState(): EditorState {
  const doc: EditorDoc = { nodes: SAMPLE_NODES, edges: SAMPLE_EDGES };
  return { doc, history: createHistory(toSnapshot(doc), INITIAL_META, Date.now()) };
}

const NODE_FIELD_LABEL: Record<keyof BlockData, { label: string; icon: string }> = {
  label: { label: '이름 변경', icon: 'edit' },
  subtitle: { label: '부제 변경', icon: 'subtitle' },
  badge: { label: '배지 변경', icon: 'tag' },
  color: { label: '색상 변경', icon: 'palette' },
  stroke: { label: '테두리 두께', icon: 'lineWidth' },
  description: { label: '설명 수정', icon: 'notes' },
  kind: { label: '종류 변경', icon: 'shapes' },
  targetFlowId: { label: '연결 순서도 변경', icon: 'flow' },
};

const EDGE_FIELD_LABEL: Record<string, { label: string; icon: string }> = {
  label: { label: '화살표 라벨', icon: 'tag' },
  animated: { label: '화살표 애니메이션', icon: 'bolt' },
  path: { label: '화살표 경로', icon: 'route' },
  color: { label: '화살표 색상', icon: 'palette' },
  dashed: { label: '화살표 선 모양', icon: 'dashed' },
  weight: { label: '화살표 두께', icon: 'lineWidth' },
  description: { label: '화살표 설명', icon: 'notes' },
};

const nameOf = (doc: EditorDoc, id: string) => doc.nodes.find((n) => n.id === id)?.data.label ?? id;

/**
 * 순서도 편집 상태와 동작.
 * - 작업(블록 추가·이동·삭제·속성 변경, 화살표 연결·편집)은 모두 히스토리에 기록된다 (R-007).
 * - 선택, 끄는 중의 위치, 크기 측정 같은 화면 변화는 기록하지 않는다.
 * Phase 2(T-2.1~)에서 Zustand 스토어·자동 저장으로 옮긴다.
 */
export function useEditor() {
  const [state, setState] = useState<EditorState>(initialState);
  const { doc, history } = state;
  const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, zoom: 1 });
  const [edgePathType, setEdgePathType] = useState<EdgePathType>('smoothstep');
  const [view, setView] = useState<ViewOptions>({
    showRuler: true,
    showGrid: true,
    snapToGrid: true,
    showMinimap: true,
    texture: null,
    textureOpacity: DEFAULT_TEXTURE_OPACITY,
  });

  /** 기록 없이 화면 상태만 바꾼다 (선택, 끄는 중 이동, 크기 측정) */
  const live = useCallback(
    (fn: (d: EditorDoc) => EditorDoc) => setState((s) => ({ ...s, doc: fn(s.doc) })),
    [],
  );

  /** 작업을 적용하고 히스토리에 기록한다 */
  const commit = useCallback(
    (meta: HistoryMeta | ((d: EditorDoc) => HistoryMeta), fn: (d: EditorDoc) => EditorDoc) =>
      setState((s) => {
        const next = fn(s.doc);
        if (next === s.doc) return s;
        const m = typeof meta === 'function' ? meta(s.doc) : meta;
        return { doc: next, history: record(s.history, toSnapshot(next), m, Date.now()) };
      }),
    [],
  );

  /** 이미 화면에 반영된 변화(끌기 끝, Delete 키 삭제)를 기록한다. 바뀐 것이 없으면 기록하지 않는다 */
  const checkpoint = useCallback(
    (meta: HistoryMeta) =>
      setState((s) => {
        const snap = toSnapshot(s.doc);
        if (sameSnapshot(currentEntry(s.history).snapshot, snap)) return s;
        return { ...s, history: record(s.history, snap, meta, Date.now()) };
      }),
    [],
  );

  /** 히스토리의 다른 시점으로 이동 (실행 취소·다시 실행·타임머신) */
  const travel = useCallback(
    (pick: (h: History<EditorDoc>) => History<EditorDoc>) =>
      setState((s) => {
        const h = pick(s.history);
        if (h === s.history) return s;
        return { history: h, doc: fromSnapshot(currentEntry(h).snapshot, s.doc) };
      }),
    [],
  );

  const selectedNode = useMemo(() => doc.nodes.find((n) => n.selected) ?? null, [doc.nodes]);
  const selectedEdge = useMemo(() => doc.edges.find((e) => e.selected) ?? null, [doc.edges]);

  const toggleView = useCallback(
    (key: ViewToggle) => setView((v) => ({ ...v, [key]: !v[key] })),
    [],
  );
  const setTexture = useCallback(
    (texture: string | null) => setView((v) => ({ ...v, texture })),
    [],
  );
  const setTextureOpacity = useCallback(
    (value: number) => setView((v) => ({ ...v, textureOpacity: clampOpacity(value) })),
    [],
  );

  // React Flow v13 은 변경 묶음(Changeset)을 넘긴다. 상태 갱신은 나중에 실행될 수 있으므로
  // 받은 즉시 배열로 복사해 두고 갱신 함수 안에서 새 묶음으로 적용한다.
  const onNodesChange = useCallback(
    (changes: NodeChangeset<BlockNode>) => {
      const list = changes.toArray();
      live((d) => ({ ...d, nodes: new NodeChangeset<BlockNode>(list).applyTo(d.nodes) }));
    },
    [live],
  );
  const onEdgesChange = useCallback(
    (changes: EdgeChangeset<FlowEdge>) => {
      const list = changes.toArray();
      live((d) => ({ ...d, edges: new EdgeChangeset<FlowEdge>(list).applyTo(d.edges) }));
    },
    [live],
  );

  /** 블록 끌기가 끝나면 이동을 기록 */
  const onNodeDragStop = useCallback(
    (_: unknown, node: BlockNode, nodes: BlockNode[]) =>
      checkpoint({
        label:
          nodes.length > 1 ? `블록 이동 · ${nodes.length}개` : `블록 이동 · ${node.data.label}`,
        icon: 'move',
      }),
    [checkpoint],
  );

  /** Delete 키로 지운 뒤 한 번만 기록 (블록과 이어진 화살표를 함께) */
  const onDelete = useCallback(
    ({ nodes, edges }: { nodes: BlockNode[]; edges: FlowEdge[] }) => {
      const parts = [
        nodes.length ? `블록 ${nodes.length}` : '',
        edges.length ? `화살표 ${edges.length}` : '',
      ].filter(Boolean);
      checkpoint({ label: `삭제 · ${parts.join(', ')}`, icon: 'delete' });
    },
    [checkpoint],
  );

  const onConnect = useCallback(
    (connection: Connection) =>
      commit(
        (d) => ({
          label: `화살표 연결 · ${nameOf(d, connection.source)} → ${nameOf(d, connection.target)}`,
          icon: 'connect',
        }),
        (d) => {
          const edges = addEdge(createEdge(connection, edgePathType), d.edges);
          return edges.length === d.edges.length ? d : { ...d, edges };
        },
      ),
    [commit, edgePathType],
  );

  /** 새 블록을 center 위치에 추가하고, 그 블록만 선택한다 */
  const addBlock = useCallback(
    (kind: BlockKind, center: XYPosition) =>
      commit({ label: `블록 추가 · ${BLOCK_SPECS[kind].defaultLabel}`, icon: 'addBlock' }, (d) => ({
        edges: d.edges.map((e) => (e.selected ? { ...e, selected: false } : e)),
        nodes: [
          ...d.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
          createBlock(kind, d.nodes, center),
        ],
      })),
    [commit],
  );

  const updateNodeData = useCallback(
    (id: string, patch: Partial<BlockData>) => {
      const field = (Object.keys(patch)[0] ?? 'label') as keyof BlockData;
      const info = NODE_FIELD_LABEL[field];
      commit(
        (d) => ({
          label: `${info.label} · ${field === 'label' ? (patch.label ?? '') : nameOf(d, id)}`,
          icon: info.icon,
          key: `node:${id}:${field}`,
        }),
        (d) => ({
          ...d,
          nodes: d.nodes.map((n) => (n.id === id ? { ...n, data: { ...n.data, ...patch } } : n)),
        }),
      );
    },
    [commit],
  );

  /** 블록 복제 — 오른쪽 아래로 40px, 새 블록만 선택 (R-023) */
  const duplicateNode = useCallback(
    (id: string) =>
      commit(
        (d) => ({ label: `블록 복제 · ${nameOf(d, id)}`, icon: 'copy' }),
        (d) => {
          const source = d.nodes.find((n) => n.id === id);
          if (!source) return d;
          return {
            edges: d.edges.map((e) => (e.selected ? { ...e, selected: false } : e)),
            nodes: [
              ...d.nodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
              duplicateBlock(source, d.nodes),
            ],
          };
        },
      ),
    [commit],
  );

  const deleteNode = useCallback(
    (id: string) =>
      commit(
        (d) => ({ label: `블록 삭제 · ${nameOf(d, id)}`, icon: 'delete' }),
        (d) => ({
          nodes: d.nodes.filter((n) => n.id !== id),
          edges: d.edges.filter((e) => e.source !== id && e.target !== id),
        }),
      ),
    [commit],
  );

  const updateEdge = useCallback(
    (id: string, patch: { label?: string; animated?: boolean }) => {
      const field = Object.keys(patch)[0] ?? 'label';
      const info = EDGE_FIELD_LABEL[field] ?? { label: '화살표 변경', icon: 'edit' };
      commit({ ...info, key: `edge:${id}:${field}` }, (d) => ({
        ...d,
        edges: d.edges.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }));
    },
    [commit],
  );

  const updateEdgeStyle = useCallback(
    (id: string, patch: Partial<FlowEdgeData>) => {
      const field = Object.keys(patch)[0] ?? 'color';
      const info = EDGE_FIELD_LABEL[field] ?? { label: '화살표 변경', icon: 'edit' };
      commit({ ...info, key: `edge:${id}:${field}` }, (d) => ({
        ...d,
        edges: updateEdgeData(d.edges, id, patch),
      }));
    },
    [commit],
  );

  const deleteEdge = useCallback(
    (id: string) =>
      commit({ label: '화살표 삭제', icon: 'delete' }, (d) => ({
        ...d,
        edges: d.edges.filter((e) => e.id !== id),
      })),
    [commit],
  );

  /** 선택한 화살표(없으면 블록)를 지운다 — 편집 메뉴 '선택 항목 삭제' */
  const deleteSelection = useCallback(() => {
    if (selectedEdge) deleteEdge(selectedEdge.id);
    else if (selectedNode) deleteNode(selectedNode.id);
  }, [selectedEdge, selectedNode, deleteEdge, deleteNode]);

  /** 화살표 선택 해제 → 노드 편집으로 돌아가기 */
  const clearEdgeSelection = useCallback(
    () =>
      live((d) => ({
        ...d,
        edges: d.edges.map((e) => (e.selected ? { ...e, selected: false } : e)),
      })),
    [live],
  );

  /** 기본 화살표 경로를 바꾸고 모든 화살표에 적용 (프로토타입 동작) */
  const applyPathTypeToAll = useCallback(
    (path: EdgePathType) => {
      setEdgePathType(path);
      const name = EDGE_PATH_TYPES.find((t) => t.id === path)?.label ?? path;
      commit({ label: `경로 일괄 변경 · ${name}`, icon: 'route' }, (d) => ({
        ...d,
        edges: d.edges.map((e) => ({ ...e, data: { ...edgeData(e), path } })),
      }));
    },
    [commit],
  );

  const undoAction = useCallback(() => travel(undo), [travel]);
  const redoAction = useCallback(() => travel(redo), [travel]);
  const jumpAction = useCallback((i: number) => travel((h) => jumpTo(h, i)), [travel]);

  const historyView = useMemo(
    () => ({
      entries: history.entries,
      index: history.index,
      canUndo: canUndo(history),
      canRedo: canRedo(history),
      undo: undoAction,
      redo: redoAction,
      jumpTo: jumpAction,
    }),
    [history, undoAction, redoAction, jumpAction],
  );

  return {
    nodes: doc.nodes,
    edges: doc.edges,
    onNodesChange,
    onEdgesChange,
    onNodeDragStop,
    onDelete,
    onConnect,
    viewport,
    setViewport,
    view,
    toggleView,
    setTexture,
    setTextureOpacity,
    edgePathType,
    selectedNode,
    selectedEdge,
    addBlock,
    updateNodeData,
    deleteNode,
    duplicateNode,
    updateEdge,
    updateEdgeStyle,
    deleteEdge,
    deleteSelection,
    clearEdgeSelection,
    applyPathTypeToAll,
    history: historyView,
  };
}

export type Editor = ReturnType<typeof useEditor>;
export type EditorHistory = Editor['history'];
