/**
 * 색상 테마 목록과 적용 함수.
 *
 * 새 테마 추가 방법
 *   1) src/styles/themes/<id>.css 를 dahlia.css 를 복사해 만들고, 선택자를 [data-theme='<id>'] 로 바꾼 뒤 값만 수정한다.
 *   2) src/index.css 에 @import 를 추가한다.
 *   3) 아래 THEMES 에 항목을 추가한다.
 *   → tests/unit/themes.test.ts 가 변수 누락·목록 불일치를 검사한다.
 */
export type ThemeId = 'dahlia' | 'classic';

export type ThemeInfo = {
  id: ThemeId;
  name: string;
  description: string;
};

export const THEMES: readonly ThemeInfo[] = [
  {
    id: 'dahlia',
    name: '달리아',
    description: '웜 그레이·모브·슬레이트 블루 바탕에 에메랄드 상단 바',
  },
  {
    id: 'classic',
    name: '클래식',
    description: '프로토타입 원래 색상 (아이보리·틸·샌드)',
  },
];

export const DEFAULT_THEME: ThemeId = 'dahlia';

export function isThemeId(value: unknown): value is ThemeId {
  return THEMES.some((theme) => theme.id === value);
}

/** <html data-theme="..."> 를 바꿔 테마를 적용한다. 모르는 값이면 기본 테마를 쓴다. */
export function applyTheme(
  themeId: unknown,
  root: HTMLElement = document.documentElement,
): ThemeId {
  const id = isThemeId(themeId) ? themeId : DEFAULT_THEME;
  root.dataset.theme = id;
  return id;
}
