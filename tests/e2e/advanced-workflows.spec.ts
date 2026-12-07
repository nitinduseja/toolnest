import { test, expect } from '@playwright/test';

test.describe('Advanced Toolnest Workflows', () => {
  test('supports workspace split view resizing and ratio persistence', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/tools/rest-api-client?split=json-formatter');

    await expect(page.locator('text=SPLIT PANE:')).toBeVisible();
    await expect(page.locator('[data-testid="primary-split-pane"]')).toBeVisible();

    if (!isMobile) {
      await page.setViewportSize({ width: 1440, height: 900 });
      const separator = page.locator('[role="separator"]');
      await expect(separator).toBeVisible();
      await expect(page.locator('text=50% / 50%')).toBeVisible();

      // Apply 70/30 preset
      await page.locator('button', { hasText: '70/30' }).click();
      await expect(page.locator('text=70% / 30%')).toBeVisible();

      // Keyboard resize left by 5% -> 65/35
      await separator.focus();
      await page.keyboard.press('ArrowLeft');
      await expect(page.locator('text=65% / 35%')).toBeVisible();

      // Reload and verify ratio persisted
      await page.reload();
      await expect(page.locator('text=65% / 35%')).toBeVisible();

      // Open Workspaces modal
      await page.locator('button', { hasText: 'Workspaces' }).click();
      await expect(page.locator('h2', { hasText: 'Multi-Tool Workspaces' })).toBeVisible();
    }
  });

  test('pins favorites, reorders them on Home and Favorites page, and persists order', async ({
    page,
  }) => {
    await page.goto('/tools');

    await page.locator('button[aria-label="Add JSON Formatter & Validator to favorites"]').click();
    await page.locator('button[aria-label="Add UUID Generator to favorites"]').click();

    await page.goto('/');
    const pinnedSection = page.locator('section[aria-label="Pinned Favorites"]');
    await expect(pinnedSection).toBeVisible();

    const cards = pinnedSection.locator('[data-favorite-id]');
    await expect(cards.nth(0)).toHaveAttribute('data-favorite-id', 'json-formatter');
    await expect(cards.nth(1)).toHaveAttribute('data-favorite-id', 'uuid-generator');

    // Move second card earlier
    await pinnedSection.locator('button[aria-label="Move UUID Generator earlier"]').click();
    await expect(cards.nth(0)).toHaveAttribute('data-favorite-id', 'uuid-generator');
    await expect(cards.nth(1)).toHaveAttribute('data-favorite-id', 'json-formatter');

    // Verify order persists on /favorites
    await page.goto('/favorites');
    const favCards = page.locator('[data-favorite-id]');
    await expect(favCards.nth(0)).toHaveAttribute('data-favorite-id', 'uuid-generator');
    await expect(favCards.nth(1)).toHaveAttribute('data-favorite-id', 'json-formatter');
  });

  test('audits and purges local storage and IndexedDB in Privacy & Storage Inspector', async ({
    page,
  }) => {
    await page.goto('/');
    await page.evaluate(() => {
      localStorage.setItem('toolnest_favorites', JSON.stringify(['json-formatter']));
      localStorage.setItem('toolnest_split_ratio', '65');
    });

    await page.goto('/settings');
    const dashboard = page.locator('section[aria-label="Local Privacy & Storage Dashboard"]');
    await expect(dashboard).toBeVisible();
    await expect(dashboard.locator('text=0 bytes sent')).toBeVisible();
    await expect(dashboard.locator('text=Pinned Favorites Order')).toBeVisible();
    await expect(dashboard.locator('text=IndexedDB Databases')).toBeVisible();

    await dashboard.locator('button[aria-label="Purge Pinned Favorites Order"]').click();
    await expect(dashboard.locator('text=Pinned Favorites Order')).not.toBeVisible();
  });

  test('executes cross-tool handoff from JSON Formatter to JSON to TypeScript', async ({
    page,
  }) => {
    await page.goto('/tools/json-formatter');
    await page.locator('button', { hasText: 'Send to' }).click();
    await page.locator('button', { hasText: 'Generate Types / Zod' }).click();

    await expect(page).toHaveURL(/\/tools\/json-to-typescript/);
    await expect(page.locator('h1', { hasText: 'JSON to TypeScript' })).toBeVisible();
  });

  test('processes multi-file SVG batch uploads in SVG Optimizer', async ({ page }) => {
    await page.goto('/tools/svg-optimizer');
    const svgA =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>';
    const svgB =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><rect width="10" height="10"/></svg>';

    await page.locator('input[type="file"]').setInputFiles([
      { name: 'icon-a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svgA) },
      { name: 'icon-b.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(svgB) },
    ]);

    await expect(page.locator('text=Batch SVG Queue (2 files)')).toBeVisible();
    await expect(page.locator('button', { hasText: 'Download All (.zip)' })).toBeVisible();
  });

  test('executes Command Palette quick actions to toggle theme', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const input = page.getByPlaceholder('Type to search...');

    await expect(async () => {
      await page.getByRole('heading', { level: 1 }).click();
      await page.keyboard.press('Control+KeyK');
      await expect(input).toBeVisible({ timeout: 1000 });
    }).toPass({ timeout: 5000 });

    await input.fill('Toggle Light / Dark Theme');
    await page.getByRole('option', { name: /Toggle Light \/ Dark Theme/i }).click();

    await expect(input).toBeHidden();
  });

  test('loads all 4 Batch 3 studio tools cleanly', async ({ page }) => {
    const routes = [
      { path: '/tools/css-animation-builder', heading: 'CSS Keyframes & Animation Builder' },
      { path: '/tools/json-yaml-diff', heading: 'JSON / YAML Structural Diff & Patch' },
      { path: '/tools/meta-tag-preview', heading: 'Open Graph & SEO Meta Tag Studio' },
      { path: '/tools/webhook-tester', heading: 'Webhook Payload Generator & Signer' },
    ];

    for (const r of routes) {
      await page.goto(r.path);
      await expect(page.locator('h1', { hasText: r.heading })).toBeVisible();
    }
  });

  test('exports and restores universal backup including workspaces and split ratio', async ({
    page,
  }) => {
    await page.goto('/settings');

    const downloadPromise = page.waitForEvent('download');
    await page.locator('button', { hasText: 'Export Backup' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toContain('toolnest-universal-backup-');

    const backupPayload = {
      app: 'Toolnest',
      version: '2.9.0',
      exportedAt: new Date().toISOString(),
      settings: {
        theme: 'light',
        favorites: ['json-formatter', 'uuid-generator'],
        splitRatio: 70,
        secondaryToolSlug: 'regex-tester',
      },
      workspaces: [
        {
          id: 'ws_e2e_backup_1',
          name: 'E2E Restored Workspace',
          description: 'Restored via backup test',
          primaryToolSlug: 'json-formatter',
          secondaryToolSlug: 'regex-tester',
          isSplit: true,
          createdAt: 1700000000000,
        },
      ],
    };

    await page.locator('input[type="file"][accept=".json"]').setInputFiles({
      name: 'backup.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify(backupPayload)),
    });

    await expect(page.locator('text=1 workspaces.')).toBeVisible();

    const storedRatio = await page.evaluate(() => localStorage.getItem('toolnest_split_ratio'));
    const storedWorkspaces = await page.evaluate(() =>
      localStorage.getItem('toolnest_custom_workspaces')
    );
    expect(storedRatio).toBe('70');
    expect(storedWorkspaces).toContain('ws_e2e_backup_1');
  });
});
