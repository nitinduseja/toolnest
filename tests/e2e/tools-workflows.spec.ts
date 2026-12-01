import { test, expect } from '@playwright/test';

test.describe('Interactive Tool Workflows', () => {
  test('navigates to SVG Patterns, switches presets, and toggles formats', async ({ page }) => {
    await page.goto('/tools/svg-patterns');
    await expect(
      page.locator('h1', { hasText: 'SVG Pattern & Background Generator' }).first()
    ).toBeVisible();

    const canvas = page.locator('[data-testid="pattern-canvas"]');
    await expect(canvas).toBeVisible();

    // Select preset
    const presetBtn = page.locator('button', { hasText: 'Honeycomb Hive' });
    await presetBtn.click();

    // Select format and verify snippet
    const tailwindBtn = page.locator('button', { hasText: 'TAILWIND' });
    await tailwindBtn.click();
    await expect(page.locator('pre code')).toBeVisible();
  });

  test('navigates to JWT Studio, updates algorithm, and verifies HMAC signature', async ({
    page,
  }) => {
    await page.goto('/tools/jwt-studio');
    await expect(page.locator('h1', { hasText: 'JWT Studio & Signature Debugger' })).toBeVisible();

    // Token breakdown sections visible
    await expect(page.locator('text=HEADER: Algorithm & Type')).toBeVisible();
    await expect(page.locator('text=PAYLOAD: Data Claims')).toBeVisible();

    // Switch algorithm to HS512
    const hs512Btn = page.locator('button', { hasText: 'HS512' });
    await hs512Btn.click();

    // Click quick expiry button
    const expiryBtn = page.locator('button', { hasText: '+24h' });
    await expiryBtn.click();

    // Verify signature status
    await expect(page.locator('text=Signature Verified')).toBeVisible();
  });

  test('navigates to Security Headers, inspects audit score, and switches server snippets', async ({
    page,
  }) => {
    await page.goto('/tools/security-headers');
    await expect(page.locator('h1', { hasText: 'Security Headers & CSP Builder' })).toBeVisible();

    // Check security score
    await expect(page.locator('text=Security Score:')).toBeVisible();

    // Switch to Apache snippet
    const apacheBtn = page.locator('button', { hasText: 'APACHE' });
    await apacheBtn.click();
    await expect(page.locator('pre code')).toContainText('Header');

    // Switch to Netlify snippet
    const netlifyBtn = page.locator('button', { hasText: 'NETLIFY' });
    await netlifyBtn.click();
    await expect(page.locator('pre code')).toContainText('/*');
  });

  test('navigates to Docker Run to Compose and verifies YAML generation', async ({ page }) => {
    await page.goto('/tools/docker-compose-converter');
    await expect(page.locator('h1', { hasText: 'Docker Run to Compose Converter' })).toBeVisible();

    // Verify converted output code contains docker-compose service definition
    await expect(page.locator('pre code')).toContainText('services:');
  });

  test('navigates to Code Screenshot Studio, switches themes, and renders SVG canvas', async ({
    page,
  }) => {
    await page.goto('/tools/code-to-image');
    await expect(page.locator('h1', { hasText: 'Code Screenshot & Card Studio' })).toBeVisible();

    const canvas = page.locator('[data-testid="code-card-canvas"]');
    await expect(canvas).toBeVisible();

    // Select Nord theme
    const nordBtn = page.getByRole('button', { name: 'Nord', exact: true });
    await nordBtn.click();

    // Select preset
    const presetBtn = page.locator('button', { hasText: 'Clean Minimalist (Nord)' });
    await presetBtn.click();

    // Verify download action buttons are visible
    await expect(page.locator('button', { hasText: 'Download PNG' })).toBeVisible();
    await expect(page.locator('button', { hasText: 'Download SVG' })).toBeVisible();
  });

  test('navigates to Crontab Timeline Visualizer, switches horizon and tabs', async ({ page }) => {
    await page.goto('/tools/cron-timeline');
    await expect(
      page.locator('h1', { hasText: 'Crontab Timeline & Execution Visualizer' })
    ).toBeVisible();

    // Verify stats and timeline are visible
    await expect(page.getByText('Active Jobs', { exact: true })).toBeVisible();
    await expect(page.locator('button', { hasText: '7 Days' })).toBeVisible();

    // Switch to 7 days
    await page.locator('button', { hasText: '7 Days' }).click();
    await expect(page.locator('text=Execution Timeline (7 Days)')).toBeVisible();

    // Switch to Load Heatmap tab
    await page.locator('button', { hasText: 'Load Heatmap & Collisions' }).click();
    await expect(page.locator('text=24-Hour Load Heatmap')).toBeVisible();
  });

  test('navigates to Data Pivot & Chart Visualizer, switches chart type and views table', async ({
    page,
  }) => {
    await page.goto('/tools/data-chart');
    await expect(
      page.locator('h1, h2', { hasText: 'Data Pivot & Chart Visualizer' })
    ).toBeVisible();

    // Verify SVG container renders
    await expect(page.locator('[data-testid="chart-svg-container"]')).toBeVisible();

    // Switch to Donut chart
    await page.locator('button', { hasText: 'Donut' }).click();
    await expect(page.locator('[data-testid="chart-svg-container"]')).toBeVisible();

    // Switch to Data Table view
    await page.locator('button', { hasText: 'Data Table' }).click();
    await expect(page.locator('input[placeholder="Search records..."]')).toBeVisible();
  });

  test('navigates to Base64 tool and decodes Base64 input', async ({ page }) => {
    await page.goto('/tools/base64');
    await page.getByRole('button', { name: /Decode \(Base64/i }).click();
    await page.getByPlaceholder('Paste Base64 string to decode...').fill('VG9vbG5lc3Q=');
    await expect(page.getByPlaceholder('Result will appear here...')).toHaveValue('Toolnest');
  });

  test('navigates to Regex Tester, validates matches, and runs substitution', async ({ page }) => {
    await page.goto('/tools/regex-tester');
    await expect(page.locator('text=Valid pattern • 2 matches found')).toBeVisible();
    await page.getByRole('button', { name: /Substitution \/ Replace/i }).click();
    await expect(page.locator('pre')).toContainText('[REDACTED]');
  });

  test('navigates to Color Converter, converts HEX to RGB, and renders WCAG scores', async ({
    page,
  }) => {
    await page.goto('/tools/color-converter');
    await expect(page.locator('text=WCAG 2.2 AA / AAA Contrast Analysis')).toBeVisible();
    const hexInput = page.locator('input[value="#635BFF"][type="text"]');
    await hexInput.fill('#FF0000');
    await expect(page.locator('input[value="rgb(255, 0, 0)"]')).toBeVisible();
  });

  test('navigates to Password Generator and switches to Passphrase mode', async ({ page }) => {
    await page.goto('/tools/password-generator');
    await expect(page.locator('text=Primary Generated Password')).toBeVisible();
    await page.getByRole('button', { name: 'Passphrase' }).click();
    await expect(page.locator('text=Primary Generated Passphrase')).toBeVisible();
  });
});
