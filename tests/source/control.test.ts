// spec: CITY-SOURCE-R010.2
/**
 * @file control.test.ts
 * @description CITY-SOURCE-R010.2 — each control method maps to one listed
 * operation and parses every result with its schema. The transport is a
 * recording stub serving the fixture in tests/fixtures/arbora/; every method
 * records exactly one call with the stated operation and parameters, and
 * each fixture parses with its wire schema and the mapped engine value with
 * its engine-side schema.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { createArboraSource } from '../../src/source/arbora'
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

    // Writes.
    const tool = await source.callTool('nextcloud-mcp', 'list-issues', { limit: 20 })
    expect(tool).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'fleet.call', params: { server: 'nextcloud-mcp', tool: 'list-issues', arguments: { limit: 20 } } })

    const decision = await source.decideApproval('appr-1', { decision: 'granted', planDigest: 'sha256:appr-1-v1', reason: 'approved' })
    expect(decision).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'approvals.decide', params: { id: 'appr-1', decision: 'granted', plan_digest: 'sha256:appr-1-v1', reason: 'approved' } })

    const proposal = await source.decideProposal('prop-1', { decision: 'approve', proposalDigest: 'sha256:prop-1-v1', reason: 'ship it' })
    expect(proposal).toEqual({ status: 'preview', planRef: 'p-1', summary: 'one write' })
    expect(calls).toContainEqual({ op: 'evolution.proposals.decide', params: { proposal_id: 'prop-1', decision: 'approve', proposal_digest: 'sha256:prop-1-v1', reason: 'ship it' } })

    // Every method in the block records exactly one call.
    expect(invoke).toHaveBeenCalledTimes(8)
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
