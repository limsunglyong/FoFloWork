import { expect, test, type Locator, type Page } from '@playwright/test';

const nodes = (page: Page) => page.locator('.react-flow__node');
const node = (page: Page, id: string) => page.locator(`.react-flow__node[data-id="${id}"]`);
const edges = (page: Page) => page.locator('.react-flow__edge');
const edge = (page: Page, id: string) => page.locator(`.react-flow__edge[data-id="${id}"]`);
const inspector = (page: Page) => page.getByRole('complementary', { name: '속성 패널' });
const historyPanel = (page: Page) => page.getByRole('complementary', { name: '히스토리' });

/** 상단 바 메뉴를 펼친다 */
async function openMenu(page: Page, name: string): Promise<Locator> {
  await page
    .getByRole('menubar', { name: '주 메뉴' })
    .getByRole('menuitem', { name, exact: true })
    .click();
  const menu = page.getByRole('menu', { name });
  await expect(menu).toBeVisible();
  return menu;
}

/** 블록의 포트(top/bottom/left/right)를 끌어 다른 블록의 포트에 놓는다 */
async function connect(page: Page, from: [string, string], to: [string, string]) {
  const a = await node(page, from[0]).locator(`.react-flow__handle-${from[1]}`).boundingBox();
  const b = await node(page, to[0]).locator(`.react-flow__handle-${to[1]}`).boundingBox();
  if (!a || !b) throw new Error('포트 위치를 찾지 못함');
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 });
  await page.mouse.up();
}

/** 가로로 긴 화살표 e3-4(조건 분기 → 오류 처리)의 가운데를 클릭 */
async function selectEdge34(page: Page) {
  const box = await edge(page, 'e3-4').locator('.react-flow__edge-interaction').boundingBox();
  if (!box) throw new Error('화살표 위치를 찾지 못함');
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
}

/** 캔버스 빈 곳 클릭 (선택 해제) */
async function clickPane(page: Page) {
  const box = await page.getByTestId('flow-canvas').boundingBox();
  if (!box) throw new Error('캔버스를 찾지 못함');
  await page.mouse.click(box.x + box.width - 120, box.y + 60);
}

const mod = process.platform === 'darwin' ? 'Meta' : 'Control';

/** 캔버스 도구 막대 (R-023) */
const blockTools = (page: Page) => page.getByRole('toolbar', { name: '블록 도구' });
const edgeTools = (page: Page) => page.getByRole('toolbar', { name: '화살표 도구' });

/** 도구 막대의 펼침 단추(색상·두께·경로)를 열고 항목을 고른다 */
async function pick(tools: Locator, button: RegExp, option: string) {
  await tools.getByRole('button', { name: button }).click();
  await tools.getByRole('menu').getByRole('menuitemradio', { name: option, exact: true }).click();
  await expect(tools.getByRole('menu')).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  await page.goto('./');
  await expect(nodes(page)).toHaveCount(7);
  await expect(edges(page)).toHaveCount(6); // 화살표는 블록 크기 측정 뒤에 그려진다
  expect(errors).toEqual([]);
});

test('T-1.1 3단 레이아웃: 팔레트 · 캔버스 · 속성 패널, 눈금자와 미니맵', async ({ page }) => {
  await expect(page.getByRole('complementary', { name: '블록 팔레트' })).toBeVisible();
  await expect(page.getByTestId('flow-canvas')).toBeVisible();
  await expect(inspector(page)).toBeVisible();
  await expect(page.getByTestId('ruler-horizontal')).toBeVisible();
  await expect(page.getByTestId('ruler-vertical')).toBeVisible();
  await expect(page.locator('.react-flow__minimap')).toBeVisible();
  await expect(page.getByTestId('inspector-title')).toHaveText('선택된 항목 없음');
});

