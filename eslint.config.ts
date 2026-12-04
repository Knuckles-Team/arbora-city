import pluginJs from '@eslint/js'
import globals from 'globals'
import tseslint from 'typescript-eslint'
import { defineConfig } from 'eslint/config'
import type { Linter } from 'eslint'

const NETWORK_MESSAGE = 'The engine and the source never call the network. The host injects the transport.'

/** The loader that fetches and reads module files; the one engine file that may reach the network or Node (CITY-ARCH-R018, CITY-ARCH-R020.2). */
const WASM_LOADER = 'src/engine/arch/wasm.ts'

/** The rule block `networkFree`: the engine and the source never touch the network. */
export const networkFree: Linter.Config = {
  files: ['src/engine/**/*.ts', 'src/source/**/*.ts'],
  ignores: [WASM_LOADER],
  rules: {
    'no-restricted-globals': [
      'error',
      ...['fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest', 'Request'].map((name) => ({
        name,
        message: NETWORK_MESSAGE,
      })),
    ],
    'no-restricted-properties': ['error', { object: 'navigator', property: 'sendBeacon', message: NETWORK_MESSAGE }],
    'no-restricted-imports': [
      'error',
      {
        patterns: [
          { group: ['node:*'], message: 'The engine and the source run in the browser; no Node built-ins.' },
          { group: ['react', 'react-dom', 'react/*', 'react-dom/*'], message: 'The engine holds no UI framework.' },
          { group: ['axios'], message: NETWORK_MESSAGE },
        ],
      },
    ],
  },
}

// A later `no-restricted-imports` or `no-restricted-globals` replaces an earlier one for the same file, so the
// blocks below are listed from the general to the specific and each repeats every pattern its files need.
type Pattern = { group: string[]; message: string }
const NET: Pattern[] = (networkFree.rules?.['no-restricted-imports'] as [string, { patterns: Pattern[] }])[1].patterns

const seam = (group: string[], where: string): Pattern => ({
  group,
  message: `UPSTREAM_SEAM: ${group[0]} is imported only by ${where} (constitution R-XIII).`,
})
const JOLT_ADAPTER = 'src/engine/physics/jolt/**'
const RECAST_ADAPTER = 'src/engine/nav/recast/**'
const JOLT = seam(['jolt-physics', 'jolt-physics/*'], JOLT_ADAPTER)
const RECAST = seam(['recast-navigation', 'recast-navigation/*', '@recast-navigation/*'], `${RECAST_ADAPTER} and ${WASM_LOADER}`)
const THIRD: Pattern = { group: ['**/third_party/**', 'third_party/**'], message: 'Vendored code is copied into the tree, never imported (CITY-PACKAGE-R005).' }
const THREE: Pattern = { group: ['three', 'three/*'], message: 'Game rules and the server are headless: no three (CITY-ARCH-R013).' }
const RENDER: Pattern = {
  group: ['**/engine/render/**', '**/engine/scene3d/**', '**/engine/core/render3d/**', '**/engine/core/render3d'],
  message: 'Game rules import nothing from the renderer (CITY-ARCH-R013).',
}
const SOURCE: Pattern = { group: ['**/source/**', '**/source'], message: 'The step, the arch folder and game rules import nothing from src/source (CITY-ARCH-R013).' }

const DOM = ['document', 'window', 'HTMLElement'].map((name) => ({ name, message: 'Game rules and the server are headless: no DOM global (CITY-ARCH-R013).' }))

const imports = (patterns: Pattern[]): Linter.RuleEntry => ['error', { patterns }]
const GAME_FILES = ['src/game/**/*.ts']
const GAME_IGNORES = ['src/game/ui/**', 'src/game/hud/**', 'src/game/renderer/**']

/** Files whose math, clock and randomness are refused: the step-reachable files of the spec. */
export const SIM_FILES = ['src/engine/runtime/step.ts', 'src/engine/core/sim.ts', 'src/engine/core/traffic.ts', 'src/engine/core/transit.ts', 'src/engine/physics/**/*.ts', 'src/engine/nav/**/*.ts']

/** Files whose output both a client and the server compute: the step-reachable files, the arch kernels and the game. */
export const SIM_MATH_FILES = [...SIM_FILES, 'src/engine/arch/**/*.ts', 'src/game/**/*.ts']

const TRIG = ['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2', 'exp', 'expm1', 'log', 'log1p', 'log2', 'log10', 'pow', 'hypot', 'cbrt', 'sinh', 'cosh', 'tanh']

const MATH_MESSAGES = TRIG.map((property) => ({ object: 'Math', property, message: `Non-exact Math call ${property}; simulation math comes from src/engine/arch/detmath.ts (dsin/dcos/datan2/dexp/dlog/dpow) or the allowed exact operators.` }))

const MATH_RULES: { 'no-restricted-properties': Linter.RuleEntry; 'no-restricted-syntax': Linter.RuleEntry } = {
  'no-restricted-properties': ['error', ...MATH_MESSAGES] as Linter.RuleEntry,
  'no-restricted-syntax': ['error', { selector: "BinaryExpression[operator='**']", message: 'The ** operator is not IEEE-exact; use dpow from src/engine/arch/detmath.ts or explicit multiplication.' }] as Linter.RuleEntry,
}

const CLOCK_PROPERTIES = [
  { object: 'Math', property: 'random', message: 'Simulation steps read no unseeded random value; draw from the seeded generator of src/engine/core/prng.ts.' },
  { object: 'Date', property: 'now', message: 'Time inside a step is state.tick * TICK_MS only; no Date.now().' },
  { object: 'performance', property: 'now', message: 'Time inside a step is state.tick * TICK_MS only; no performance.now().' },
]

