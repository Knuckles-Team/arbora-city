// spec: CITY-SOURCE-R010.2, CITY-SOURCE-R010.3
/**
 * @file control.test.ts
 * @description CITY-SOURCE-R010.2 — each control method maps to one listed
 * operation and parses every result with its schema. The transport is a
 * recording stub serving the fixture in tests/fixtures/arbora/; every method
 * records exactly one call with the stated operation and parameters, and
 * each fixture parses with its wire schema and the mapped engine value with
 * its engine-side schema.
 *
 * CITY-SOURCE-R010.3 — every control write asks Arbora for a plan: the first
 * call carries `require_plan: true` and no `execute`; a reply with no
 * `plan_ref` raises `PLAN_MISSING`; the confirm carries `plan_ref` and
 * `execute: true`; the heartbeat never carries `require_plan`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource } from '../../src/source/arbora'
import { SourceError } from '../../src/source/errors'
import {
  toolPageWireSchema,
  approvalListWireSchema,
  approvalItemWireSchema,
  proposalListWireSchema,
  toolListSchema,
  approvalListSchema,
  approvalItemSchema,
  proposalListSchema,
} from '../../src/source/schemas'
import type { AvatarHeartbeat } from '../../src/engine/core/types'

const fixture = (name: string): unknown =>
  JSON.parse(readFileSync(join(process.cwd(), 'tests', 'fixtures', 'arbora', name), 'utf8'))

const TOOLS_PAGE = fixture('tools.page.json')
const APPROVALS_PAGE = fixture('approvals.page.json')
const APPROVAL = fixture('approval.json')
const PROPOSALS_PAGE = fixture('proposals.page.json')

describe('CITY-SOURCE-R010.2 — the control methods', () => {
  // spec: CITY-SOURCE-R010.2
  it('each_method_calls_its_operation_with_its_params', async () => {
    const calls: Array<{ op: string; params: Record<string, unknown> }> = []
    const invoke = vi.fn(async (op: string, params: Record<string, unknown>) => {
      calls.push({ op, params })
      if (op === 'fleet.catalog.list') return TOOLS_PAGE
      if (op === 'approvals.list') return APPROVALS_PAGE
      if (op === 'approvals.get') return APPROVAL
      if (op === 'evolution.proposals.list') return PROPOSALS_PAGE
      return { status: 'preview', plan_ref: 'p-1', summary: 'one write' }
    })
    const source = createArboraSource({ invoke })

    // Reads.
    const tools = await source.tools('nextcloud-mcp')
    expect(calls).toContainEqual({ op: 'fleet.catalog.list', params: { servers: ['nextcloud-mcp'], kinds: ['tool'], limit: 100 } })
    expect(tools.map((t) => t.name)).toEqual(['list-issues', 'create-issue'])

    const approvals = await source.approvals({ state: 'pending' })
    expect(calls).toContainEqual({ op: 'approvals.list', params: { state: 'pending' } })
    expect(approvals.map((a) => a.id)).toEqual(['appr-1', 'appr-2'])
    // The fleet.call item carries its server from params.server; the other does not.
    expect(approvals[0].server).toBe('nextcloud-mcp')
    expect(approvals[1].server).toBeUndefined()

    await source.approvals()
    expect(calls).toContainEqual({ op: 'approvals.list', params: {} })

    const approval = await source.approval('appr-1')
    expect(calls).toContainEqual({ op: 'approvals.get', params: { id: 'appr-1' } })
    expect(approval.server).toBe('nextcloud-mcp')

    const proposals = await source.proposals()
    expect(calls).toContainEqual({ op: 'evolution.proposals.list', params: { limit: 100 } })
    expect(proposals.map((p) => p.id)).toEqual(['prop-1', 'prop-2'])

    // Writes: every control write carries the request control `require_plan:
    // true` and no `execute` (CITY-SOURCE-R010.3).
    const tool = await source.callTool('nextcloud-mcp', 'list-issues', { limit: 20 })
    expect(tool).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'fleet.call', params: { server: 'nextcloud-mcp', tool: 'list-issues', arguments: { limit: 20 }, require_plan: true } })

    const decision = await source.decideApproval('appr-1', { decision: 'granted', planDigest: 'sha256:appr-1-v1', reason: 'approved' })
    expect(decision).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'approvals.decide', params: { id: 'appr-1', decision: 'granted', plan_digest: 'sha256:appr-1-v1', reason: 'approved', require_plan: true } })

    const proposal = await source.decideProposal('prop-1', { decision: 'approve', proposalDigest: 'sha256:prop-1-v1', reason: 'ship it' })
    expect(proposal).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'evolution.proposals.decide', params: { proposal_id: 'prop-1', decision: 'approve', proposal_digest: 'sha256:prop-1-v1', reason: 'ship it', require_plan: true } })

    // Every method in the block records exactly one call.
    expect(invoke).toHaveBeenCalledTimes(8)
  })

  // spec: CITY-SOURCE-R010.3
  it('control_writes_preview_with_require_plan_then_execute', async () => {
    const HEARTBEAT: AvatarHeartbeat = {
      avatarId: 'control-test-avatar',
      position: { x: 1, z: 2 },
      heading: 0.5,
      activity: 'walking',
      timestamp: 1000,
      zone: 'control-test-zone',
    }
    const calls: Array<{ op: string; params: Record<string, unknown> }> = []
    const answers: unknown[] = [
      { status: 'preview', plan_ref: 'p-1', summary: 'the write', expires_at: 1733100000000 },
      { status: 'done', value: { ran: true } },
      { status: 'done', value: { ran: true } },
      { accepted: true, revision: 3 },
    ]
    let index = 0
    const source = createArboraSource({
      invoke: (op, params) => {
        calls.push({ op, params })
        return Promise.resolve(answers[index++])
      },
    })

    // The first call carries `require_plan: true` and no `execute`; the
    // plan's expiry becomes `expiresAt`.
    expect(await source.callTool('srv', 'tool', { a: 1 })).toEqual({ status: 'preview', planRef: 'p-1', summary: 'the write', expiresAt: 1733100000000 })
    expect(calls[0].op).toBe('fleet.call')
    expect(calls[0].params).toMatchObject({ server: 'srv', tool: 'tool', arguments: { a: 1 }, require_plan: true })
    expect(calls[0].params).not.toHaveProperty('execute')

    // A reply with no `plan_ref` raises PLAN_MISSING: no control write
    // completes in one call.
    const missing = await source.callTool('srv', 'tool', { a: 1 }).then(
      () => null,
      (err: unknown) => err,
    )
    expect(missing).toBeInstanceOf(SourceError)
    expect((missing as SourceError).code).toBe('PLAN_MISSING')
    expect((missing as SourceError).op).toBe('fleet.call')

    // The confirm carries `plan_ref` and `execute: true`, resending the same
    // operation and parameters; it carries no `require_plan`.
    expect(await source.confirm('p-1')).toEqual({ status: 'done', value: { ran: true } })
    expect(calls[2].op).toBe('fleet.call')
    expect(calls[2].params).toMatchObject({ server: 'srv', tool: 'tool', arguments: { a: 1 }, plan_ref: 'p-1', execute: true })
    expect(calls[2].params).not.toHaveProperty('require_plan')

    // The heartbeat never carries `require_plan`.
    expect(await source.heartbeat(HEARTBEAT)).toEqual({ accepted: true, revision: 3 })
    expect(calls[3].op).toBe('fleet.city.presence.heartbeat')
    expect(calls[3].params).not.toHaveProperty('require_plan')
    expect(calls[3].params).toMatchObject({ execute: true })
  })

  it('each fixture parses with its wire schema and maps a contract-valid engine value', () => {
    // The fixtures are the transport's own wire shapes; they parse with the
    // source's wire schemas and the mapped engine values with its engine schemas.
    const tools = toolPageWireSchema.parse(TOOLS_PAGE)
    expect(toolListSchema.parse(tools.tools)).toHaveLength(2)

    const approvals = approvalListWireSchema.parse(APPROVALS_PAGE)
    const mapped = approvals.approvals.map((a) => {
      const { params, ...rest } = a
      const server = a.op === 'fleet.call' ? (params?.server ?? undefined) : undefined
      return { ...rest, ...(server !== undefined ? { server } : {}) }
    })
    expect(approvalListSchema.parse(mapped)).toHaveLength(2)

    const approval = approvalItemWireSchema.parse(APPROVAL)
    const approvalMapped = (() => {
      const { params, ...rest } = approval
      const server = approval.op === 'fleet.call' ? (params?.server ?? undefined) : undefined
      return { ...rest, ...(server !== undefined ? { server } : {}) }
    })()
    expect(approvalItemSchema.parse(approvalMapped).server).toBe('nextcloud-mcp')

    const proposals = proposalListWireSchema.parse(PROPOSALS_PAGE)
    expect(proposalListSchema.parse(proposals.proposals)).toHaveLength(2)
  })
})
