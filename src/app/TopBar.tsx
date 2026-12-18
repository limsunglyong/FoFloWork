import { APP_NAME, APP_VERSION, formatVersion } from './appInfo';

type TopBarProps = {
  projectTitle: string;
};

export function TopBar({ projectTitle }: TopBarProps) {
  return (
    <header className="h-toolbar-h topbar-luminous text-theme-ice border-b border-border-strong px-gutter-md flex items-center justify-between gap-gutter-md z-30 shrink-0">
      <div className="flex items-center gap-gutter-md min-w-0 relative z-10">
        <div className="flex items-center gap-gutter-sm">
          <div
            className="w-7 h-7 rounded-sm bg-theme-teal text-theme-ice flex items-center justify-center shrink-0 border border-theme-ice/40"
            style={{
              boxShadow:
                '0 0 12px rgba(209, 232, 226, 0.38), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
            }}
          >
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              account_tree
            </span>
          </div>
          <h1 className="font-headline text-headline-sm text-theme-ice tracking-tight">
            {APP_NAME}
          </h1>
        </div>
        <div className="h-4 w-px bg-theme-ice/25" />
        <span className="font-body text-title-md text-theme-ice truncate">{projectTitle}</span>
      </div>
      <span
        className="relative z-10 px-gutter-sm py-0.5 rounded-full bg-theme-teal/90 text-theme-ice font-mono text-mono-xs border border-theme-ice/35"
        data-testid="app-version"
      >
        {formatVersion(APP_VERSION)}
      </span>
    </header>
  );
}
