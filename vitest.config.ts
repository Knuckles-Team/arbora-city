import { defineConfig } from 'vitest/config'

const common = { globals: true, maxWorkers: 1, exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'] }

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...common,
          name: 'engine',
          environment: 'jsdom',
          include: [
      'tests/game-*/**/*.test.ts','tests/engine/**/*.test.ts'],
          setupFiles: ['./tests/setup.ts'],
          environmentOptions: { jsdom: { url: 'http://localhost' } },
        },
      },
      {
        test: { ...common, name: 'source', environment: 'node', include: [
      'tests/game-*/**/*.test.ts','tests/source/**/*.test.ts'] },
      },
      {
        test: { ...common, name: 'package', environment: 'node', include: [
      'tests/game-*/**/*.test.ts','tests/package/**/*.test.ts'], testTimeout: 120_000 },
      },
    ],
  },
})
