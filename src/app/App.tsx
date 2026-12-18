import { TopBar } from './TopBar';

export function App() {
  return (
    <div className="h-full flex flex-col">
      <TopBar projectTitle="새 프로젝트" />
      <main className="flex-1 tex-paper flex items-center justify-center p-gutter-xl">
        <div className="bg-light-surface-container-lowest border border-border-subtle rounded-md px-gutter-xl py-gutter-lg text-center shadow-sm">
          <p className="font-body text-title-md text-light-on-surface">
            순서도 편집기를 준비하고 있습니다.
          </p>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-gutter-xs">
            Phase 1에서 캔버스·블록 팔레트·속성 패널이 추가됩니다.
          </p>
        </div>
      </main>
    </div>
  );
}