test('R-006 상단 바 드롭다운 메뉴 — 체크 표시, 마우스로 옆 메뉴 이동, Esc·바깥 클릭으로 닫기', async ({
  page,
}) => {
  const view = await openMenu(page, '보기');
  await expect(view.getByRole('menuitemcheckbox', { name: '눈금자' })).toHaveAttribute(
    'aria-checked',
    'true',
  );
  await expect(view.getByRole('menuitemcheckbox', { name: '격자', exact: true })).toHaveAttribute(
    'aria-checked',
    'true',
  );

  // 펼친 상태에서 다른 메뉴 이름에 마우스를 올리면 그 메뉴로 바뀐다
  await page.getByRole('menubar').getByRole('menuitem', { name: '편집', exact: true }).hover();
  await expect(page.getByRole('menu', { name: '편집' })).toBeVisible();
  await expect(page.getByRole('menu', { name: '보기' })).toHaveCount(0);

  await page.keyboard.press('Escape');
  await expect(page.getByRole('menu')).toHaveCount(0);

  await openMenu(page, '삽입');
  await clickPane(page);
  await expect(page.getByRole('menu')).toHaveCount(0);
});

test('T-1.2 팔레트·삽입 메뉴 — 블록이 캔버스 가운데에 추가되고 선택된다', async ({ page }) => {
  await expect(page.locator('[data-testid^="palette-"]')).toHaveCount(11);
  await page.getByTestId('palette-database').click();
  await expect(nodes(page)).toHaveCount(8);
  await expect(node(page, 'n8')).toContainText('새 저장소');
  await expect(page.getByTestId('inspector-title')).toHaveText('새 저장소');

  const insert = await openMenu(page, '삽입');
  await expect(insert.getByRole('menuitem')).toHaveCount(11);
  await insert.getByRole('menuitem', { name: '프로세스' }).click();
  await expect(node(page, 'n9')).toContainText('새 프로세스');
});

test('T-1.5 / R-024 속성 패널 — 이름·부제·배지·설명 (모양 편집은 없음)', async ({ page }) => {
  await node(page, 'n5').click();
  await expect(page.getByTestId('inspector-title')).toHaveText('세션 생성');

  await inspector(page).getByLabel('블록 이름').fill('토큰 발급');
  await expect(node(page, 'n5')).toContainText('토큰 발급');
  await inspector(page).getByLabel('블록 부제').fill('JWT');
  await expect(node(page, 'n5')).toContainText('JWT');

  // 속성 패널에는 색상·삭제 같은 모양·편집 단추가 없다 (캔버스 도구 막대로 이동)
  await expect(inspector(page).getByRole('button', { name: '크림슨' })).toHaveCount(0);
  await expect(inspector(page).getByRole('button', { name: '블록 삭제' })).toHaveCount(0);
  await expect(inspector(page).getByText('화살표 경로')).toHaveCount(0);

  // 긴 설명 — 여러 줄, 글자 수 표시
  const desc = inspector(page).getByLabel('블록 설명');
  const text =
    '로그인에 성공하면 세션을 만든다.\n유효 시간 24시간, 만료되면 로그인 화면으로 보낸다.';
  await desc.fill(text);
  await expect(desc).toHaveValue(text);
  await expect(inspector(page)).toContainText(`${text.length}자`);

  // 다른 블록을 골랐다 돌아와도 설명이 남아 있다
  await node(page, 'n6').click();
  await expect(inspector(page).getByLabel('블록 설명')).toHaveValue('');
  await inspector(page).getByRole('radio', { name: '로컬 파일' }).click();
  await expect(node(page, 'n6')).toContainText('FILE');
  await node(page, 'n5').click();
  await expect(inspector(page).getByLabel('블록 설명')).toHaveValue(text);

  // 설명 입력은 히스토리 한 칸 — 실행 취소 두 번(배지 변경 → 설명 수정)이면 비워진다
  await clickPane(page);
  await page.keyboard.press(`${mod}+z`);
  await expect(node(page, 'n6')).not.toContainText('FILE');
  await page.keyboard.press(`${mod}+z`);
  await node(page, 'n5').click();
  await expect(inspector(page).getByLabel('블록 설명')).toHaveValue('');
});

test('R-008 예외 블록의 색을 바꿔도 모양(옅은 색 바탕)은 그대로이고 색조만 바뀐다', async ({
  page,
}) => {
  const alertBox = node(page, 'n4').locator('> div').first();
  const processBox = node(page, 'n5').locator('> div').first();
  const bg = (l: Locator) => l.evaluate((el) => getComputedStyle(el).backgroundColor);
  const plain = await bg(processBox);
  const before = await bg(alertBox);
  expect(before).not.toBe(plain);

  await node(page, 'n4').click();
  await pick(blockTools(page), /블록 색상/, '틸');
  const after = await bg(alertBox);
  expect(after).not.toBe(plain); // 여전히 옅은 색 바탕
  expect(after).not.toBe(before); // 색조는 바뀜
  const border = await alertBox.evaluate((el) => getComputedStyle(el).borderTopWidth);
  expect(border).toBe('2px');
});

