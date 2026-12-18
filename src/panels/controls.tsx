import type { ReactNode } from 'react';

/** 패널 안의 구획 (제목 + 내용). first 가 아니면 위에 구분선 */
export function Section({
  title,
  aside,
  first = false,
  children,
}: {
  title: string;
  aside?: ReactNode;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={`flex flex-col gap-gutter-sm ${first ? '' : 'pt-gutter-md border-t border-border-subtle'}`}
    >
      <div className="flex items-center justify-between gap-gutter-sm">
        <h3 className="font-body text-label-lg text-on-surface">{title}</h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** 여러 개 중 하나를 고르는 버튼 묶음 (직교/직선/곡선 등) */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly { id: T; label: string }[];
  value: T | undefined;
  onChange: (id: T) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="grid gap-1 bg-surface-container-low p-1 rounded-sm border border-border-subtle"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(opt.id)}
            className={`py-1 rounded-xs font-body text-label-sm transition-colors ${
              active
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** 입력 칸 공통 모양 */
export const inputClass =
  'w-full px-gutter-sm py-gutter-xs rounded-sm bg-surface-container-low border border-border-subtle font-body text-body-sm text-on-surface outline-none focus:border-primary';
