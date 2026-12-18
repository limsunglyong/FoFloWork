import type { Editor } from '../app/useEditor';
import { AppIcon } from '../app/AppIcon';
import { BADGE_OPTIONS, BLOCK_SPECS } from '../canvas/blockCatalog';
import { edgeData } from '../canvas/edges';
import type { BlockNode, FlowEdge } from '../canvas/types';
import { Section, Segmented, inputClass } from './controls';

/**
 * 오른쪽 속성 패널 — 선택한 블록·화살표가 **앱에서 하는 일**을 적는 곳 (R-024).
 * 색·선 두께·경로 같은 모양은 캔버스의 도구 막대에서 바꾼다 (R-023).
 * 여기 적은 이름·설명은 청사진에 들어간다.
 */
export function Inspector({ editor }: { editor: Editor }) {
  const { selectedNode, selectedEdge } = editor;

  const heading = selectedEdge
    ? {
        kind: '화살표 (Edge)',
        title: selectedEdge.label
          ? String(selectedEdge.label)
          : `${selectedEdge.source} → ${selectedEdge.target}`,
        tag: 'EDGE',
      }
    : selectedNode
      ? {
          kind: BLOCK_SPECS[selectedNode.data.kind].typeLabel,
          title: selectedNode.data.label,
          tag: selectedNode.id,
        }
      : { kind: '속성', title: '선택된 항목 없음', tag: '—' };

  return (
    <aside
      aria-label="속성 패널"
      className="w-[280px] bg-surface-container-lowest border-l border-border-subtle flex flex-col shrink-0 z-20"
    >
      <div className="px-panel-pad py-gutter-md border-b border-border-subtle flex items-center justify-between gap-gutter-sm bg-surface-container-low">
        <div className="flex flex-col min-w-0">
          <span className="font-body text-label-sm text-primary">{heading.kind}</span>
          <h2
            className="font-body text-title-md text-on-surface truncate"
            data-testid="inspector-title"
          >
            {heading.title}
          </h2>
        </div>
        <span className="px-gutter-sm py-0.5 rounded-xs bg-primary-container text-on-primary-container font-mono text-mono-xs shrink-0">
          {heading.tag}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto p-panel-pad flex flex-col gap-gutter-lg">
        {selectedEdge ? (
          <EdgeInspector edge={selectedEdge} editor={editor} />
        ) : selectedNode ? (
          <NodeInspector node={selectedNode} editor={editor} />
        ) : (
          <EmptyInspector />
        )}
      </div>
    </aside>
  );
}

function EmptyInspector() {
  return (
    <div className="flex flex-col gap-gutter-sm font-body text-body-sm text-on-surface-variant">
      <p>캔버스에서 블록이나 화살표를 클릭하면 여기에서 앱에서의 기능과 설명을 적습니다.</p>
      <p>색·선 두께·경로 모양은 선택한 블록·화살표 바로 위에 뜨는 도구 막대에서 바꿉니다.</p>
    </div>
  );
}

/** 긴 설명 입력 — 청사진에 참고 내용으로 들어간다 */
function DescriptionSection({
  label,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  onChange: (value: string) => void;
}) {
  return (
    <Section
      title="설명 (AI 참고 내용)"
      aside={
        <span className="font-mono text-mono-xs text-on-surface-variant tabular-nums">
          {value.length.toLocaleString()}자
        </span>
      }
    >
      <textarea
        id="inspector-description"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        rows={10}
        onChange={(e) => onChange(e.target.value)}
        className={`${inputClass} min-h-40 resize-y leading-relaxed`}
      />
      <p className="flex items-start gap-1 font-body text-body-sm text-on-surface-variant">
        <AppIcon name="notes" size={14} className="mt-0.5 shrink-0" />
        <span>여기 적은 내용은 청사진에 참고 내용으로 들어가 AI가 코드를 만들 때 읽습니다.</span>
      </p>
    </Section>
  );
}

