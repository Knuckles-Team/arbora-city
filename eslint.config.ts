import pluginJs from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig } from 'eslint/config'
import type { Linter } from 'eslint'

/** The rule block `networkFree`: the engine and the source never touch the network. */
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

const NETWORK_FREE_PATTERNS = [
  { group: ['node:*'], message: 'The engine and the source run in the browser; no Node built-ins.' },
  { group: ['react', 'react-dom', 'react/*', 'react-dom/*'], message: 'The engine holds no UI framework.' },
  { group: ['axios'], message: 'The engine and the source never call the network.' },
]

const JOLT_GROUP = ['jolt-physics', 'jolt-physics/*']
const RECAST_GROUP = ['recast-navigation', 'recast-navigation/*', '@recast-navigation/*']

const seamPattern = (group: string[], adapter: string) => ({
  group,
  message: `UPSTREAM_SEAM: ${group[0]} is imported only by ${adapter} (constitution R-XIII).`,
})

const JOLT_ADAPTER = 'src/engine/physics/jolt/**'
const RECAST_ADAPTER = 'src/engine/nav/recast/**'
const WASM_LOADER = 'src/engine/arch/wasm.ts'

/**
 * The rule block `upstreamSeams` (CITY-ARCH-R020.3): upstream packages are imported only by their adapter
 * folder. A later `no-restricted-imports` replaces an earlier one, so each block repeats the network-free
 * patterns for the files `networkFree` covers.
 */
export const upstreamSeams: Linter.Config[] = [
  // spec: CITY-ARCH-R020.3
  {
    files: ['src/**/*.ts'],
    ignores: [JOLT_ADAPTER, RECAST_ADAPTER, WASM_LOADER],
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [seamPattern(JOLT_GROUP, JOLT_ADAPTER), seamPattern(RECAST_GROUP, `${RECAST_ADAPTER} and ${WASM_LOADER}`)] },
      ],
    },
  },
  {
    files: ['src/engine/**/*.ts', 'src/source/**/*.ts'],
    ignores: [JOLT_ADAPTER, RECAST_ADAPTER, WASM_LOADER],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            ...NETWORK_FREE_PATTERNS,
            seamPattern(JOLT_GROUP, JOLT_ADAPTER),
            seamPattern(RECAST_GROUP, `${RECAST_ADAPTER} and ${WASM_LOADER}`),
          ],
        },
      ],
    },
  },
  {
    files: [JOLT_ADAPTER],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...NETWORK_FREE_PATTERNS, seamPattern(RECAST_GROUP, `${RECAST_ADAPTER} and ${WASM_LOADER}`)] }],
    },
  },
  {
    files: [RECAST_ADAPTER, WASM_LOADER],
    rules: {
      'no-restricted-imports': ['error', { patterns: [...NETWORK_FREE_PATTERNS, seamPattern(JOLT_GROUP, JOLT_ADAPTER)] }],
    },
  },
]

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
  ...upstreamSeams,
)
