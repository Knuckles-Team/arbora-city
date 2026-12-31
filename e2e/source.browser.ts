/**
 * @file source.browser.ts
 * @description CITY-SOURCE-R010.6: control writes preview, then execute.
 * The suite mounts the embed page over the recording stub transport of
 * `e2e/fixtures/arboraStub.ts`, then runs one tool call, one approval
 * decision and one proposal decision through the source module: every write
 * reaches the stub twice, in order, first with `require_plan: true` and then
 * with `plan_ref` and `execute: true`.
 */
// spec: CITY-SOURCE-R010.6
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { CONTROL_OPS, STUB_INIT_SCRIPT, type StubWrite } from './fixtures/arboraStub'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// spec: CITY-SOURCE-R010.6
test('control_writes_preview_then_execute', async ({ page }) => {
  test.setTimeout(300_000)
  await page.addInitScript(STUB_INIT_SCRIPT)
  await page.goto('/?seed=42')
  // The page mounts over the stub transport: LIVE means the injected host won.
  await expect(page.getByTestId('mode-badge')).toHaveText('LIVE', { timeout: 60_000 })

  const writes = await page.evaluate(async (root: string): Promise<StubWrite[]> => {
    const w = window as unknown as {
      __stubTransport: { invoke(op: string, params: Record<string, unknown>): Promise<unknown> }
      __writes: StubWrite[]
    }
    // The source module of the repository, driven over the page's recording
    // transport with the signed-in capability the control rows assume.
    const mod = await import(/* @vite-ignore */ `/@fs${root}/src/source/index.ts`)
    const source = mod.createArboraSource(w.__stubTransport, { signedInUser: true })

    // One write: the preview must hold a plan, the confirm runs it.
    const run = async (write: Promise<{ status: string; planRef?: string }>): Promise<void> => {
      const outcome = await write
      if (outcome.status !== 'preview' || !outcome.planRef) throw new Error('the control write returned no plan')
      await source.confirm(outcome.planRef)
    }
    await run(source.callTool('srv-1', 'echo', { text: 'hello' }))
    await run(source.decideApproval('ap-1', { decision: 'granted', planDigest: 'digest-1', reason: 'browser proof' }))
    await run(source.decideProposal('pr-1', { decision: 'approve', proposalDigest: 'digest-2', reason: 'browser proof' }))

    return w.__writes
  }, ROOT)

  const control = writes.filter((c) => (CONTROL_OPS as readonly string[]).includes(c.op))
  expect(control).toHaveLength(6)
  for (const op of CONTROL_OPS) {
    const pair = control.filter((c) => c.op === op)
    expect(pair, `${op} recorded twice`).toHaveLength(2)
    // The preview comes first: the plan is required and nothing ran yet.
    expect(pair[0]!.params).toMatchObject({ require_plan: true })
    expect(pair[0]!.params['execute']).toBeUndefined()
    // Then the same op carries the plan reference and runs.
    expect(pair[1]!.params).toMatchObject({ execute: true })
    expect(typeof pair[1]!.params['plan_ref']).toBe('string')
  }
})
