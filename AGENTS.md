# AGENTS.md — FoFloWork 작업 지침 (AI 코딩 에이전트용)

FoFloWork는 순서도를 그려 **AI 개발 청사진(Markdown 패키지)**을 만드는 정적 웹 앱이다. GitHub Pages(`https://limsunglyong.github.io/FoFloWork/`)로 배포한다.

## 작업 시작 전에 읽을 것

1. `Docs/A2.개발보고서.md` 맨 위 **현재 상태** — 현재 버전, 진행 중 Phase, 다음 작업 카드
2. `Docs/A1.개발계획서.md` — 목표, 청사진 형식(§2), 기술 스택(§3), Phase별 작업 카드(§4)
3. 진행 중인 수정 요청이 있으면 `Docs/A4.수정및디버깅.md`

## 문서 순환 규칙 (필수)

A1(계획) → 개발 → **A2**(개발 보고) → **A3**(시험) → **A4**(수정·디버깅). 각 문서 맨 위의 `*지침*`을 따른다.

- 작업 카드 ID(`T-1.2`), 요청 ID(`R-001`), 시험번호를 문서 사이에서 그대로 참조한다.
- 버전: `vMAJOR.MINOR.PATCH`. Phase 완료 = MINOR, 수정 = PATCH. 버전을 올릴 때 `package.json`의 `version`도 함께 바꾼다 (화면 표시 버전은 여기서 읽는다).
- `Docs/A1~A4`는 FoFloWork 자체 개발 문서다. 앱이 생성하는 청사진에 이 내용을 넣지 않는다.

## 명령어

```powershell
npm install          # 의존성 설치
npm run dev          # 개발 서버 → http://localhost:5173/FoFloWork/
npm run lint         # ESLint
npm run format       # Prettier
npm test             # 단위 시험 (Vitest, tests/unit)
npm run test:e2e     # E2E 시험 (Playwright, tests/e2e — 빌드 후 /FoFloWork/ 경로에서 실행)
npm run build        # 타입 검사 + 배포용 빌드 → dist/
```

단위 시험은 `npx vitest`가 아니라 `npm test`로 실행한다 (Windows에서 작업 폴더가 `d:\…`처럼 소문자 드라이브면 Vitest가 전부 "no tests"로 실패 — `scripts/run-vitest.mjs`가 이를 막는다).

작업을 마치기 전에 `npm run lint`, `npm test`, `npm run build`가 모두 통과해야 한다. 화면 동작을 바꿨으면 `npm run test:e2e`도 실행한다.

## 개발·시험·배포 정책 (로컬 우선)

- **개발과 시험은 로컬 환경에서 검증한다.** 위 명령이 모두 통과하면 완료로 본다. A3 수동 시험도 로컬 주소(`http://localhost:5173/FoFloWork/`)로 안내한다.
- **GitHub Pages 배포는 사용자가 요청할 때만 한다.** `main`에 push해도 배포되지 않는다 (`.github/workflows/ci.yml`은 lint·단위 시험·빌드만 실행).
- 배포 요청을 받으면: 로컬에서 lint·test·test:e2e·build 모두 통과 확인 → 커밋 → `git tag vX.Y.Z`(현재 `package.json` 버전) → `git push origin main vX.Y.Z` → `.github/workflows/deploy.yml`이 배포. 수동 실행(Actions 탭 › Run workflow)도 가능.
- 커밋·push·태그는 사용자가 요청할 때만 한다.

## 기술 스택

Vite 8 · React 19 · TypeScript (strict) · Tailwind CSS v4 · Vitest + Testing Library · Playwright.
Phase 1부터 `@xyflow/react`(React Flow v13)·`lucide-react`(아이콘), Phase 2부터 Zustand·zod·idb-keyval을 추가한다 (A1 §3.1).

## 폴더 구조