function NodeInspector({ node, editor }: { node: BlockNode; editor: Editor }) {
  const { data } = node;
  const update = (patch: Partial<BlockNode['data']>) => editor.updateNodeData(node.id, patch);
  const badgeOptions = BADGE_OPTIONS[data.kind];

  return (
    <>
      <Section title="블록 정보" first>
        <label className="flex flex-col gap-1">
          <span className="font-body text-label-sm text-on-surface-variant">이름</span>
          <input
            type="text"
            aria-label="블록 이름"
            value={data.label}
            onChange={(e) => update({ label: e.target.value })}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-body text-label-sm text-on-surface-variant">부제</span>
          <input
            type="text"
            aria-label="블록 부제"
            value={data.subtitle ?? ''}
            placeholder="예: 형식·필수 확인"
            onChange={(e) => update({ subtitle: e.target.value || undefined })}
            className={inputClass}
          />
        </label>
        {data.kind !== 'terminal' && data.kind !== 'decision' && (
          <label className="flex flex-col gap-1">
            <span className="font-body text-label-sm text-on-surface-variant">배지</span>
            <input
              type="text"
              aria-label="블록 배지"
              value={data.badge ?? ''}
              placeholder="예: 01, API ↗"
              onChange={(e) => update({ badge: e.target.value || undefined })}
              className={inputClass}
            />
          </label>
        )}
      </Section>

      {badgeOptions && (
        <Section title={badgeOptions.title}>
          <Segmented
            label={badgeOptions.title}
            options={badgeOptions.options}
            value={data.badge}
            onChange={(id) => update({ badge: id })}
          />
        </Section>
      )}

      <DescriptionSection
        label="블록 설명"
        value={data.description ?? ''}
        placeholder={
          '이 블록이 앱에서 하는 일을 자세히 적습니다.\n예: 입력한 이메일 형식을 확인하고, 틀리면 입력 칸 아래에 안내 문구를 보여 준다. 비밀번호는 8자 이상.'
        }
        onChange={(v) => update({ description: v || undefined })}
      />

      {(data.kind === 'subflow' || data.kind === 'parentflow') && (
        <Section title="연결된 순서도">
          <p className="font-body text-body-sm text-on-surface-variant">
            하위·상위 순서도로 이동하는 기능은 Phase 3에서 추가됩니다.
          </p>
        </Section>
      )}

      <div className="mt-auto pt-gutter-md border-t border-border-subtle grid grid-cols-2 gap-gutter-sm">
        {(['x', 'y'] as const).map((axis) => (
          <div
            key={axis}
            className="flex items-center justify-between px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-low border border-border-subtle font-mono text-mono-sm"
          >
            <span className="text-on-surface-variant">{axis.toUpperCase()}</span>
            <span className="tabular-nums text-on-surface" data-testid={`pos-${axis}`}>
              {Math.round(node.position[axis])}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

function EdgeInspector({ edge, editor }: { edge: FlowEdge; editor: Editor }) {
  const name = (id: string) => editor.nodes.find((n) => n.id === id)?.data.label ?? id;

  return (
    <>
      <Section title="화살표 정보" first>
        <label className="flex flex-col gap-1">
          <span className="font-body text-label-sm text-on-surface-variant">라벨</span>
          <input
            type="text"
            aria-label="화살표 라벨"
            placeholder="예: 예 (통과), 저장"
            value={typeof edge.label === 'string' ? edge.label : ''}
            onChange={(e) => editor.updateEdge(edge.id, { label: e.target.value })}
            className={inputClass}
          />
        </label>
        <div className="flex flex-col gap-1">
          <span className="font-body text-label-sm text-on-surface-variant">연결</span>
          <p
            className="px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-low border border-border-subtle font-body text-body-sm text-on-surface"
            data-testid="edge-route"
          >
            {name(edge.source)} → {name(edge.target)}
          </p>
        </div>
      </Section>

      <DescriptionSection
        label="화살표 설명"
        value={edgeData(edge).description ?? ''}
        placeholder={
          '이 연결이 언제, 왜 일어나는지 적습니다.\n예: 입력값이 모두 올바르면 세션 생성으로 넘어간다.'
        }
        onChange={(v) => editor.updateEdgeStyle(edge.id, { description: v || undefined })}
      />
    </>
  );
}
