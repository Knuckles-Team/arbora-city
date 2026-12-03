#!/usr/bin/env node
// spec: CITY-PACKAGE-R008
// Lists the spec rows that are ready to build: not yet landed, with every
// dependency landed. Reads specs/*/requirements.md, the computed
// specs/*/status.json (`pipelines-hook spec-status --write`) and the
// milestone owner table of specs/README.md.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const ROW = /^\|\s*`(CITY-[A-Z-]+-R\d+(?:\.\d+)*)`\s*\|(.*)\|(.*)\|\s*$/
const ID = /CITY-[A-Z-]+-R\d+(?:\.\d+)*/g
const DONE = new Set(['LANDED', 'VERIFIED'])

export function parseRows(specsDir) {
  const rows = new Map()
  for (const dir of readdirSync(specsDir).sort()) {
    const file = join(specsDir, dir, 'requirements.md')
    if (!existsSync(file)) continue
    for (const line of readFileSync(file, 'utf8').split('\n')) {
      const m = ROW.exec(line)
      if (!m) continue
      const [, id, req, acc] = m
      const title = (/\*\*(.+?)\*\*/.exec(req)?.[1] ?? '').replace(/\.$/, '')
      const dep = /Depends:\s*(.*?)(?:\.\s|\.?\s*$)/.exec(req)
      const depends = dep ? [...new Set(dep[1].match(ID) ?? [])].filter((d) => d !== id) : []
      const test = /`([^`]+::[^`]+)`/.exec(acc)?.[1] ?? null
      const files = [...new Set([...req.matchAll(/`((?:src|planet-engine|kit|scripts|e2e|bin)\/[^`\s:]+)/g)].map((x) => x[1]))]
      rows.set(id, { id, owner: dir, title, depends, test, files })
    }
  }
  return rows
}

export function readStates(specsDir) {
  const states = new Map()
  for (const dir of readdirSync(specsDir)) {
    const file = join(specsDir, dir, 'status.json')
    if (!existsSync(file)) continue
    const doc = JSON.parse(readFileSync(file, 'utf8'))
    for (const r of doc.requirements ?? []) states.set(r.id, r.delivery_state)
  }
  return states
}

export function readMilestones(readme) {
  const owners = new Map()
  const section = readme.split(/^## Milestone owners\s*$/m)[1]
  if (!section) return owners
  for (const line of section.split('\n')) {
    const m = /^\|\s*(\d+)\s*\|\s*([^|]+)\|/.exec(line)
    if (!m) continue
    for (const o of m[2].split(',')) owners.set(o.trim().replace(/`/g, ''), Number(m[1]))
  }
  return owners
}

export function check(rows) {
  const problems = []
  for (const r of rows.values()) {
    for (const d of r.depends) if (!rows.has(d)) problems.push(`${r.id}: depends on missing ${d}`)
    if (!r.test) problems.push(`${r.id}: no path::name test`)
  }
  const color = new Map()
  const visit = (id, stack) => {
    color.set(id, 1)
    stack.push(id)
    for (const d of rows.get(id)?.depends ?? []) {
      if (!rows.has(d)) continue
      if (color.get(d) === 1) problems.push(`cycle: ${[...stack.slice(stack.indexOf(d)), d].join(' -> ')}`)
      else if (!color.get(d)) visit(d, stack)
    }
    stack.pop()
    color.set(id, 2)
  }
  for (const id of rows.keys()) if (!color.get(id)) visit(id, [])
  return problems
}

export function readyRows(rows, states, milestones) {
  const children = new Map()
  for (const id of rows.keys()) {
    const parent = id.replace(/\.\d+$/, '')
    if (parent !== id && rows.has(parent)) children.set(parent, [...(children.get(parent) ?? []), id])
  }
  const memo = new Map()
  const done = (id) => {
    if (memo.has(id)) return memo.get(id)
    memo.set(id, false)
    const kids = children.get(id)
    const value = kids ? kids.every(done) : DONE.has(states.get(id))
    memo.set(id, value)
    return value
  }
  const depth = new Map()
  const level = (id) => {
    if (depth.has(id)) return depth.get(id)
    depth.set(id, 0)
    const d = 1 + Math.max(-1, ...(rows.get(id)?.depends ?? []).filter((x) => rows.has(x)).map(level))
    depth.set(id, d)
    return d
  }
  const ready = []
  for (const r of rows.values()) {
    if (children.has(r.id) || done(r.id)) continue
    if (!r.depends.every((d) => rows.has(d) && done(d))) continue
    ready.push({ ...r, milestone: milestones.get(r.owner) ?? 99, depth: level(r.id) })
  }
  const natural = (a, b) => a.localeCompare(b, 'en', { numeric: true })
  return ready.sort((a, b) => a.milestone - b.milestone || a.depth - b.depth || natural(a.id, b.id))
}

function main(argv) {
  const root = process.cwd()
  const specsDir = join(root, 'specs')
  const arg = (name) => {
    const i = argv.indexOf(name)
    return i >= 0 ? argv[i + 1] : undefined
  }
  const rows = parseRows(specsDir)
  if (argv.includes('--check')) {
    const problems = check(rows)
    for (const p of problems) console.error(p)
    console.log(`${rows.size} rows, ${problems.length} problems`)
    return problems.length ? 1 : 0
  }
  const states = readStates(specsDir)
  if (states.size === 0) {
    console.error('No specs/*/status.json found: run `pipelines-hook spec-status --write` first.')
    return 2
  }
  let ready = readyRows(rows, states, readMilestones(readFileSync(join(specsDir, 'README.md'), 'utf8')))
  const owner = arg('--owner')
  if (owner) ready = ready.filter((r) => r.owner === owner)
  const milestone = arg('--milestone')
  if (milestone !== undefined) ready = ready.filter((r) => r.milestone === Number(milestone))
  ready = ready.slice(0, Number(arg('--limit') ?? 20))
  if (argv.includes('--json')) console.log(JSON.stringify(ready, null, 2))
  else for (const r of ready) console.log(`M${r.milestone} ${r.id}  ${r.title}\n    files: ${r.files.join(', ') || '-'}\n    test:  ${r.test ?? '-'}`)
  return 0
}

if (import.meta.url === `file://${process.argv[1]}`) process.exitCode = main(process.argv.slice(2))
