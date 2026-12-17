/**
 * @file pages.test.ts
 * @description CITY-PACKAGE-R014: the repository publishes a documentation site
 * under the shared shell.
 */
// spec: CITY-PACKAGE-R014
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = resolve(__dirname, '../..')
const read = (file: string): string => readFileSync(resolve(root, file), 'utf8')

describe('documentation site', () => {
  it('site_is_configured_for_the_shared_shell', () => {
    const config = read('mkdocs.yml')
    expect(config).toContain('INHERIT: .pipeline-theme/templates/mkdocs-theme/base.mkdocs.yml')
    expect(config).toContain('current: arbora-city')
    const workflow = read('.github/workflows/pages.yml')
    expect(workflow).toContain('pages_pipeline.yml@main')
    expect(workflow).toContain('shared_theme_enabled: true')
    expect(workflow).toContain('content_source: pages')
    expect(read('pages/index.md')).toMatch(/^# Arbora City/)
  })
})
