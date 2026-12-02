// @ts-nocheck
/**
 * @file package.test.ts
 * @description CITY-PACKAGE: the engine package shape, imports, and extraction gates.
 */
// spec: CITY-PACKAGE
import { describe, expect, it } from 'vitest'
import { mountCity, createDemoSource } from '../../src/engine'
import type { CityHandle, MountOptions } from '../../src/engine'

describe('engine package shape', () => {
  it('exports mountCity as a function', () => {
    expect(typeof mountCity).toBe('function')
  })

  it('exports createDemoSource as a function', () => {
    expect(typeof createDemoSource).toBe('function')
  })

  it('createDemoSource returns a valid source', () => {
    const src = createDemoSource(42)
    expect(src).toBeDefined()
    expect(typeof src).toBe('object')
  })
})