test('T-1.3 / R-023 화살표 편집 — 라벨·설명은 속성 패널, 모양은 도구 막대', async ({ page }) => {
  await selectEdge34(page);
  await expect(inspector(page).getByText('화살표 (Edge)')).toBeVisible();
  await expect(inspector(page).getByTestId('edge-route')).toHaveText(
    '입력값 유효? → 오류 메시지 표시',
  );

  await inspector(page).getByLabel('화살표 라벨').fill('시작');
  await expect(edge(page, 'e3-4')).toContainText('시작');
  await inspector(page).getByLabel('화살표 설명').fill('형식이 틀리면 오류 안내로 간다.');
  await expect(inspector(page).getByLabel('화살표 설명')).toHaveValue(
    '형식이 틀리면 오류 안내로 간다.',
  );

  const tools = edgeTools(page);
  await expect(tools).toBeVisible();
  const path = edge(page, 'e3-4').locator('.react-flow__edge-path');

  const dashed = tools.getByRole('button', { name: '점선' });
  await dashed.click();
  await expect(dashed).toHaveAttribute('aria-pressed', 'true');
  await expect(path).toHaveAttribute('style', /stroke-dasharray: 5(px)?,? 4/);

  await pick(tools, /화살표 색상/, '틸');
  await expect(path).toHaveAttribute('marker-end', /fo-arrow-teal/);

  // 두께: 굵게 = 2.75 + 선택 0.75
  await pick(tools, /화살표 두께/, '굵게');
  await expect(path).toHaveAttribute('style', /stroke-width: 3\.5/);

  await pick(tools, /화살표 경로/, '직선');
  await expect(path).toHaveAttribute('d', /^M[\d.\s,-]+L[\d.\s,-]+$/);

  const anim = tools.getByRole('button', { name: '흐름 애니메이션' });
  await anim.click();
  await expect(anim).toHaveAttribute('aria-pressed', 'true');
  await expect(edge(page, 'e3-4')).toHaveClass(/animated/);

  await tools.getByRole('button', { name: '화살표 삭제' }).click();
  await expect(edges(page)).toHaveCount(5);
  await expect(edgeTools(page)).toHaveCount(0);
});

test('R-023 화살표 경로 — 모든 화살표에 적용', async ({ page }) => {
  await selectEdge34(page);
  const tools = edgeTools(page);
  await pick(tools, /화살표 경로/, '곡선');
  await tools.getByRole('button', { name: /화살표 경로/ }).click();
  await tools.getByRole('menuitem', { name: '모든 화살표에 적용' }).click();
  const ds = await page
    .locator('.react-flow__edge-path')
    .evaluateAll((els) => els.map((e) => e.getAttribute('d') ?? ''));
  expect(ds.length).toBe(6);
  expect(ds.every((d) => d.includes('C'))).toBe(true); // 모두 곡선(베지어)
});

test('R-009 선택한 화살표는 빛 번짐과 굵은 선으로 표시된다', async ({ page }) => {
  await expect(page.locator('path.fo-edge-halo')).toHaveCount(0);
  await selectEdge34(page);
  await expect(edge(page, 'e3-4').locator('path.fo-edge-halo')).toHaveCount(1);
  await expect(edge(page, 'e3-4').locator('.react-flow__edge-path')).toHaveAttribute(
    'style',
    /stroke-width: 2\.5/,
  );
  await clickPane(page);
  await expect(page.locator('path.fo-edge-halo')).toHaveCount(0);
});

test('T-1.3 포트를 끌어 두 블록을 이으면 화살표가 생긴다', async ({ page }) => {
  await connect(page, ['n4', 'bottom'], ['n6', 'top']);
  await expect(edges(page)).toHaveCount(7);
});

