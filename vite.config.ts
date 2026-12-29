import { defineConfig, Plugin } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

function collectDistFiles(dir: string, rootDir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectDistFiles(full, rootDir));
    } else if (
      !entry.name.endsWith('.map') &&
      entry.name !== 'sw.js' &&
      entry.name !== 'precache-manifest.json'
    ) {
      const rel = '/' + path.relative(rootDir, full).replace(/\\/g, '/');
      results.push(rel);
    }
  }
  return results;
}

function offlinePrecachePlugin(): Plugin {
  return {
    name: 'toolnest-offline-precache',
    apply: 'build',
    closeBundle() {
      const outDir = path.resolve(import.meta.dirname, 'dist');
      if (!fs.existsSync(outDir)) return;
      const assets = collectDistFiles(outDir, outDir);
      const manifest = { version: '2.10.20', assets };
      fs.writeFileSync(
        path.join(outDir, 'precache-manifest.json'),
        JSON.stringify(manifest, null, 2)
      );
    },
  };
}

const nodeMajor = Number(process.versions.node.split('.')[0]);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), offlinePrecachePlugin()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    target: 'esnext',
    outDir: 'dist',
    sourcemap: true,
    rolldownOptions: {
      output: {
        manualChunks(id) {
          const normalized = id.replace(/\\/g, '/');
          if (
            normalized.includes('/node_modules/react/') ||
            normalized.includes('/node_modules/react-dom/') ||
            normalized.includes('/node_modules/react-router-dom/')
          ) {
            return 'react-vendor';
          }
          if (normalized.includes('/node_modules/lucide-react/')) {
            return 'lucide';
          }
        },
      },
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    ...(nodeMajor >= 25
      ? {
          pool: 'forks' as const,
          execArgv: ['--no-experimental-webstorage'],
        }
      : {}),
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        lines: 90,
        statements: 88,
        branches: 80,
        functions: 80,
      },
    },
  },
});
