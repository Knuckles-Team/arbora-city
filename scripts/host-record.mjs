/**
 * @file host-record.mjs
 * @description The machine description stored beside every timing result (CITY-PACKAGE-R014.4).
 * A frame time without its host cannot be compared with another run.
 */
// spec: CITY-PACKAGE-R014.4
import os from 'node:os'

/**
 * Describe this machine for a timing report.
 * @param {string} renderer - The renderer string the browser reported, or `unknown`.
 * @returns {{ node: string, platform: string, arch: string, cpuModel: string, cpuCount: number, memoryGiB: number, load1: number, renderer: string, software: boolean }}
 */
export function hostRecord(renderer = 'unknown') {
  const cpus = os.cpus()
  return {
    node: process.versions.node,
    platform: os.platform(),
    arch: os.arch(),
    cpuModel: cpus[0]?.model ?? 'unknown',
    cpuCount: cpus.length,
    memoryGiB: Math.round(os.totalmem() / 2 ** 30),
    load1: Math.round(os.loadavg()[0] * 100) / 100,
    renderer,
    software: /swiftshader|llvmpipe|software|no-webgl/i.test(renderer),
  }
}