test('R-010 블록 옆면끼리(왼쪽 ↔ 왼쪽, 오른쪽 ↔ 오른쪽)도 이을 수 있다', async ({ page }) => {
  await connect(page, ['n4', 'left'], ['n6', 'left']);
  await expect(edges(page)).toHaveCount(7);
  // 끌기 시작한 블록 → 놓은 블록 방향
  await expect(page.getByRole('group', { name: /from n4 to n6/i })).toHaveCount(1);
  await connect(page, ['n2', 'right'], ['n4', 'right']);
  await expect(edges(page)).toHaveCount(8);
  await connect(page, ['n7', 'top'], ['n6', 'bottom']);
  await expect(edges(page)).toHaveCount(9);
});

test('R-023 블록 도구 막대 — 색상·테두리 두께·복제·설명 편집·삭제', async ({ page }) => {
  // 선택하기 전에는 도구 막대가 없다
  await expect(blockTools(page)).toHaveCount(0);
  await node(page, 'n5').click();
  const tools = blockTools(page);
  await expect(tools).toBeVisible();

  // 도구 막대는 블록 위쪽, 오른쪽 끝에 맞춘다
  const nb = (await node(page, 'n5').boundingBox())!;
  const tb = (await tools.boundingBox())!;
  expect(tb.y + tb.height).toBeLessThanOrEqual(nb.y);
  expect(Math.abs(tb.x + tb.width - (nb.x + nb.width))).toBeLessThan(2);

  const box = node(page, 'n5').locator('> div').first();
  const css = (prop: 'borderTopColor' | 'borderTopWidth') =>
    box.evaluate((el, p) => getComputedStyle(el)[p], prop);
  const indigo = await css('borderTopColor');
  await pick(tools, /블록 색상/, '크림슨');
  expect(await css('borderTopColor')).not.toBe(indigo);
  await expect(tools.getByRole('button', { name: '블록 색상: 크림슨' })).toBeVisible();

  await pick(tools, /테두리 두께/, '굵게');
  expect(await css('borderTopWidth')).toBe('3px');
  await pick(tools, /테두리 두께/, '얇게');
  expect(await css('borderTopWidth')).toBe('1px');

  // SVG 모양 블록도 두께가 바뀐다
  await node(page, 'n3').click();
  await pick(blockTools(page), /테두리 두께/, '굵게');
  await expect(node(page, 'n3').locator('polygon')).toHaveCSS('stroke-width', '3px');

  // 복제 — 내용이 같은 새 블록이 오른쪽 아래 40px 에 생기고 선택된다
  await node(page, 'n5').click();
  await blockTools(page).getByRole('button', { name: '블록 복제' }).click();
  await expect(nodes(page)).toHaveCount(8);
  await expect(node(page, 'n8')).toContainText('세션 생성');
  const copy = (await node(page, 'n8').boundingBox())!;
  const orig = (await node(page, 'n5').boundingBox())!;
  expect(Math.round(copy.x - orig.x)).toBe(40);
  expect(Math.round(copy.y - orig.y)).toBe(40);
  await expect(page.getByTestId('inspector-title')).toHaveText('세션 생성');
  await expect(inspector(page)).toContainText('n8');

  // 연필 — 속성 패널의 설명 칸으로 이동
  await blockTools(page)
    .getByRole('button', { name: /설명 편집/ })
    .click();
  await expect(inspector(page).getByLabel('블록 설명')).toBeFocused();

  // 삭제
  await node(page, 'n7').click();
  await blockTools(page).getByRole('button', { name: '블록 삭제' }).click();
  await expect(nodes(page)).toHaveCount(7);
  await expect(node(page, 'n7')).toHaveCount(0);

  // 실행 취소로 하나씩 되돌아간다 (삭제 → 복제)
  await clickPane(page);
  await page.keyboard.press(`${mod}+z`);
  await expect(node(page, 'n7')).toHaveCount(1);
  await page.keyboard.press(`${mod}+z`);
  await expect(node(page, 'n8')).toHaveCount(0);
});

