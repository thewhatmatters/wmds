/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
import path from 'node:path';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
const dirname = import.meta.dirname;

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [tailwindcss(), react()],
  optimizeDeps: {
    include: ['@visx/glyph', '@visx/heatmap'],
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: ['src/**/*.test.ts'],
          setupFiles: ['./vitest.setup.ts'],
        },
      },
      {
        extends: true,
        plugins: [
        // The plugin will run tests for the stories defined in your Storybook config
        // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
        storybookTest({
          configDir: path.join(dirname, '.storybook'),
          tags: {
            include: ['test'],
          },
        })],
        test: {
          name: 'storybook',
          // The width sweeps (FitSettlesInteractions) take up to 18s on CI.
          testTimeout: 40_000,
          // Gives story play functions real `prefers-reduced-motion` and `forced-colors` switches (see the setup file).
          setupFiles: ['./.storybook/vitest.setup.ts'],
          browser: {
            commands: {
              emulateReducedMotion: async (ctx, value: 'reduce' | 'no-preference') => {
                await ctx.page.emulateMedia({ reducedMotion: value });
              },
              emulateForcedColors: async (ctx, value: 'active' | 'none') => {
                await ctx.page.emulateMedia({ forcedColors: value });
              },
            },
            enabled: true,
            headless: true,
            // Motion on, whatever the machine's setting (CI has none): stories that test reduced motion set it themselves.
            provider: playwright({ contextOptions: { reducedMotion: 'no-preference' } }),
            instances: [{
              // `npm run check:video-webkit` runs the player's stories in WebKit.
              browser: process.env.WMDS_TEST_BROWSER === 'webkit' ? 'webkit' : 'chromium'
            }]
          }
        }
      },
    ],
  }
});