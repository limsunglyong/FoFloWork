import type { IconName } from './icons';

/** 상단 바 드롭다운 메뉴 구조 (R-006) */

export type MenuItem =
  | {
      type: 'action';
      id: string;
      label: string;
      shortcut?: string;
      icon?: IconName;
      disabled?: boolean;
      onSelect: () => void;
    }
  | {
      /** 켜고 끄는 항목 — 켜져 있으면 ✓ */
      type: 'check';
      id: string;
      label: string;
      shortcut?: string;
      checked: boolean;
      onSelect: () => void;
    }
  | {
      /** 여러 개 중 하나 — 선택된 것에 ● */
      type: 'radio';
      id: string;
      label: string;
      checked: boolean;
      onSelect: () => void;
    }
  | { type: 'separator'; id: string }
  | { type: 'header'; id: string; label: string };

export type Menu = {
  id: string;
  label: string;
  items: MenuItem[];
};

export function isSelectable(item: MenuItem): boolean {
  if (item.type === 'separator' || item.type === 'header') return false;
  return !(item.type === 'action' && item.disabled);
}
