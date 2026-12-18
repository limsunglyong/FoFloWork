import { useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  type EdgeTypes,
  type NodeTypes,
} from '@xyflow/react';
import type { Editor } from '../app/useEditor';
import { CanvasActionsContext, type CanvasActions } from './canvasActions';
import { swatchColor } from './colors';
import { BlockNodeView } from './BlockNodeView';
import { isValidConnection } from './edges';
import { FlowEdgeView } from './FlowEdgeView';
import { EdgeMarkers } from './EdgeMarkers';
import { Ruler } from './Ruler';
import { textureLayerStyle } from './texture';
import { findTexture } from './textureCatalog';
import { useTextureTile } from './textureTile';
import type { BlockNode } from './types';
import { useElementSize } from './useElementSize';

const nodeTypes: NodeTypes = { block: BlockNodeView };
const edgeTypes: EdgeTypes = { flow: FlowEdgeView };

const SNAP_GRID: [number, number] = [20, 20];

/** 격자 — 20px 가는 선 + 100px 굵은 선. 질감과 따로 그려 보기 › 격자로 완전히 켜고 끈다 (R-019) */
const GRID_MINOR = 'color-mix(in srgb, var(--fo-canvas-line) 13%, transparent)';
const GRID_MAJOR = 'color-mix(in srgb, var(--fo-canvas-line) 26%, transparent)';

type FlowCanvasProps = {
  editor: Editor;
  /** 블록 추가 위치 계산용 — 캔버스 영역 요소 */
  canvasRef: (el: HTMLDivElement | null) => void;
};

/** 눈금자 + 배경 질감 + React Flow 캔버스 */
export function FlowCanvas({ editor, canvasRef }: FlowCanvasProps) {
  const { view, viewport } = editor;
  const [hRulerRef, hSize] = useElementSize<HTMLDivElement>();
  const [vRulerRef, vSize] = useElementSize<HTMLDivElement>();
  const {
    deleteNode,
    deleteEdge,
    duplicateNode,
    updateNodeData,
    updateEdge,
    updateEdgeStyle,
    applyPathTypeToAll,
  } = editor;
  const actions = useMemo<CanvasActions>(
    () => ({
      deleteNode,
      deleteEdge,
      duplicateNode,
      updateNodeData,
      updateEdge,
      updateEdgeStyle,
      applyPathTypeToAll,
    }),
    [
      deleteNode,
      deleteEdge,
      duplicateNode,
      updateNodeData,
      updateEdge,
      updateEdgeStyle,
      applyPathTypeToAll,
    ],
  );

  const texture = findTexture(view.texture);
  const tile = useTextureTile(texture?.url ?? null);

  return (
    <div className="flex-1 flex flex-col min-w-0 min-h-0 relative overflow-hidden">
      <EdgeMarkers />

      {view.showRuler && (
        <div className="h-6 flex shrink-0 z-20 bg-ruler-surface border-b border-border-strong">
          <div className="w-6 h-6 shrink-0 bg-ruler-surface border-r border-border-strong flex items-center justify-center">
            <span className="font-mono text-mono-xs text-ruler-ink">px</span>
          </div>
          <div ref={hRulerRef} className="flex-1 overflow-hidden">
            <Ruler
              orientation="horizontal"
              offset={viewport.x}
              zoom={viewport.zoom}
              length={hSize.width}
            />
          </div>
        </div>
      )}

      <div className="flex-1 flex min-h-0 relative">
        {view.showRuler && (
          <div
            ref={vRulerRef}
            className="w-6 shrink-0 bg-ruler-surface border-r border-border-strong overflow-hidden z-20"
          >
            <Ruler
              orientation="vertical"
              offset={viewport.y}
              zoom={viewport.zoom}
              length={vSize.height}
            />
          </div>
        )}

        <div
          ref={canvasRef}
          className="flex-1 relative min-w-0 bg-canvas-bg"
          data-testid="flow-canvas"
          data-texture={texture?.id ?? 'none'}
          data-texture-ready={tile ? 'true' : 'false'}
        >
          {tile && (
            <div
              aria-hidden
              data-testid="texture-layer"
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `url(${tile.url})`,
                opacity: view.textureOpacity,
                ...textureLayerStyle(tile, viewport),
              }}
            />
          )}
          <CanvasActionsContext.Provider value={actions}>
            <ReactFlow
              nodes={editor.nodes}
              edges={editor.edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={editor.onNodesChange}
              onEdgesChange={editor.onEdgesChange}
              onNodeDragStop={editor.onNodeDragStop}
              onDelete={editor.onDelete}
              onConnect={editor.onConnect}
              connectionMode={ConnectionMode.Loose}
              isValidConnection={isValidConnection}
              onMove={(_, vp) => editor.setViewport(vp)}
              snapToGrid={view.snapToGrid}
              snapGrid={SNAP_GRID}
              defaultViewport={{ x: 0, y: 0, zoom: 1 }}
              deleteKeyCode={['Delete', 'Backspace']}
              multiSelectionKeyCode={null}
              proOptions={{ hideAttribution: true }}
            >
              {view.showGrid && (
                <Background
                  id="grid-minor"
                  variant={BackgroundVariant.Lines}
                  gap={20}
                  lineWidth={1}
                  color={GRID_MINOR}
                />
              )}
              {view.showGrid && (
                <Background
                  id="grid-major"
                  variant={BackgroundVariant.Lines}
                  gap={100}
                  lineWidth={1}
                  color={GRID_MAJOR}
                />
              )}
              {view.showMinimap && (
                <MiniMap<BlockNode>
                  nodeColor={(n) => swatchColor(n.data.color)}
                  maskColor="color-mix(in srgb, var(--fo-on-surface) 30%, transparent)"
                  maskStrokeColor="var(--fo-primary)"
                  maskStrokeWidth={1.5}
                />
              )}
            </ReactFlow>
          </CanvasActionsContext.Provider>
        </div>
      </div>
    </div>
  );
}