test('R-023 도구 막대 펼침 목록은 바깥 클릭·Esc 로 닫히고, 확대해도 크기가 같다', async ({
  page,
}) => {
  await node(page, 'n5').click();
  const tools = blockTools(page);
  await tools.getByRole('button', { name: /블록 색상/ }).click();
  await expect(tools.getByRole('menu')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(tools.getByRole('menu')).toHaveCount(0);
  await expect(tools).toBeVisible(); // Esc 는 목록만 닫고 블록 선택은 그대로
  await tools.getByRole('button', { name: /테두리 두께/ }).click();
  await expect(tools.getByRole('menu')).toBeVisible();
  await inspector(page).getByLabel('블록 이름').click();
  await expect(tools.getByRole('menu')).toHaveCount(0);

  const before = (await tools.boundingBox())!;
  await clickPane(page);
  await page.keyboard.press(`${mod}+Equal`);
  await page.waitForTimeout(400);
  await node(page, 'n5').click();
  const after = (await blockTools(page).boundingBox())!;
  expect(Math.abs(after.width - before.width)).toBeLessThan(1);
  expect(Math.abs(after.height - before.height)).toBeLessThan(1);
});

test('Delete 키로 선택한 블록을 지운다', async ({ page }) => {
  await node(page, 'n7').click();
  await page.keyboard.press('Delete');
  await expect(nodes(page)).toHaveCount(6);
});

test('R-007 실행 취소·다시 실행 — 단축키와 편집 메뉴 (추가·이동·이름 변경·삭제)', async ({
  page,
}) => {
  // 처음에는 되돌릴 작업이 없다 — 이름 없이 '실행 취소'만, 사용 불가
  const editMenu = await openMenu(page, '편집');
  await expect(editMenu.getByRole('menuitem', { name: /^실행 취소/ })).toBeDisabled();
  await expect(editMenu).not.toContainText('처음 상태');
  await page.keyboard.press('Escape');

  // 추가
  await page.getByTestId('palette-process').click();
  await expect(nodes(page)).toHaveCount(8);
  await page.keyboard.press(`${mod}+z`);
  await expect(nodes(page)).toHaveCount(7);
  await page.keyboard.press(`${mod}+y`);
  await expect(nodes(page)).toHaveCount(8);

  // 이동
  const start = await node(page, 'n7').boundingBox();
  if (!start) throw new Error('블록 위치를 찾지 못함');
  await page.mouse.move(start.x + 30, start.y + 20);
  await page.mouse.down();
  await page.mouse.move(start.x + 190, start.y + 20, { steps: 10 });
  await page.mouse.up();
  const moved = await node(page, 'n7').boundingBox();
  expect(moved!.x - start.x).toBeGreaterThan(100);
  await page.keyboard.press(`${mod}+z`);
  await expect.poll(async () => (await node(page, 'n7').boundingBox())!.x).toBeCloseTo(start.x, 0);

  // 이름 변경 → 편집 메뉴로 실행 취소
  await node(page, 'n5').click();
  await inspector(page).getByLabel('블록 이름').fill('토큰 발급');
  await expect(node(page, 'n5')).toContainText('토큰 발급');
  const edit = await openMenu(page, '편집');
  await edit.getByRole('menuitem', { name: /실행 취소: 이름 변경/ }).click();
  await expect(node(page, 'n5')).toContainText('세션 생성');

  // 삭제
  await node(page, 'n6').click();
  await page.keyboard.press('Delete');
  await expect(nodes(page)).toHaveCount(7);
  await page.keyboard.press(`${mod}+z`);
  await expect(nodes(page)).toHaveCount(8);
  await expect(edges(page)).toHaveCount(6); // 이어진 화살표도 돌아온다
});

test('R-007 히스토리 창 — 창 메뉴로 열기, 타임머신 이동, 책갈피로 접기·펼치기', async ({
  page,
}) => {
  await expect(historyPanel(page)).toHaveCount(0);
  const win = await openMenu(page, '창');
  await win.getByRole('menuitemcheckbox', { name: /히스토리/ }).click();
  await expect(historyPanel(page)).toBeVisible();
  await expect(page.getByTestId('history-count')).toHaveText('1 / 1');

  // 속성 패널 바로 왼쪽에 열린다
  const hp = await historyPanel(page).boundingBox();
  const ip = await inspector(page).boundingBox();
  expect(Math.abs(hp!.x + hp!.width - ip!.x)).toBeLessThan(2);

  await page.getByTestId('palette-process').click();
  await page.getByTestId('palette-database').click();
  await expect(page.getByTestId('history-count')).toHaveText('3 / 3');
  await expect(nodes(page)).toHaveCount(9);

  // 타임머신: 처음 상태로
  await historyPanel(page)
    .getByRole('button', { name: /처음 상태/ })
    .click();
  await expect(nodes(page)).toHaveCount(7);
  await expect(page.getByTestId('history-count')).toHaveText('1 / 3');
  // 마지막 시점으로 다시
  await historyPanel(page)
    .getByRole('button', { name: /블록 추가 · 새 저장소/ })
    .click();
  await expect(nodes(page)).toHaveCount(9);
  // 시간 막대로 한 칸 앞
  await historyPanel(page).getByLabel('작업 시점').fill('1');
  await expect(nodes(page)).toHaveCount(8);
  // 과거 시점에서 새 작업 → 이후 기록은 사라진다
  await page.getByTestId('palette-alert').click();
  await expect(page.getByTestId('history-count')).toHaveText('3 / 3');

  // 접기 → 속성 패널 옆 책갈피 → 펼치기
  await historyPanel(page).getByRole('button', { name: '히스토리 접기' }).click();
  await expect(historyPanel(page)).toHaveCount(0);
  const tab = page.getByRole('button', { name: '히스토리 펼치기' });
  await expect(tab).toBeVisible();
  const tb = await tab.boundingBox();
  const ip2 = await inspector(page).boundingBox();
  expect(Math.abs(tb!.x + tb!.width - ip2!.x)).toBeLessThan(2);
  await tab.click();
  await expect(historyPanel(page)).toBeVisible();

  // 닫기 → 창 메뉴 체크 해제
  await historyPanel(page).getByRole('button', { name: '히스토리 닫기' }).click();
  await expect(historyPanel(page)).toHaveCount(0);
  await expect(tab).toHaveCount(0);
  const win2 = await openMenu(page, '창');
  await expect(win2.getByRole('menuitemcheckbox', { name: /히스토리/ })).toHaveAttribute(
    'aria-checked',
    'false',
  );
});

test('T-1.4 / R-013 보기 메뉴 — 눈금자를 껐다 켜도 눈금이 정상, 격자 끄기', async ({ page }) => {
  const labels = page.getByTestId('ruler-horizontal').locator('text');
  const before = await labels.count();
  expect(before).toBeGreaterThan(5);

  await (await openMenu(page, '보기')).getByRole('menuitemcheckbox', { name: '눈금자' }).click();
  await expect(page.getByTestId('ruler-horizontal')).toHaveCount(0);
  await (await openMenu(page, '보기')).getByRole('menuitemcheckbox', { name: '눈금자' }).click();
  await expect(page.getByTestId('ruler-horizontal')).toBeVisible();
  await expect.poll(() => labels.count()).toBe(before);
  expect(await page.getByTestId('ruler-vertical').locator('text').count()).toBeGreaterThan(3);

  await (
    await openMenu(page, '보기')
  )
    .getByRole('menuitemcheckbox', { name: '격자', exact: true })
    .click();
  await expect(page.locator('.react-flow__background')).toHaveCount(0);
});

test('R-019 격자는 질감과 따로 — 끄면 어떤 질감에서도 선이 남지 않는다', async ({ page }) => {
  const canvas = page.getByTestId('flow-canvas');
  const grid = page.locator('.react-flow__background');
  // 격자 켬: 20px 가는 선 + 100px 굵은 선 두 겹
  await expect(grid).toHaveCount(2);
  // 캔버스 자체 배경에는 무늬가 없다 (예전 질감은 격자선을 그림에 품고 있었다)
  const ownImage = () => canvas.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(await ownImage()).toBe('none');

  await (await openMenu(page, '보기')).getByRole('menuitem', { name: /배경 질감/ }).click();
  await page
    .getByRole('dialog', { name: '배경 질감' })
    .getByRole('radio', { name: '종이 3' })
    .click();
  await expect(canvas).toHaveAttribute('data-texture-ready', 'true');
  await page.keyboard.press('Escape');

  await (
    await openMenu(page, '보기')
  )
    .getByRole('menuitemcheckbox', { name: '격자', exact: true })
    .click();
  await expect(grid).toHaveCount(0);
  expect(await ownImage()).toBe('none');
  // 질감 층은 그림 하나뿐 (선 무늬 없음)
  const layerImage = await page
    .getByTestId('texture-layer')
    .evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(layerImage).toMatch(/^url\("blob:[^)]*"\)$/);
});

test('R-020 배경 질감 — 기본은 없음, 보기 메뉴의 선택 창에서 고르고 불투명도 조절', async ({
  page,
}) => {
  const canvas = page.getByTestId('flow-canvas');
  await expect(canvas).toHaveAttribute('data-texture', 'none');
  await expect(page.getByTestId('texture-layer')).toHaveCount(0);
  // 왼쪽 팔레트에는 더 이상 질감 버튼이 없다
  await expect(page.getByRole('radiogroup', { name: '배경 질감' })).toHaveCount(0);

  const view = await openMenu(page, '보기');
  await expect(view.getByRole('menuitem', { name: /배경 질감/ })).toContainText('없음');
  await view.getByRole('menuitem', { name: /배경 질감/ }).click();

  const dialog = page.getByRole('dialog', { name: '배경 질감' });
  await expect(dialog).toBeVisible();
  const cards = dialog.getByRole('radio');
  expect(await cards.count()).toBeGreaterThanOrEqual(8); // 없음 + materials 7종
  await expect(dialog.getByRole('radio', { name: '없음' })).toHaveAttribute('aria-checked', 'true');
  const slider = dialog.getByRole('slider');
  await expect(slider).toBeDisabled();

  // 미리보기는 모두 같은 크기 (원본 크기가 달라도)
  const sizes = await dialog
    .locator('img')
    .evaluateAll((imgs) => imgs.map((i) => `${i.clientWidth}x${i.clientHeight}`));
  expect(new Set(sizes).size).toBe(1);

  // 가로가 긴 그림(paper-4, 1536×1024)도 이음매 없는 타일로 만들어 깐다
  await dialog.getByRole('radio', { name: '종이 4' }).click();
  await expect(canvas).toHaveAttribute('data-texture', 'paper-4');
  await expect(canvas).toHaveAttribute('data-texture-ready', 'true');
  const layer = page.getByTestId('texture-layer');
  const style = () =>
    layer.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { size: cs.backgroundSize, opacity: cs.opacity };
    });
  expect(await style()).toEqual({ size: '512px 341.5px', opacity: '0.6' });

  // 불투명도 슬라이더
  await expect(slider).toBeEnabled();
  await slider.fill('30');
  await expect(dialog.getByTestId('texture-opacity-value')).toHaveText('30%');
  expect((await style()).opacity).toBe('0.3');

  // 창은 Esc 로 닫히고, 메뉴에 현재 질감 이름이 보인다
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(
    (await openMenu(page, '보기')).getByRole('menuitem', { name: /배경 질감/ }),
  ).toContainText('종이 4');
  await page.keyboard.press('Escape');

  // 없음으로 되돌리기
  await (await openMenu(page, '보기')).getByRole('menuitem', { name: /배경 질감/ }).click();
  await dialog.getByRole('radio', { name: '없음' }).click();
  await expect(layer).toHaveCount(0);
  await dialog.getByRole('button', { name: '닫기', exact: true }).click();
  await expect(dialog).toHaveCount(0);
});

