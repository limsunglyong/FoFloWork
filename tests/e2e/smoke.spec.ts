import { expect, test } from '@playwright/test';

test('배포 경로(/FoFloWork/)에서 앱이 열리고 상단 바가 보인다', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('./');

  await expect(page).toHaveTitle('FoFloWork');
  await expect(page.getByRole('heading', { level: 1, name: 'FoFloWork' })).toBeVisible();
  await expect(page.getByTestId('app-version')).toHaveText(/^v\d+\.\d+\.\d+$/);
  expect(errors).toEqual([]);
});
