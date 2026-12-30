import { defineConfig } from 'vitest/config'

// The glue of the pinned Jolt build is a prebuilt 1 MB bundle: load it as Node would load a package, not through the transform.
const common = { globals: true, maxWorkers: 1, exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'], benchmark: { include: [] as string[] } }

export default defineConfig({
  test: {
    globalSetup: ['./tests/support/buildRun.ts'],
    projects: [
      {
        test: {
          ...common,
          name: 'engine',
          environment: 'jsdom',
          include: ['tests/engine/**/*.test.ts'],
          setupFiles: ['./tests/setup.ts'],
          environmentOptions: { jsdom: { url: 'http://localhost' } },
        },
      },
      {
        test: { ...common, name: 'game', environment: 'jsdom', include: ['tests/game/**/*.test.ts'], setupFiles: ['./tests/setup.ts'], environmentOptions: { jsdom: { url: 'http://localhost' } } },
      },
      {
        test: {
          ...common,
          name: 'embed',
          environment: 'jsdom',
          include: ['tests/embed/**/*.test.ts'],
          setupFiles: ['./tests/setup.ts'],
          environmentOptions: { jsdom: { url: 'http://localhost' } },
          testTimeout: 180_000,
        },
      },
      {
        test: { ...common, name: 'bench', environment: 'node', include: ['tests/bench/**/*.bench.ts'], testTimeout: 180_000, benchmark: { include: ['tests/bench/**/*.bench.ts'] } },
      },
      {
        // Timing budgets (CITY-PERF-R014.2): only `pnpm run perf` and the perf CI job set CITY_PERF, never the unit suite.
        test: { ...common, name: 'perf', environment: 'node', include: process.env.CITY_PERF ? ['tests/perf/**/*.test.ts'] : [], testTimeout: 180_000 },
      },
      {
        test: { ...common, name: 'source', environment: 'node', include: ['tests/source/**/*.test.ts'] },
      },
      {
        test: { ...common, name: 'docs', environment: 'node', include: ['tests/docs/**/*.test.ts'] },
      },
      {
        // The kit suite grows materials through the Rust engine (CITY-KIT-R026.7): a fresh host builds the tool
        // on the first growth, so the project carries the long timeout the embed project carries.
        test: { ...common, name: 'kit', environment: 'node', include: ['tests/kit/**/*.test.ts'], testTimeout: 180_000 },
      },
      {
        test: { ...common, name: 'package', environment: 'node', include: ['tests/package/**/*.test.ts'], testTimeout: 120_000 },
      },
    ],
  },
})
