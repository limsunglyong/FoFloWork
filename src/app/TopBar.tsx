import type { ReactNode } from 'react';
import { AppIcon } from './AppIcon';
import { APP_NAME, APP_VERSION, formatVersion } from './appInfo';
import { FocustoneLogo } from './FocustoneLogo';

type TopBarProps = {
  projectTitle: string;
  /** 앱 이름 오른쪽의 드롭다운 메뉴 (파일 · 편집 · 삽입 · 보기 · 창) */
  menu?: ReactNode;
};

export function TopBar({ projectTitle, menu }: TopBarProps) {
  return (
    <header className="h-toolbar-h topbar-luminous text-on-topbar px-gutter-md flex items-center justify-between gap-gutter-md z-30 shrink-0">
      <div className="flex items-center gap-gutter-md min-w-0 relative z-10">
        <div className="flex items-center gap-gutter-sm shrink-0">
          <div className="topbar-chip-glow w-7 h-7 rounded-sm bg-topbar-chip text-on-topbar flex items-center justify-center shrink-0 border border-on-topbar/40">
            <AppIcon name="app" size={16} />
          </div>
          <h1 className="font-headline text-headline-sm text-on-topbar tracking-tight">
            {APP_NAME}
          </h1>
        </div>
        {menu && <div className="shrink-0">{menu}</div>}
        <div className="h-4 w-px bg-on-topbar/25 shrink-0" />
        <span className="font-body text-title-md text-on-topbar truncate">{projectTitle}</span>
      </div>
      <div className="flex items-center gap-gutter-md relative z-10 shrink-0">
        <span
          className="px-gutter-sm py-0.5 rounded-full bg-topbar-chip/90 text-on-topbar font-mono text-mono-xs border border-on-topbar/35"
          data-testid="app-version"
        >
          {formatVersion(APP_VERSION)}
        </span>
        <div className="h-4 w-px bg-on-topbar/25" />
        <div data-testid="topbar-logo">
          <FocustoneLogo />
        </div>
      </div>
    </header>
  );
}
