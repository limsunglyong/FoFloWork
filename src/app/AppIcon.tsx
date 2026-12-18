import type { CSSProperties } from 'react';
import { ICONS, isIconName, type IconName } from './icons';

type AppIconProps = {
  /** icons.ts 의 아이콘 이름. 모르는 이름이면 아무것도 그리지 않는다 */
  name: IconName | string;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
};

/** Lucide 아이콘 — 색은 글자색(currentColor)을 따른다. 장식용이라 화면 낭독기에서는 숨긴다 */
export function AppIcon({ name, size = 16, strokeWidth = 2, className = '', style }: AppIconProps) {
  if (!isIconName(name)) return null;
  const Icon = ICONS[name];
  return (
    <Icon
      size={size}
      strokeWidth={strokeWidth}
      className={`shrink-0 ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}