test("R-021 확대 Ctrl + '+' · 축소 Ctrl + '-' · 화면에 맞추기 Ctrl + '0' (키패드 포함)", async ({
  page,
}) => {
  const zoom = () =>
    page
      .locator('.react-flow__viewport')
      .evaluate((el) => new DOMMatrixReadOnly(getComputedStyle(el).transform).a);
  // 확대·맞추기 움직임은 0.2초 이내 — 끝날 때까지 기다린 뒤 배율을 읽는다
  const pressed = async (key: string) => {
    const before = await zoom();
    await page.keyboard.press(key);
    await page.waitForTimeout(400);
    return { before, after: await zoom() };
  };
  await page.getByTestId('flow-canvas').click({ position: { x: 5, y: 5 } });
  expect(await zoom()).toBe(1);

  for (const key of [`${mod}+Equal`, `${mod}+NumpadAdd`]) {
    const { before, after } = await pressed(key);
    expect(after).toBeGreaterThan(before);
  }
  for (const key of [`${mod}+Minus`, `${mod}+NumpadSubtract`]) {
    const { before, after } = await pressed(key);
    expect(after).toBeLessThan(before);
  }
  // 화면에 맞추기 — 숫자 줄 0, 키패드 0 모두 같은 배율이 된다
  await pressed(`${mod}+Equal`);
  await pressed(`${mod}+Equal`);
  const fit1 = (await pressed(`${mod}+Digit0`)).after;
  await pressed(`${mod}+Equal`);
  const fit2 = (await pressed(`${mod}+Numpad0`)).after;
  expect(Math.abs(fit1 - fit2)).toBeLessThan(0.001);

  const view = await openMenu(page, '보기');
  await expect(view.getByRole('menuitem', { name: /확대/ })).toContainText('+');
  await expect(view.getByRole('menuitem', { name: /화면에 맞추기/ })).toContainText('0');
});

