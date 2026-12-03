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
)
