import { test, expect } from '@playwright/test';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function startDistServer(): Promise<{ server: http.Server; baseUrl: string }> {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
      reject(new Error('dist/index.html missing. Run pnpm build before PWA offline E2E tests.'));
      return;
    }

    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
      let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath);

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST_DIR, 'index.html');
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('Failed to bind ephemeral preview port'));
        return;
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

test.describe('Production PWA & Offline Caching', () => {
  let server: http.Server;
  let baseUrl = '';

  test.beforeAll(async () => {
    const started = await startDistServer();
    server = started.server;
    baseUrl = started.baseUrl;
  });

  test.afterAll(async () => {
    if (server) {
      await new Promise<void>((resolve) => server.close(() => resolve()));
    }
  });

  test('registers service worker, exposes precache-manifest.json, and works offline', async ({
    page,
    context,
  }) => {
    await page.goto(`${baseUrl}/settings`);

    // Wait for SW registration & full activation
    const swState = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker.ready;
      const active = reg.active;
      if (!active) return 'missing';
      if (active.state !== 'activated') {
        await new Promise<void>((resolve) => {
          const onChange = () => {
            if (active.state === 'activated') {
              active.removeEventListener('statechange', onChange);
              resolve();
            }
          };
          active.addEventListener('statechange', onChange);
        });
      }
      return active.state;
    });
    expect(swState).toBe('activated');

    // Verify precache-manifest.json contains all built chunks
    const manifest = await page.evaluate(async () => {
      const res = await fetch('/precache-manifest.json');
      return res.json();
    });
    expect(Array.isArray(manifest.assets)).toBe(true);
    expect(manifest.assets.length).toBeGreaterThan(50);

    // Verify site.webmanifest desktop install metadata & distinct maskable/any icons
    const webManifest = await page.evaluate(async () => {
      const res = await fetch('/site.webmanifest');
      return res.json();
    });
    expect(webManifest.display).toBe('standalone');
    expect(webManifest.theme_color).toBe('#121318');
    expect(webManifest.icons.some((i: { purpose?: string }) => i.purpose === 'any')).toBe(true);
    expect(webManifest.icons.some((i: { purpose?: string }) => i.purpose === 'maskable')).toBe(
      true
    );

    // Trigger on-demand offline warm-up in Settings
    await page.locator('button', { hasText: /Cache All \d+ Tools Offline/ }).click();
    await expect(page.locator('text=/Cached \\d+ offline assets cleanly/')).toBeVisible();

    // Go offline and verify navigation + offline banner
    await context.setOffline(true);
    try {
      await expect(page.locator('text=Offline Mode')).toBeVisible();

      await page.goto(`${baseUrl}/tools/uuid-generator`);
      await expect(page.locator('h1', { hasText: 'UUID Generator' })).toBeVisible();

      await page.goto(`${baseUrl}/`);
      await expect(page.locator('text=Useful tools. One workspace.')).toBeVisible();
    } finally {
      await context.setOffline(false);
    }
  });
});
