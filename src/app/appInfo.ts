declare const __APP_VERSION__: string;

export const APP_NAME = 'FoFloWork';

/** package.json 의 version (vite.config.ts 의 define 으로 주입) */
export const APP_VERSION: string = typeof __APP_VERSION__ === 'string' ? __APP_VERSION__ : '0.0.0';

/** 화면 표시용 버전 문자열 — 예: "v0.0.1" */
export function formatVersion(version: string): string {
  const trimmed = version.trim();
  return trimmed.startsWith('v') ? trimmed : `v${trimmed}`;
}