test('R-022 배경 질감 창의 격자 표시 = 보기 › 격자', async ({ page }) => {
  const grid = page.locator('.react-flow__background');
  await (await openMenu(page, '보기')).getByRole('menuitem', { name: /배경 질감/ }).click();
  const dialog = page.getByRole('dialog', { name: '배경 질감' });
  const box = dialog.getByRole('checkbox', { name: /격자 표시/ });
  await expect(box).toBeChecked();
  await box.click();
  await expect(box).not.toBeChecked();
  await expect(grid).toHaveCount(0);
  await page.keyboard.press('Escape');
  const view = await openMenu(page, '보기');
  const gridItem = view.getByRole('menuitemcheckbox', { name: '격자', exact: true });
  await expect(gridItem).toHaveAttribute('aria-checked', 'false');
  // 메뉴에서 켜면 창의 체크도 켜진다
  await gridItem.click();
  await expect(grid).toHaveCount(2);
  await (await openMenu(page, '보기')).getByRole('menuitem', { name: /배경 질감/ }).click();
  await expect(box).toBeChecked();
});

test('R-016 블록 테두리는 처음·색 변경 후·되돌린 후 모두 네 변 2px로 같다', async ({ page }) => {
  const box = node(page, 'n5').locator('> div').first();
  const border = () =>
    box.evaluate((el) => {
      const c = getComputedStyle(el);
      return [c.borderTopWidth, c.borderRightWidth, c.borderBottomWidth, c.borderLeftWidth].join(
        ' ',
      );
    });
  const initial = await border();
  expect(initial).toBe('2px 2px 2px 2px');

  await node(page, 'n5').click();
  await pick(blockTools(page), /블록 색상/, '크림슨');
  expect(await border()).toBe(initial);
  await pick(blockTools(page), /블록 색상/, '인디고');
  await clickPane(page);
  await page.keyboard.press(`${mod}+z`);
  await page.keyboard.press(`${mod}+z`);
  expect(await border()).toBe(initial);
  // 줄임 속성(border:)을 쓰지 않는다
  expect(await box.getAttribute('style')).not.toMatch(/(^|;\s*)border:/);
});