```
src/app/         앱 셸, 상단 바, 앱 정보(appInfo.ts)
src/canvas/      (Phase 1) 블록·화살표·눈금자·배경 질감
src/panels/      (Phase 1~) 팔레트, 속성 패널, 순서도 트리, 검증, 청사진 미리보기
src/model/       (Phase 2) 타입, zod 스키마, ID 규칙
src/store/       편집 기록(히스토리·실행 취소)·스냅숏 순수 함수 (v0.1.1~). Phase 2부터 Zustand 스토어
src/blueprint/   (Phase 5) 청사진 생성기 — 순수 함수, UI와 분리
src/persistence/ (Phase 2) IndexedDB, 파일 입출력
src/styles/      디자인 토큰(tokens.css), 색상 테마(themes/*.css, themes.ts)
tests/unit/      단위 시험      tests/e2e/  E2E 시험
Reference/       디자인 프로토타입 — 수정 금지
Logos/           로고 원본 파일 — 앱은 src/app/FocustoneLogo.tsx 로 다시 그려 사용
materials/       배경 질감 원본 그림 — 파일을 넣으면 자동으로 질감 목록에 추가 (src/canvas/textureCatalog.ts, 이름 규칙 `<종류>-<번호>`)
```

## 코딩 규칙

- 레이아웃·형태의 기준은 `Reference/flowcad_react_flow.html`, 색상은 현재 테마(기본 `dahlia`)를 따른다.
- **색상은 하드코딩하지 않는다.** 색상 구조는 3단계다.
  1. 테마 파일 `src/styles/themes/<id>.css` — 실제 색상 값(`--fo-*` 변수). hex 값은 여기에만 쓴다.
  2. 의미 토큰 `src/styles/tokens.css` — `bg-surface`, `text-on-surface`, `bg-primary`, `bg-accent`, `border-border-subtle`, `bg-swatch-emerald` 같은 Tailwind 클래스를 `--fo-*`에 연결.
  3. 컴포넌트 — 의미 토큰 클래스만 사용. 투명도는 `bg-primary/20` 또는 CSS의 `color-mix(in srgb, var(--fo-…) NN%, transparent)`.
- **아이콘은 모두 Lucide React**(`lucide-react`)를 쓴다. `src/app/icons.ts`에 이름을 등록하고 `<AppIcon name="…" />`로 그린다. 아이콘 글꼴(Material Symbols 등)은 쓰지 않는다. 새 아이콘은 https://lucide.dev/icons 에서 고른다.
- **편집 위치 구분**: 블록·화살표의 모양(색·선 두께·경로·점선 등)과 복제·삭제는 캔버스 도구 막대(`src/canvas/StyleToolbar.tsx`)에, 앱에서의 기능·설명(청사진에 들어갈 내용)은 속성 패널(`src/panels/Inspector.tsx`)에 둔다 (A4 `R-023`·`R-024`).
- 프로토타입의 `light-*`·`theme-*` 클래스 이름은 쓰지 않는다 (`bg-light-primary` → `bg-primary`). Tailwind 기본 색상(`bg-emerald-500` 등)도 쓰지 않는다.
- 새 색상이 필요하면 **모든 테마 파일**에 같은 `--fo-*` 변수를 추가하고 `tokens.css`에 연결한다. `tests/unit/themes.test.ts`가 변수 누락과 하드코딩을 검사한다.
- 새 테마 추가 방법은 `src/styles/themes.ts` 상단 주석을 따른다.
- 간격·글꼴·글자 크기는 토큰 클래스를 쓴다 (예: `text-title-md`, `px-gutter-md`).
- 화면 문구는 한국어, 코드 식별자·파일명은 영어.
- 컴포넌트는 named export. 순수 로직(변환·검증·생성)은 컴포넌트 밖의 함수로 두고 단위 시험을 붙인다.
- 정적 호스팅 전제: 서버·백엔드·비밀 값을 추가하지 않는다. 경로는 `import.meta.env.BASE_URL` 기준으로 만든다.
- 새 의존성은 A1 §3.1에 있는 것만 추가한다. 다른 것이 필요하면 이유를 A2에 적고 A1을 개정한다.
