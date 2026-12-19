import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

const external = [/^react($|\/)/, /^react-dom($|\/)/, /^react-aria-components($|\/)/, /^@internationalized\/date($|\/)/];

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: { index: 'src/library.ts', core: 'src/core.ts', headless: 'src/headless.ts', icons: 'src/icons.ts' },
      formats: ['es'],
      cssFileName: 'styles',
    },
    cssCodeSplit: false,
    rollupOptions: {
      external,
      // One file per source module, so a consumer's bundler can split the kit by route (#85).
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js', banner: '"use client";' },
    },
  },
  test: {
    environment: 'jsdom',
    maxWorkers: 2,
    setupFiles: ['./vitest.setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'tokens/**/*.test.ts', 'tooling/**/*.test.ts', 'scripts/**/*.test.ts'],
    css: true,
    server: { deps: { inline: ['@material/material-color-utilities'] } },
  },
});
