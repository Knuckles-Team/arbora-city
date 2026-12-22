#!/usr/bin/env node
/**
 * Look for the kit a tag already released, so a repeated release run keeps it (CITY-PACKAGE-R003.4).
 *
 *   TAG=v<version> GITHUB_REPOSITORY=<owner/name> GITHUB_SHA=<sha> node scripts/released-kit.mjs
 *
 * It writes `reuse=false` to `$GITHUB_OUTPUT` when the tag has no release, and `reuse=true` when its release holds
 * the kit this commit built, whole and unchanged. The bytes of a kit differ between machines, so the check compares
 * the attached files with each other and never with a new build. It changes nothing. Exits 1 with
 * `KIT_RELEASE_UNREADABLE`, `KIT_RELEASE_INCOMPLETE` or `KIT_RELEASE_MISMATCH`.
 */
// spec: CITY-PACKAGE-R003.4
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { appendFileSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'

class Refusal extends Error {}

const run = (command, args) => spawnSync(command, args, { maxBuffer: 1 << 26 })

/** The names of the files attached to the release of `tag`, or null when the tag has no release. */
function attached(repo, tag) {
  const r = run('gh', ['api', `repos/${repo}/releases/tags/${tag}`])
  if (r.status === 0) return JSON.parse(r.stdout.toString()).assets.map((asset) => asset.name)
  if (/\(HTTP 404\)/.test(r.stderr.toString())) return null
  throw new Refusal(`KIT_RELEASE_UNREADABLE: cannot read the release of ${tag}: ${r.stderr.toString().trim()}`)
}

/** True when the release of `tag` holds the whole kit of `commit`, false when the tag has no release. */
function releasedKit({ repo, tag, commit }) {
  const version = tag.slice(1)
  const tarball = `arbora-city-kit-${version}.tar.gz`
  const names = [tarball, 'assets.lock.json', 'kit.json']
  const have = attached(repo, tag)
  if (have === null) return false
  const missing = names.filter((name) => !have.includes(name))
  if (missing.length > 0) throw new Refusal(`KIT_RELEASE_INCOMPLETE: the release of ${tag} holds no ${missing.join(', ')}`)

  const work = mkdtempSync(join(tmpdir(), 'released-kit-'))
  try {
    const patterns = names.flatMap((name) => ['--pattern', name])
    const got = run('gh', ['release', 'download', tag, '--repo', repo, '--dir', work, ...patterns])
    if (got.status !== 0) throw new Refusal(`KIT_RELEASE_UNREADABLE: cannot download the kit of ${tag}: ${got.stderr.toString().trim()}`)
    const mismatch = (what) => new Refusal(`KIT_RELEASE_MISMATCH: the release of ${tag} ${what}`)
    const bytes = readFileSync(join(work, tarball))
    let pointer
    try {
      pointer = JSON.parse(readFileSync(join(work, 'kit.json'), 'utf8'))
    } catch {
      throw mismatch('holds a kit.json that is not JSON')
    }
    if (pointer?.commit !== commit) throw mismatch(`holds the kit of commit ${pointer?.commit}, not ${commit}`)
    const url = `https://github.com/${repo}/releases/download/${tag}/${tarball}`
    if (pointer.version !== version || pointer.url !== url) throw mismatch('holds a kit.json for another release')
    if (pointer.bytes !== bytes.length || pointer.sha256 !== createHash('sha256').update(bytes).digest('hex')) {
      throw mismatch('holds a tarball that differs from its kit.json')
    }
    const lock = run('tar', ['-xzOf', join(work, tarball), 'assets.lock.json'])
    if (lock.status !== 0 || !lock.stdout.equals(readFileSync(join(work, 'assets.lock.json')))) {
      throw mismatch('holds an assets.lock.json that differs from the one in its tarball')
    }
    return true
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
}

const { TAG: tag, GITHUB_REPOSITORY: repo, GITHUB_SHA: commit, GITHUB_OUTPUT: output } = process.env
try {
  if (!/^v\d/.test(tag ?? '') || !repo || !commit || !output) throw new Refusal('usage: TAG, GITHUB_REPOSITORY, GITHUB_SHA and GITHUB_OUTPUT must be set')
  const reuse = releasedKit({ repo, tag, commit })
  appendFileSync(output, `reuse=${reuse}\n`)
  console.log(reuse ? `released-kit: ${tag} already holds the kit of this commit; it is kept` : `released-kit: ${tag} has no release yet`)
} catch (error) {
  if (!(error instanceof Refusal)) throw error
  console.error(`::error::${error.message}. Nothing released.`)
  process.exit(1)
}
