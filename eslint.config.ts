import pluginJs from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig } from 'eslint/config'
import type { Linter } from 'eslint'

/** The rule block `networkFree`: the engine and the source never touch the network. */
/** The rule blocks `boundaries`: game rules are headless, the server never touches a DOM
 * global, the simulation step never imports the source layer, and nothing under `src/`
 * imports a vendored `third_party/` module (CITY-ARCH-R013).
 *
 * Order matters: the catch-all comes first and the specific folder blocks follow, so the
 * later block wins for the files it matches. Each later block repeats the third_party
 * pattern, because `no-restricted-imports` is replaced, not merged, by later blocks. */
export const boundaries: Linter.Config[] = [
  // Every file under src/ is refused a third_party import.
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/third_party/**'], message: 'Vendored third_party/ code is copied into the tree and never imported.' },
          ],
        },
      ],
    },
  },
  // Game rules are headless: no three, no renderer, no source, no DOM global.
  {
    files: ['src/game/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['three', 'three/*'], message: 'Game rules under src/game/ are headless; only the UI layers (ui/, hud/, renderer/) may touch three.' },
            { group: ['**/engine/render/**', '**/engine/scene3d/**', '**/engine/core/render3d/**'], message: 'Game rules under src/game/ never import the renderer.' },
            { group: ['**/source/**'], message: 'Game rules under src/game/ never import the source layer.' },
            { group: ['**/third_party/**'], message: 'Vendored third_party/ code is copied into the tree and never imported.' },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'document', message: 'Game rules under src/game/ are headless; the host injects the browser.' },
        { name: 'window', message: 'Game rules under src/game/ are headless; the host injects the browser.' },
        { name: 'HTMLElement', message: 'Game rules under src/game/ are headless; the host injects the browser.' },
      ],
    },
  },
  // The exempt UI layers may touch three and the DOM: turn the rules off for them.
  {
    files: ['src/game/ui/**/*.ts', 'src/game/hud/**/*.ts', 'src/game/renderer/**/*.ts'],
    rules: { 'no-restricted-imports': 'off', 'no-restricted-globals': 'off' },
  },
  // The session server is headless: no three, no DOM.
  {
    files: ['src/server/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['three', 'three/*'], message: 'The session server is headless; it never touches three.' },
            { group: ['**/third_party/**'], message: 'Vendored third_party/ code is copied into the tree and never imported.' },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        { name: 'document', message: 'The session server never touches the DOM.' },
        { name: 'window', message: 'The session server never touches the DOM.' },
        { name: 'HTMLElement', message: 'The session server never touches the DOM.' },
        { name: 'navigator', message: 'The session server never touches the DOM.' },
        { name: 'localStorage', message: 'The session server never touches the DOM.' },
        { name: 'sessionStorage', message: 'The session server never touches the DOM.' },
      ],
    },
  },
  // The simulation step and the arch folder never import the source layer.
  {
    files: ['src/engine/runtime/step.ts', 'src/engine/arch/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            { group: ['**/source/**'], message: 'The simulation step never imports the source layer.' },
            { group: ['**/third_party/**'], message: 'Vendored third_party/ code is copied into the tree and never imported.' },
          ],
        },
      ],
    },
  },
]

/** The rule block `simDeterminism`: simulation steps read no clock and no
 * unseeded random value. Time inside a step is `state.tick * TICK_MS` only;
 * every random draw comes from the seeded generator of
 * `src/engine/core/prng.ts`, carried in the state. A violation is an error. */
export const simDeterminism: Linter.Config = {
  files: [
    'src/engine/runtime/step.ts',
    'src/engine/core/sim.ts',
    'src/engine/core/traffic.ts',
    'src/engine/core/transit.ts',
    'src/engine/physics/**/*.ts',
    'src/engine/nav/**/*.ts',
  ],
  rules: {
    'no-restricted-properties': [
      'error',
      {
        object: 'Math',
        property: 'random',
        message: 'Simulation steps read no unseeded random value; draw from the seeded generator of src/engine/core/prng.ts.',
      },
      {
        object: 'Date',
        property: 'now',
        message: 'Time inside a step is state.tick * TICK_MS only; no Date.now().',
      },
      {
        object: 'performance',
        property: 'now',
        message: 'Time inside a step is state.tick * TICK_MS only; no performance.now().',
      },
    ],
    'no-restricted-globals': [
      'error',
      { name: 'Date', message: 'Time inside a step is state.tick * TICK_MS only; no Date.' },
      { name: 'setTimeout', message: 'Simulation steps never schedule wall-clock work.' },
      { name: 'setInterval', message: 'Simulation steps never schedule wall-clock work.' },
    ],
  },
}

export const networkFree: Linter.Config = {
  files: ['src/engine/**/*.ts', 'src/source/**/*.ts'],
  rules: {
    'no-restricted-globals': [
      'error',
      ...['fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'Request'].map((name) => ({
        name,
        message: 'The engine and the source never call the network. The host injects the transport.',
      })),
    ],
    'no-restricted-properties': [
      'error',
      {
        object: 'navigator',
        property: 'sendBeacon',
        message: 'The engine and the source never call the network. The host injects the transport.',
      },
    ],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: ['node:*'], message: 'The engine and the source run in the browser; no Node built-ins.' },
          { group: ['react', 'react-dom', 'react/*', 'react-dom/*'], message: 'The engine holds no UI framework.' },
          { group: ['axios'], message: 'The engine and the source never call the network.' },
        ],
      },
    ],
  },
}

export default defineConfig(
  { ignores: ['**/dist/**', '**/build/**', 'node_modules/**', 'kit/**', 'specs/**', 'public/**', 'third_party/**'] },
  pluginJs.configs.recommended,
  tseslint.configs.recommended,
  { linterOptions: { reportUnusedDisableDirectives: 'off' } },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  { files: ['tests/**/*.ts', 'e2e/**/*.ts'], rules: { '@typescript-eslint/no-explicit-any': 'off' } },
  networkFree,
  ...boundaries,
  simDeterminism,
)
