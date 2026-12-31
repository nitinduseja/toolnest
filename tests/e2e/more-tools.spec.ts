import { test, expect } from '@playwright/test';

test.describe('Core Tools E2E Workflows', () => {
  test('converts CSV to JSON and switches direction in CSV/JSON converter', async ({ page }) => {
    await page.goto('/tools/csv-json');
    await expect(page.getByText('CSV Source Input')).toBeVisible();
    await page.getByRole('button', { name: 'JSON to CSV' }).click();
    await expect(page.getByText('JSON Source Input')).toBeVisible();
  });

  test('formats and minifies SQL queries in SQL Formatter', async ({ page }) => {
    await page.goto('/tools/sql-formatter');
    await page.getByRole('button', { name: 'lower' }).click();
    await expect(page.getByPlaceholder('Formatted query will appear here...')).toHaveValue(
      /select/
    );
    await page.getByRole('button', { name: 'Minify' }).click();
    await expect(page.getByPlaceholder('Formatted query will appear here...')).not.toHaveValue(
      /\n/
    );
  });

  test('decodes sample claims in JWT Decoder', async ({ page }) => {
    await page.goto('/tools/jwt-decoder');
    await expect(page.getByText('Payload (Claims)')).toBeVisible();
    await expect(page.getByText('HMAC-SHA256 Signature Verification')).toBeVisible();
  });

  test('computes multi-hash digests and switches to HMAC mode in Hash Generator', async ({
    page,
  }) => {
    await page.goto('/tools/hash-generator');
    await expect(page.getByText('SHA-256', { exact: true })).toBeVisible();
    await expect(page.getByText('MD5', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: /HMAC Generator/i }).click();
    await expect(page.getByLabel('Secret Key')).toBeVisible();
  });

  test('converts cURL commands to Python requests in cURL Converter', async ({ page }) => {
    await page.goto('/tools/curl-converter');
    await page.getByRole('button', { name: 'Python' }).click();
    await expect(page.getByPlaceholder(/Parsed code snippet will appear here/i)).toHaveValue(
      /import requests/
    );
  });

  test('converts length units and switches to Data Storage in Unit Converter', async ({ page }) => {
    await page.goto('/tools/unit-converter');
    await expect(page.locator('input[value="1000"]')).toBeVisible();
    await page.getByRole('button', { name: 'Data Storage' }).click();
    await expect(page.getByText('Binary vs Decimal Storage:')).toBeVisible();
  });

  test('compresses sample PDF document locally in PDF Merger & Splitter', async ({ page }) => {
    await page.goto('/tools/pdf-merger-splitter');
    await page.getByRole('button', { name: /Load Samples/i }).click();
    await expect(page.getByRole('button', { name: /Merge Documents \(2\)/i })).toBeVisible();

    await page.getByRole('button', { name: /Compress PDF/i }).click();
    await expect(page.getByText('Sample-Report-Unoptimized.pdf')).toBeVisible();

    await page.getByRole('button', { name: /Optimize & Compress/i }).click();
    await expect(page.getByText(/Saved .* \(/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Download Compressed PDF/i })).toBeVisible();
  });

  test('converts bases, flips bits, and runs bitwise XOR in Number Base Converter', async ({
    page,
  }) => {
    await page.goto('/tools/number-base-converter');
    await expect(page.getByLabel('Number Input')).toHaveValue('255');
    await expect(page.getByText('0xFF')).toBeVisible();

    await page.getByRole('button', { name: 'Toggle bit 0' }).click();
    await expect(page.getByLabel('Number Input')).toHaveValue('254');

    await page.getByRole('button', { name: 'Bitwise Calculator' }).click();
    await page.getByRole('button', { name: /XOR/i }).click();
    await expect(page.getByText('0x66')).toBeVisible();
  });
});
