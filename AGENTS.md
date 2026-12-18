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

작업을 마치기 전에 `npm run lint`, `npm test`, `npm run build`가 모두 통과해야 한다. 화면 동작을 바꿨으면 `npm run test:e2e`도 실행한다.

## 기술 스택

Vite 8 · React 19 · TypeScript (strict) · Tailwind CSS v4 · Vitest + Testing Library · Playwright.
Phase 1부터 `@xyflow/react`(React Flow v12), Phase 2부터 Zustand·zod·idb-keyval을 추가한다 (A1 §3.1).

## 폴더 구조

```
src/app/         앱 셸, 상단 바, 앱 정보(appInfo.ts)
src/canvas/      (Phase 1) 블록·화살표·눈금자·배경 질감
src/panels/      (Phase 1~) 팔레트, 속성 패널, 순서도 트리, 검증, 청사진 미리보기
src/model/       (Phase 2) 타입, zod 스키마, ID 규칙
src/store/       (Phase 2) Zustand 스토어
src/blueprint/   (Phase 5) 청사진 생성기 — 순수 함수, UI와 분리
src/persistence/ (Phase 2) IndexedDB, 파일 입출력
src/styles/      디자인 토큰 (tokens.css)
tests/unit/      단위 시험      tests/e2e/  E2E 시험
Reference/       디자인 프로토타입 — 수정 금지
```

## 코딩 규칙

- 디자인 기준은 `Reference/flowcad_react_flow.html`. 색·간격·글꼴은 `src/styles/tokens.css`의 토큰 클래스만 쓴다 (예: `bg-light-primary`, `text-title-md`, `px-gutter-md`). 임의 색상 값을 새로 만들지 않는다.
- 화면 문구는 한국어, 코드 식별자·파일명은 영어.
- 컴포넌트는 named export. 순수 로직(변환·검증·생성)은 컴포넌트 밖의 함수로 두고 단위 시험을 붙인다.
- 정적 호스팅 전제: 서버·백엔드·비밀 값을 추가하지 않는다. 경로는 `import.meta.env.BASE_URL` 기준으로 만든다.
- 새 의존성은 A1 §3.1에 있는 것만 추가한다. 다른 것이 필요하면 이유를 A2에 적고 A1을 개정한다.