const CLOCK_GLOBALS = [
  { name: 'Date', message: 'Time inside a step is state.tick * TICK_MS only; no Date.' },
  { name: 'setTimeout', message: 'Simulation steps never schedule wall-clock work.' },
  { name: 'setInterval', message: 'Simulation steps never schedule wall-clock work.' },
]

// Determinism (CITY-RUNTIME-R002.1, CITY-ARCH-R015).

/** The rule block `boundaries` (CITY-ARCH-R013) and the seam rules of CITY-ARCH-R020.3, in one ordered list. */
export const boundaries: Linter.Config[] = [
  // spec: CITY-ARCH-R013, CITY-ARCH-R020.3
  { files: ['src/**/*.ts'], rules: { 'no-restricted-imports': imports([THIRD, JOLT, RECAST]) } },
  { files: ['src/engine/**/*.ts', 'src/source/**/*.ts'], rules: { 'no-restricted-imports': imports([...NET, THIRD, JOLT, RECAST]) } },
  {
    files: GAME_FILES,
    ignores: GAME_IGNORES,
    rules: {
      'no-restricted-imports': imports([THIRD, JOLT, RECAST, THREE, RENDER, SOURCE]),
      'no-restricted-globals': ['error', ...DOM],
    },
  },
  {
    files: ['src/server/**/*.ts'],
    rules: { 'no-restricted-imports': imports([THIRD, JOLT, RECAST, THREE]), 'no-restricted-globals': ['error', ...DOM] },
  },
  { files: ['src/engine/runtime/step.ts', 'src/engine/arch/**/*.ts'], rules: { 'no-restricted-imports': imports([...NET, THIRD, JOLT, RECAST, SOURCE]) } },
  { files: [JOLT_ADAPTER], rules: { 'no-restricted-imports': imports([...NET, THIRD, RECAST]) } },
  { files: [RECAST_ADAPTER], rules: { 'no-restricted-imports': imports([...NET, THIRD, JOLT]) } },
  { files: [WASM_LOADER], rules: { 'no-restricted-imports': imports([THIRD, JOLT, SOURCE]) } },
]

/** The selectors of the rule block `nodeMaterialsOnly` (CITY-RENDER-R001.2): no raw shader material in the engine. */
const NODE_ONLY: { selector: string; message: string }[] = [
  { selector: "NewExpression[callee.name=/^(ShaderMaterial|RawShaderMaterial)$/]", message: 'NODE_MATERIALS_ONLY: build a node material (three/tsl), not a raw shader (CITY-RENDER-R001.2).' },
  { selector: "MemberExpression[property.name='onBeforeCompile']", message: 'NODE_MATERIALS_ONLY: onBeforeCompile patches GLSL; use a node material (CITY-RENDER-R001.2).' },
  { selector: "Property[key.name='onBeforeCompile']", message: 'NODE_MATERIALS_ONLY: onBeforeCompile patches GLSL; use a node material (CITY-RENDER-R001.2).' },
]

/** The rule block `nodeMaterialsOnly`: `ShaderMaterial`, `RawShaderMaterial` and `onBeforeCompile` are refused in `src/engine/`. */
export const nodeMaterialsOnly: Linter.Config = {
  // spec: CITY-RENDER-R001.2
  files: ['src/engine/**/*.ts'],
  rules: { 'no-restricted-syntax': ['error', ...NODE_ONLY] },
}

/**
 * The rule block `simDeterminism` (CITY-RUNTIME-R002.1, CITY-ARCH-R015).
 *
 * Two halves, mirroring the spec: the math refusals (CITY-ARCH-R015) cover the
 * step-reachable files, the arch kernels and `src/game/**` — the game files are
 * where the spec's caller chain (`step` -> any game system -> `detmath`)
 * reaches. The clock and unseeded-random refusals (CITY-RUNTIME-R002.1) cover
 * the step-reachable files only — the DOM/display layers of `src/game/` are not
 * steps. Rendering, audio and the DOM may use `Math` freely, so the math
 * refusals are turned off for those folders, keeping the clock rules.
 */
export const simDeterminism: Linter.Config[] = [
  // spec: CITY-RUNTIME-R002.1, CITY-ARCH-R015
  // One block for the step-reachable files: math refusals and clock refusals in
  // the same block (a later block would replace them for the same files).
  {
    files: SIM_FILES,
    ignores: [WASM_LOADER],
    rules: {
      'no-restricted-properties': ['error', ...MATH_MESSAGES, ...CLOCK_PROPERTIES],
      'no-restricted-globals': ['error', ...CLOCK_GLOBALS],
      'no-restricted-syntax': ['error', { selector: "BinaryExpression[operator='**']", message: 'The ** operator is not IEEE-exact; use dpow from src/engine/arch/detmath.ts or explicit multiplication.' }],
    },
  },
  // Arch kernels and game rules: math refusals only; the clock refusals cover the step-reachable files above.
  {
    files: ['src/engine/arch/**/*.ts', 'src/game/**/*.ts'],
    ignores: [WASM_LOADER],
    rules: MATH_RULES,
  },
  // Rendering, audio and the DOM may use Math freely: the math refusals are
  // turned off for these folders, keeping the clock and randomness rules.
  {
    files: ['src/game/ui/**/*.ts', 'src/game/hud/**/*.ts', 'src/game/renderer/**/*.ts', 'src/game/rendering/**/*.ts', 'src/game/audio/**/*.ts'],
    rules: {
      'no-restricted-properties': 'off',
      'no-restricted-syntax': 'off',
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
  ...boundaries,
  nodeMaterialsOnly,
  ...simDeterminism,
)
