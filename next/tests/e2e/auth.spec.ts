import { test, expect } from './fixtures';

test('anonymous navigation to protected work is sent to login', async ({ page }) => {
  await page.goto('/layout');
  await expect(page).toHaveURL(url => url.pathname === '/');
  await expect(page.getByRole('heading', { name: /로그인/ })).toBeVisible();
});

test('invalid credentials reach the real local auth service and leave the user signed out', async ({ page }) => {
  await page.goto('/');
  await page.locator('#email').fill('nobody@example.test');
  await page.locator('#pw').fill('invalid-test-password-1');
  const response = page.waitForResponse(r => new URL(r.url()).pathname === '/auth/v1/token' && r.request().method() === 'POST');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  const denied = await response;
  expect(denied.status()).toBe(400);
  const error = await denied.json();
  expect(error.error_code ?? error.code).toBe('invalid_credentials');
  await expect(page.getByText('이메일 또는 비밀번호가 맞지 않습니다.', { exact: true })).toContainText('이메일 또는 비밀번호가 맞지 않습니다.');
  await expect(page).toHaveURL(url => url.pathname === '/');
  await page.reload();
  await expect(page.getByRole('heading', { name: /로그인/ })).toBeVisible();
});
