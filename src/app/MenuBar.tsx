import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { AppIcon } from './AppIcon';
import type { IconName } from './icons';
import { isSelectable, type Menu, type MenuItem } from './menuTypes';

/**
 * 상단 바 드롭다운 메뉴 (R-006) — 일반 Windows 앱 방식.
 * - 메뉴 이름을 누르면 펼쳐지고, 펼친 상태에서 다른 메뉴 이름에 마우스를 올리면 그 메뉴로 바뀐다.
 * - ↑↓ 항목 이동, ←→ 옆 메뉴, Enter 실행, Esc·바깥 클릭으로 닫기.
 */
export function MenuBar({ menus }: { menus: Menu[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const focusFirstRef = useRef(false);

  useEffect(() => {
    if (!openId) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [openId]);

  useEffect(() => {
    if (!openId || !focusFirstRef.current) return;
    focusFirstRef.current = false;
    menuItems(rootRef.current, openId)[0]?.focus();
  }, [openId]);

  const open = (id: string, focusFirst = false) => {
    focusFirstRef.current = focusFirst;
    setOpenId(id);
  };

  const close = (returnFocusTo?: string) => {
    setOpenId(null);
    if (returnFocusTo) topButton(rootRef.current, returnFocusTo)?.focus();
  };

  const neighbour = (id: string, step: number) => {
    const i = menus.findIndex((m) => m.id === id);
    return menus[(i + step + menus.length) % menus.length]!.id;
  };

  const onTopKeyDown = (e: KeyboardEvent, id: string) => {
    if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open(id, true);
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      const next = neighbour(id, e.key === 'ArrowRight' ? 1 : -1);
      if (openId) open(next, true);
      else topButton(rootRef.current, next)?.focus();
    } else if (e.key === 'Escape') {
      close(id);
    }
  };

  const onMenuKeyDown = (e: KeyboardEvent, id: string) => {
    const items = menuItems(rootRef.current, id);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    const focus = (n: number) => items[(n + items.length) % items.length]?.focus();
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        focus(i + 1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        focus(i - 1);
        break;
      case 'Home':
        e.preventDefault();
        focus(0);
        break;
      case 'End':
        e.preventDefault();
        focus(items.length - 1);
        break;
      case 'ArrowRight':
      case 'ArrowLeft':
        e.preventDefault();
        open(neighbour(id, e.key === 'ArrowRight' ? 1 : -1), true);
        break;
      case 'Escape':
      case 'Tab':
        close(id);
        break;
    }
  };

  const run = (item: MenuItem) => {
    if (!isSelectable(item) || !('onSelect' in item)) return;
    setOpenId(null);
    item.onSelect();
  };

  return (
    <div ref={rootRef} role="menubar" aria-label="주 메뉴" className="flex items-center gap-0.5">
      {menus.map((menu) => {
        const isOpen = openId === menu.id;
        return (
          <div key={menu.id} className="relative">
            <button
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={isOpen}
              data-menu-top={menu.id}
              onClick={() => (isOpen ? close() : open(menu.id))}
              onMouseEnter={() => openId && !isOpen && open(menu.id)}
              onKeyDown={(e) => onTopKeyDown(e, menu.id)}
              className={`menubar-top h-7 px-2.5 rounded-sm font-body text-label-lg transition-colors ${
                isOpen ? 'is-open' : ''
              }`}
            >
              {menu.label}
            </button>
            {isOpen && (
              <div
                role="menu"
                aria-label={menu.label}
                data-menu={menu.id}
                onKeyDown={(e) => onMenuKeyDown(e, menu.id)}
                className="absolute left-0 top-full mt-1.5 min-w-[236px] py-1 rounded-md bg-surface-container-lowest border border-border-subtle shadow-menu z-50"
              >
                {menu.items.map((item) => (
                  <MenuRow key={item.id} item={item} onRun={run} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function MenuRow({ item, onRun }: { item: MenuItem; onRun: (item: MenuItem) => void }) {
  if (item.type === 'separator') {
    return <div role="separator" className="my-1 h-px bg-border-subtle" />;
  }
  if (item.type === 'header') {
    return (
      <div className="px-3 pt-1.5 pb-0.5 font-body text-label-sm text-on-surface-variant">
        {item.label}
      </div>
    );
  }

  const role =
    item.type === 'check'
      ? 'menuitemcheckbox'
      : item.type === 'radio'
        ? 'menuitemradio'
        : 'menuitem';
  const checked = item.type === 'action' ? undefined : item.checked;
  const disabled = item.type === 'action' && item.disabled;
  const lead: IconName | undefined =
    item.type === 'check'
      ? checked
        ? 'check'
        : undefined
      : item.type === 'radio'
        ? checked
          ? 'radioOn'
          : 'radioOff'
        : item.icon;
  const shortcut = item.type === 'radio' ? undefined : item.shortcut;

  return (
    <button
      type="button"
      role={role}
      aria-checked={checked}
      aria-disabled={disabled || undefined}
      data-menu-item
      tabIndex={-1}
      onClick={() => onRun(item)}
      className={`group w-full flex items-center gap-2.5 px-3 py-1.5 text-left font-body text-body-md outline-none ${
        disabled ? 'text-on-surface-variant/50 cursor-default' : 'menu-row'
      }`}
    >
      {/* 아이콘 칸 — 너비를 고정해 글자 줄을 맞춘다. Lucide SVG 라 잘리지 않는다 (R-014) */}
      <span
        className={`w-4 h-4 flex items-center justify-center shrink-0 ${
          checked ? 'text-accent' : 'text-on-surface-variant'
        } ${disabled ? 'opacity-50' : 'group-hover:text-on-accent group-focus:text-on-accent'}`}
      >
        {lead && <AppIcon name={lead} size={16} strokeWidth={checked ? 2.5 : 2} />}
      </span>
      <span className="flex-1 truncate">{item.label}</span>
      {shortcut && (
        <span
          className={`font-mono text-mono-xs pl-4 ${
            disabled
              ? 'text-on-surface-variant/50'
              : 'text-on-surface-variant group-hover:text-on-accent group-focus:text-on-accent'
          }`}
        >
          {shortcut}
        </span>
      )}
    </button>
  );
}

function menuItems(root: HTMLElement | null, menuId: string): HTMLButtonElement[] {
  if (!root) return [];
  return [
    ...root.querySelectorAll<HTMLButtonElement>(
      `[data-menu="${menuId}"] [data-menu-item]:not([aria-disabled="true"])`,
    ),
  ];
}

function topButton(root: HTMLElement | null, menuId: string): HTMLButtonElement | null {
  return root?.querySelector<HTMLButtonElement>(`[data-menu-top="${menuId}"]`) ?? null;
}
