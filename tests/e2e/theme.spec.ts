import { expect, test, type Page } from '@playwright/test';

async function cssVar(page: Page, name: string): Promise<string> {
  return page.evaluate(
    (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(),
    name,
  );
}

test('기본 테마는 달리아이고 팔레트 색상이 적용된다', async ({ page }) => {
  await page.goto('./');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dahlia');
  expect(await cssVar(page, '--fo-surface')).toBe('#f2f1ef');
  expect(await cssVar(page, '--fo-primary')).toBe('#697184');
  expect(await cssVar(page, '--fo-on-surface')).toBe('#413f3d');

  // 바탕색 #F2F1EF
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 241, 239)');
});

test('상단 바는 코스탈 그라데이션(#123B7A → #0F52BA)과 #2E86AB 헤어라인이다', async ({ page }) => {
  await page.goto('./');

  const header = page.locator('header');
  const bg = await header.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(bg).toContain('linear-gradient');
  expect(bg).toContain('rgb(18, 59, 122)'); // #123B7A 짙은 기본색
  expect(bg).toContain('rgb(15, 82, 186)'); // #0F52BA 그라데이션

  const hairline = await header.evaluate((el) => {
    const s = getComputedStyle(el, '::after');
    return { height: s.height, image: s.backgroundImage, bottom: s.bottom };
  });
  expect(hairline.height).toBe('1px');
  expect(hairline.bottom).toBe('0px');
  expect(hairline.image).toContain('rgb(46, 134, 171)'); // #2E86AB
});

test('상단 바 오른쪽 끝에 FOCUSTONE 로고가 있다', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto('./');

  const logo = page.getByRole('img', { name: 'FOCUSTONE' });
  await expect(logo).toBeVisible();

  const header = await page.locator('header').boundingBox();
  const box = await logo.boundingBox();
  expect(header && box).toBeTruthy();
  // 로고가 상단 바 안에 있고, 오른쪽 끝(여백 12px 이내)에 붙어 있다
  expect(box!.y).toBeGreaterThanOrEqual(header!.y);
  expect(box!.y + box!.height).toBeLessThanOrEqual(header!.y + header!.height);
  expect(header!.x + header!.width - (box!.x + box!.width)).toBeLessThanOrEqual(12.5);

  // 엠블럼 원 색상은 테마(--fo-logo-bg = #123B7A, 테두리 #2E86AB)를 따른다
  const circle = page.locator('[data-testid="topbar-logo"] circle');
  await expect(circle).toHaveCSS('fill', 'rgb(18, 59, 122)');
  await expect(circle).toHaveCSS('stroke', 'rgb(46, 134, 171)');
});

test('data-theme 을 바꾸면 테마가 즉시 바뀐다 (classic)', async ({ page }) => {
  await page.goto('./');

  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'classic';
  });
  expect(await cssVar(page, '--fo-surface')).toBe('#faf8f5');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(250, 248, 245)');
});
