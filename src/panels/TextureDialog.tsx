import { useEffect } from 'react';
import { AppIcon } from '../app/AppIcon';
import { MIN_TEXTURE_OPACITY } from '../canvas/texture';
import { TEXTURES } from '../canvas/textureCatalog';

type TextureDialogProps = {
  texture: string | null;
  opacity: number;
  onSelect: (id: string | null) => void;
  onOpacityChange: (value: number) => void;
  /** 격자 표시 — 보기 › 격자와 같은 설정 */
  showGrid: boolean;
  onToggleGrid: () => void;
  onClose: () => void;
};

/**
 * 배경 질감 선택 창 (보기 › 배경 질감…, R-020).
 * 고르면 캔버스에 바로 반영되고 창은 열린 채로 남아 불투명도를 맞춰 볼 수 있다. Esc·닫기로 닫는다.
 */
export function TextureDialog({
  texture,
  opacity,
  onSelect,
  onOpacityChange,
  showGrid,
  onToggleGrid,
  onClose,
}: TextureDialogProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const percent = Math.round(opacity * 100);

  return (
    <section
      role="dialog"
      aria-label="배경 질감"
      className="fixed left-1/2 top-20 -translate-x-1/2 z-50 w-[468px] max-w-[calc(100vw-32px)] rounded-md bg-surface-container-lowest border border-border-subtle shadow-menu flex flex-col"
    >
      <div className="px-panel-pad h-11 border-b border-border-subtle flex items-center gap-gutter-sm bg-surface-container-low rounded-t-md">
        <AppIcon name="texture" size={17} className="text-accent" />
        <h2 className="font-body text-title-md text-on-surface flex-1">배경 질감</h2>
        <button
          type="button"
          aria-label="배경 질감 창 닫기"
          title="닫기 (Esc)"
          onClick={onClose}
          className="w-6 h-6 rounded-xs flex items-center justify-center text-on-surface-variant hover:bg-primary-container hover:text-on-surface"
        >
          <AppIcon name="close" size={16} />
        </button>
      </div>

      <div
        role="radiogroup"
        aria-label="질감 목록"
        className="p-panel-pad grid grid-cols-4 gap-gutter-sm max-h-[360px] overflow-y-auto"
      >
        <TextureCard label="없음" active={texture === null} onClick={() => onSelect(null)}>
          <div className="w-full h-full bg-canvas-bg flex items-center justify-center text-on-surface-variant">
            <AppIcon name="none" size={28} strokeWidth={1.5} />
          </div>
        </TextureCard>
        {TEXTURES.map((t) => (
          <TextureCard
            key={t.id}
            label={t.label}
            active={texture === t.id}
            onClick={() => onSelect(t.id)}
            testId={`texture-${t.id}`}
          >
            <img
              src={t.url}
              alt=""
              loading="lazy"
              decoding="async"
              draggable={false}
              className="w-full h-full object-cover"
            />
          </TextureCard>
        ))}
      </div>

      <div className="px-panel-pad py-gutter-sm border-t border-border-subtle flex flex-col gap-1">
        <label
          htmlFor="texture-opacity"
          className="flex items-center justify-between font-body text-label-sm text-on-surface-variant"
        >
          <span>불투명도 (Opacity)</span>
          <span className="font-mono text-mono-xs" data-testid="texture-opacity-value">
            {percent}%
          </span>
        </label>
        <input
          id="texture-opacity"
          type="range"
          min={Math.round(MIN_TEXTURE_OPACITY * 100)}
          max={100}
          step={5}
          value={percent}
          disabled={texture === null}
          onChange={(e) => onOpacityChange(Number(e.target.value) / 100)}
          className="w-full accent-accent disabled:opacity-40"
        />
        {texture === null && (
          <p className="font-body text-body-sm text-on-surface-variant">
            질감을 고르면 진하기를 조절할 수 있습니다.
          </p>
        )}
      </div>

      <div className="px-panel-pad py-gutter-sm border-t border-border-subtle">
        <label className="flex items-center gap-gutter-sm font-body text-label-lg text-on-surface cursor-pointer select-none">
          <input
            type="checkbox"
            checked={showGrid}
            onChange={onToggleGrid}
            className="w-4 h-4 accent-accent cursor-pointer"
          />
          <span>격자 표시</span>
          <span className="font-body text-body-sm text-on-surface-variant">
            (보기 › 격자와 같음)
          </span>
        </label>
      </div>

      <div className="px-panel-pad py-gutter-sm border-t border-border-subtle flex justify-end">
        <button
          type="button"
          onClick={onClose}
          className="h-8 px-gutter-md rounded-sm bg-accent text-on-accent font-body text-label-lg hover:bg-accent/90"
        >
          닫기
        </button>
      </div>
    </section>
  );
}

function TextureCard({
  label,
  active,
  onClick,
  testId,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  testId?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      aria-label={label}
      data-testid={testId}
      onClick={onClick}
      className={`flex flex-col items-center gap-1 p-1 rounded-sm border transition-colors ${
        active
          ? 'border-accent bg-accent/10'
          : 'border-transparent hover:border-border-strong hover:bg-surface-container-low'
      }`}
    >
      <div
        className={`w-24 h-24 rounded-xs overflow-hidden border ${
          active ? 'border-accent' : 'border-border-subtle'
        }`}
      >
        {children}
      </div>
      <span className={`font-body text-label-sm ${active ? 'text-accent' : 'text-on-surface'}`}>
        {label}
      </span>
    </button>
  );
}
