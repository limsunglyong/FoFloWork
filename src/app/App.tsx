import { useCallback, useEffect, useMemo, useState } from 'react';
import { ReactFlowProvider, useReactFlow } from '@xyflow/react';
import type { BlockKind } from '../canvas/blockCatalog';
import { FlowCanvas } from '../canvas/FlowCanvas';
import { BlockPalette } from '../panels/BlockPalette';
import { HistoryPanel, HistoryTab } from '../panels/HistoryPanel';
import { Inspector } from '../panels/Inspector';
import { TextureDialog } from '../panels/TextureDialog';
import { buildMenus, type HistoryPanelState } from './appMenus';
import { MenuBar } from './MenuBar';
import { TopBar } from './TopBar';
import { useEditor } from './useEditor';
import { undoRedoKey, zoomKey } from './shortcuts';

export function App() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  );
}

function Editor() {
  const editor = useEditor();
  const [canvasEl, setCanvasEl] = useState<HTMLDivElement | null>(null);
  const { screenToFlowPosition, zoomIn, zoomOut, fitView } = useReactFlow();
  const [historyPanel, setHistoryPanel] = useState<HistoryPanelState>('hidden');
  const [texturePicker, setTexturePicker] = useState(false);
  const closeTexturePicker = useCallback(() => setTexturePicker(false), []);
  const { history } = editor;

  /** 화면에 보이는 캔버스 가운데에 블록을 추가한다 */
  const addBlockAtCenter = useCallback(
    (kind: BlockKind) => {
      const rect = canvasEl?.getBoundingClientRect();
      const center = rect
        ? screenToFlowPosition({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })
        : { x: 0, y: 0 };
      editor.addBlock(kind, center);
    },
    [editor, canvasEl, screenToFlowPosition],
  );

  // 확대 Ctrl + '+', 축소 Ctrl + '-', 화면에 맞추기 Ctrl + '0' (키패드 포함). 브라우저 화면 확대 대신 캔버스를 확대한다
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = zoomKey(e);
      if (!action) return;
      e.preventDefault();
      if (action === 'zoomIn') void zoomIn({ duration: 150 });
      else if (action === 'zoomOut') void zoomOut({ duration: 150 });
      else void fitView({ padding: 0.15, duration: 200 });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomIn, zoomOut, fitView]);

  // 실행 취소 Ctrl+Z, 다시 실행 Ctrl+Y / Ctrl+Shift+Z (입력 칸 안에서는 글자 편집용으로 둔다)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const action = undoRedoKey(e);
      if (!action) return;
      e.preventDefault();
      if (action === 'undo') history.undo();
      else history.redo();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [history]);

  const menus = useMemo(
    () =>
      buildMenus({
        view: editor.view,
        toggleView: editor.toggleView,
        openTexturePicker: () => setTexturePicker(true),
        undo: {
          enabled: history.canUndo,
          label: history.canUndo ? history.entries[history.index]?.label : undefined,
          run: history.undo,
        },
        redo: {
          enabled: history.canRedo,
          label: history.entries[history.index + 1]?.label,
          run: history.redo,
        },
        hasSelection: !!(editor.selectedNode || editor.selectedEdge),
        deleteSelection: editor.deleteSelection,
        addBlock: addBlockAtCenter,
        zoomIn: () => void zoomIn({ duration: 150 }),
        zoomOut: () => void zoomOut({ duration: 150 }),
        fitView: () => void fitView({ padding: 0.15, duration: 200 }),
        historyPanel,
        toggleHistory: () => setHistoryPanel((s) => (s === 'open' ? 'hidden' : 'open')),
      }),
    [editor, history, addBlockAtCenter, zoomIn, zoomOut, fitView, historyPanel],
  );

  return (
    <div className="h-full flex flex-col">
      <TopBar projectTitle="새 프로젝트" menu={<MenuBar menus={menus} />} />
      <main className="flex-1 flex min-h-0">
        <BlockPalette onAdd={addBlockAtCenter} />
        <FlowCanvas editor={editor} canvasRef={setCanvasEl} />
        <div className="relative flex shrink-0 z-30">
          {historyPanel === 'open' && (
            <HistoryPanel
              history={history}
              onCollapse={() => setHistoryPanel('collapsed')}
              onClose={() => setHistoryPanel('hidden')}
            />
          )}
          <Inspector editor={editor} />
          {historyPanel === 'collapsed' && (
            <HistoryTab onOpen={() => setHistoryPanel('open')} count={history.entries.length} />
          )}
        </div>
      </main>
      {texturePicker && (
        <TextureDialog
          texture={editor.view.texture}
          opacity={editor.view.textureOpacity}
          onSelect={editor.setTexture}
          onOpacityChange={editor.setTextureOpacity}
          showGrid={editor.view.showGrid}
          onToggleGrid={() => editor.toggleView('showGrid')}
          onClose={closeTexturePicker}
        />
      )}
    </div>
  );
}
