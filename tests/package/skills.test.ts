// spec: CITY-PACKAGE-R010
/**
 * @file skills.test.ts
 * @description CITY-PACKAGE-R010: the repository skills exist, their frontmatter is gradeable,
 * their bodies stay short, and every relative link in them and in `CLAUDE.md` resolves to a
 * tracked file.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, posix, relative } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const SKILLS = [
  'arbora-city-development',
  'city-engine-threejs',
  'city-game-systems',
  'city-planet-rust',
  'city-client-server',
  'city-performance',
  'arbora-city-kit',
  'city-playtest-debug',
  'city-game-audit',
  'city-evidence',
  'city-pr-evidence',
  'city-ui-demo',
]
const SKILLS_DIR = join(REPO_ROOT, 'skills')
const MAX_DESCRIPTION = 1024
const MAX_BODY_LINES = 300
const FENCED = /^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?^ {0,3}\1[ \t]*$/gm
const LINK = /\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g
const SCHEME = /^[a-z][a-z0-9+.-]*:/i

interface SkillDocument {
  frontmatter: Record<string, string>
  body: string
}

/** Split a SKILL.md into its top-level frontmatter keys and its body. */
const parseSkill = (text: string): SkillDocument => {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(text)
  if (!match) return { frontmatter: {}, body: text }
  const frontmatter: Record<string, string> = {}
  const lines = match[1].split('\n')
  for (let i = 0; i < lines.length; i++) {
    const key = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(lines[i])
    if (!key) continue
    let value = key[2].trim()
    if (/^[>|][+-]?$/.test(value)) {
      const block: string[] = []
      while (i + 1 < lines.length && (/^\s+\S/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
        block.push(lines[++i].trim())
      }
      value = value.startsWith('>') ? block.filter(Boolean).join(' ') : block.join('\n')
    } else {
      value = value.replace(/^(['"])(.*)\1$/, '$2')
    }
    frontmatter[key[1]] = value
  }
  return { frontmatter, body: match[2] }
}

const markdownUnder = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return markdownUnder(path)
    return name.endsWith('.md') ? [path] : []
  })

const trackedFiles = (): Set<string> =>
  new Set(execFileSync('git', ['ls-files', '-z'], { cwd: REPO_ROOT, encoding: 'utf8' }).split('\0').filter(Boolean))

/** Relative link targets of one Markdown file, as repository-relative POSIX paths. */
const relativeTargets = (file: string): string[] => {
  const prose = readFileSync(file, 'utf8').replace(FENCED, '')
  const base = relative(REPO_ROOT, dirname(file)).split('\\').join('/')
  const out: string[] = []
  for (const [, destination] of prose.matchAll(LINK)) {
    if (SCHEME.test(destination) || destination.startsWith('#') || destination.startsWith('//')) continue
    const path = decodeURIComponent(destination.split('#')[0].split('?')[0])
    if (!path) continue
    out.push(posix.normalize(posix.join(base, path)))
  }
  return out
}

describe('repository skills', () => {
  // spec: CITY-PACKAGE-R010
  it('every_skill_is_well_formed_and_its_links_resolve', () => {
    for (const name of SKILLS) {
      const file = join(SKILLS_DIR, name, 'SKILL.md')
      expect(existsSync(file), `skills/${name}/SKILL.md exists`).toBe(true)
      const { frontmatter, body } = parseSkill(readFileSync(file, 'utf8'))
      expect(frontmatter.name, `${name} frontmatter name`).toBe(name)
      expect(frontmatter.skill_type, `${name} skill_type`).toBe('skill')
      const description = frontmatter.description ?? ''
      expect(description.length, `${name} description is present`).toBeGreaterThan(0)
      expect(description.length, `${name} description length`).toBeLessThan(MAX_DESCRIPTION)
      expect(description, `${name} description says when to use it`).toContain('Use when')
      expect(body.split('\n').length, `${name} body lines`).toBeLessThanOrEqual(MAX_BODY_LINES)
    }

    const tracked = trackedFiles()
    const documents = [join(REPO_ROOT, 'CLAUDE.md'), ...SKILLS.flatMap((name) => markdownUnder(join(SKILLS_DIR, name)))]
    const broken = documents.flatMap((file) =>
      relativeTargets(file)
        .filter((target) => !tracked.has(target))
        .map((target) => `${relative(REPO_ROOT, file)} -> ${target}`),
    )
    expect(broken).toEqual([])

    const claude = readFileSync(join(REPO_ROOT, 'CLAUDE.md'), 'utf8')
    expect(claude).toContain('](AGENTS.md)')
    for (const name of SKILLS) expect(claude, `CLAUDE.md lists ${name}`).toContain(`skills/${name}/SKILL.md`)
  })
})
