import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { defineConfig, devices } from '@playwright/test';

/**
 * Visual snapshots of the Overview story plus the token-file proofs. Approved baselines are images,
 * so they live outside git in one durable `.noindex` folder that every checkout and worktree shares,
 * `~/portfolio/ui-kit-visual-baselines.noindex` (override with UI_KIT_BASELINES). A missing baseline fails the run; `pnpm visual:update` writes them after a
 * reviewed visual change.
 */
const baselines = resolve(process.env.UI_KIT_BASELINES ?? join(homedir(), 'portfolio', 'ui-kit-visual-baselines.noindex'));

export default defineConfig({
  testDir: 'visual',
  outputDir: 'test-results.noindex',
  snapshotPathTemplate: `${baselines}/{arg}{ext}`,
  updateSnapshots: 'none',
  workers: 1,
  timeout: 60_000,
  reporter: 'list',
  expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001, animations: 'disabled' } },
  use: { ...devices['Desktop Chrome'], baseURL: 'http://127.0.0.1:6007', viewport: { width: 1280, height: 900 } },
  webServer: {
    command: 'vite preview --outDir storybook-static --port 6007 --strictPort --host 127.0.0.1',
    url: 'http://127.0.0.1:6007/iframe.html',
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
