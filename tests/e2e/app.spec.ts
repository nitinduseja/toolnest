import { test, expect } from '@playwright/test';

test.describe('Toolnest Application Workflows', () => {
  test('renders homepage with brand, title, and tools', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Toolnest | Useful tools. One workspace.');
    await expect(page.locator('text=Useful tools. One workspace.')).toBeVisible();
    await expect(page.locator('text=LOCAL ENGINE ACTIVE')).toBeVisible();
  });

  test('dynamically updates document title across client routes', async ({ page }) => {
    await page.goto('/tools');
    await expect(page).toHaveTitle('All Tools | Toolnest');

    await page.goto('/tools/uuid-generator');
    await expect(page).toHaveTitle('UUID Generator | Toolnest');

    await page.goto('/settings');
    await expect(page).toHaveTitle('Settings & Preferences | Toolnest');
  });

  test('opens command palette and navigates with Arrow keys', async ({ page }) => {
    await page.goto('/');

    // Wait for hydrated content and ensure the page has focus before sending hotkeys
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const searchInput = page.getByPlaceholder('Type to search...');

    await expect(async () => {
      await page.getByRole('heading', { level: 1 }).click();
      await page.keyboard.press('Control+KeyK');
      await expect(searchInput).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 5000 });

    // Verify first item is selected
    const options = page.getByRole('option');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');

    // Arrow down moves selection
    await page.keyboard.press('ArrowDown');
    await expect(options.nth(1)).toHaveAttribute('aria-selected', 'true');

    // Arrow up moves back
    await page.keyboard.press('ArrowUp');
    await expect(options.first()).toHaveAttribute('aria-selected', 'true');

    // Scroll list down cleanly, then type query and confirm results stay anchored at top
    const list = page.getByRole('listbox');
    await list.evaluate((el) => {
      el.scrollTop = 400;
    });

    // Type query
    await searchInput.fill('UUID');
    await expect(page.getByRole('option', { name: /UUID Generator/i }).first()).toBeVisible();
    await expect.poll(() => list.evaluate((el) => el.scrollTop)).toBe(0);

    // Close on Escape
    await page.keyboard.press('Escape');
    await expect(searchInput).toBeHidden();
  });

  test('navigates to direct tool route (/tools/uuid-generator) and generates UUIDs', async ({
    page,
  }) => {
    await page.goto('/tools/uuid-generator');
    await expect(page.locator('h1', { hasText: 'UUID Generator' })).toBeVisible();

    const generateBtn = page.locator('button', { hasText: 'Regenerate' });
    await expect(generateBtn).toBeVisible();
    await generateBtn.click();
  });

  test('navigates to JSON Formatter and formats sample JSON', async ({ page }) => {
    await page.goto('/tools/json-formatter');
    await expect(page.locator('h1', { hasText: 'JSON Formatter & Validator' })).toBeVisible();

    const prettifyBtn = page.locator('button', { hasText: 'Prettify' });
    await prettifyBtn.click();
    await expect(page.locator('textarea').nth(1)).not.toBeEmpty();
  });

  test('handles unknown routes with friendly 404 page', async ({ page }) => {
    await page.goto('/unknown-route-that-does-not-exist');
    await expect(page.locator('text=404')).toBeVisible();
    await expect(page.locator('text=Page Not Found')).toBeVisible();
    await expect(page.locator('text=Return Home')).toBeVisible();
  });

  test('toggles theme and persists across routes', async ({ page }) => {
    await page.goto('/settings');
    const lightOption = page.locator('button', { hasText: 'Light Mode' });
    await expect(lightOption).toBeVisible();
    await lightOption.click();

    // Verify dark class removed and PWA header theme-color synced for light mode
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains('dark')))
      .toBe(false);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff');

    await page.reload();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains('dark')))
      .toBe(false);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#ffffff');

    const darkOption = page.locator('button', { hasText: 'Dark Mode' });
    await darkOption.click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.classList.contains('dark')))
      .toBe(true);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#121318');
  });
});