test('R-014 / R-015 메뉴 아이콘이 잘리지 않고, 마우스를 올린 항목은 포인트 색 바탕', async ({
  page,
}) => {
  const view = await openMenu(page, '보기');
  const row = view.getByRole('menuitemcheckbox', { name: '눈금자' });
  const icon = row.locator('svg.lucide');
  await expect(icon).toHaveCount(1);
  const ib = await icon.boundingBox();
  const rb = await row.boundingBox();
  expect(ib!.width).toBeCloseTo(16, 0);
  expect(ib!.x).toBeGreaterThanOrEqual(rb!.x); // 왼쪽이 잘리지 않음

  await row.hover();
  const accent = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--fo-accent').trim(),
  );
  expect(accent.toLowerCase()).toBe('#0f52ba');
  await expect(row).toHaveCSS('background-color', 'rgb(15, 82, 186)');
  await expect(row).toHaveCSS('color', 'rgb(255, 255, 255)');
});

test('R-017 아이콘은 모두 Lucide(SVG) — Material Symbols 글꼴을 불러오지 않는다', async ({
  page,
}) => {
  const fontRequests: string[] = [];
  page.on('request', (r) => {
    if (r.url().includes('Material+Symbols')) fontRequests.push(r.url());
  });
  await page.reload();
  await expect(nodes(page)).toHaveCount(7);
  expect(fontRequests).toEqual([]);
  await expect(page.locator('.material-symbols-outlined')).toHaveCount(0);
  await expect(page.locator('header svg.lucide').first()).toBeVisible();
  await node(page, 'n7').click();
  await expect(blockTools(page).locator('svg.lucide')).toHaveCount(5); // 펼침 화살표 2 + 복제·연필·휴지통
  await expect(blockTools(page).locator('svg.lucide-trash-2')).toHaveCount(1);
});
