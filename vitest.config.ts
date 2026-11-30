import { defineConfig } from 'vitest/config'

const common = { globals: true, maxWorkers: 1, exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**', 'tests/support/**'] }
const gameTests = 'tests/game-*/**/*.test.ts'

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...common,
          name: 'engine',
          environment: 'jsdom',
          include: [
      gameTests,
      'tests/engine/**/*.test.ts',
      'tests/city/**/*.test.ts',
      'tests/simulation/**/*.test.ts',
      'tests/buildings-*/**/*.test.ts',
      'tests/hazards/**/*.test.ts',
      'tests/hud-minimap-*/**/*.test.ts',
      'tests/hud-objectives/**/*.test.ts',
      'tests/physics-*/**/*.test.ts',
      'tests/rendering-*/**/*.test.ts',
      'tests/weather/**/*.test.ts',
      'tests/npc/**/*.test.ts',
      'tests/test-*.test.ts',
      ],
          setupFiles: ['./tests/setup.ts'],
          environmentOptions: { jsdom: { url: 'http://localhost' } },
        },
      },
      {
        test: { ...common, name: 'source', environment: 'node', include: [
      gameTests,
      'tests/source/**/*.test.ts',
      'tests/buildings-*/**/*.test.ts',
      'tests/hazards/**/*.test.ts',
      'tests/hud-minimap-*/**/*.test.ts',
      'tests/hud-objectives/**/*.test.ts',
      'tests/physics-*/**/*.test.ts',
      'tests/rendering-*/**/*.test.ts',
      'tests/weather/**/*.test.ts',
      'tests/npc/**/*.test.ts',
      'tests/test-*.test.ts',
      ] },
      },
      {
        test: { ...common, name: 'package', environment: 'node', include: [
      gameTests,
      'tests/package/**/*.test.ts',
      'tests/buildings-*/**/*.test.ts',
      'tests/hazards/**/*.test.ts',
      'tests/hud-minimap-*/**/*.test.ts',
      'tests/hud-objectives/**/*.test.ts',
      'tests/physics-*/**/*.test.ts',
      'tests/rendering-*/**/*.test.ts',
      'tests/weather/**/*.test.ts',
      'tests/npc/**/*.test.ts',
      'tests/test-*.test.ts',
      ], testTimeout: 120_000 },
      },
    ],
  },
})
