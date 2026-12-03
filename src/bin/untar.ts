/**
 * @file untar.ts
 * @description A minimal reader for the ustar archives `scripts/pack-kit.mjs`
 * writes (CITY-PACKAGE-R003.3): regular files and directories only. A member
 * whose path is absolute or climbs out of the archive root is refused.
 */
// spec: CITY-PACKAGE-R003.3

export interface TarMember {
  path: string
  data: Uint8Array
}

/** The reason an archive was refused. */
export class TarError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TarError'
  }
}

const BLOCK = 512

function text(buf: Uint8Array, start: number, length: number): string {
  let end = start
  while (end < start + length && buf[end] !== 0) end++
  return new TextDecoder().decode(buf.subarray(start, end))
}

function octal(buf: Uint8Array, start: number, length: number): number {
  const raw = text(buf, start, length).trim()
  if (!/^[0-7]*$/.test(raw)) throw new TarError(`bad octal field "${raw}"`)
  return raw ? parseInt(raw, 8) : 0
}

/** A relative path with no `..`, no absolute root and no empty segment. */
function safePath(path: string): string {
  const clean = path.replace(/^\.\//, '').replace(/\/$/, '')
  const parts = clean.split('/')
  if (!clean || clean.startsWith('/') || parts.some((p) => p === '..' || p === '' || p === '.')) {
    throw new TarError(`unsafe member path "${path}"`)
  }
  return clean
}

/** The regular-file members of an uncompressed ustar archive, in archive order. */
export function readTar(archive: Uint8Array): TarMember[] {
  const members: TarMember[] = []
  let offset = 0
  while (offset + BLOCK <= archive.length) {
    const header = archive.subarray(offset, offset + BLOCK)
    if (header.every((b) => b === 0)) break
    const stored = octal(header, 148, 8)
    let sum = 0
    for (let i = 0; i < BLOCK; i++) sum += i >= 148 && i < 156 ? 32 : header[i]
    if (sum !== stored) throw new TarError(`bad header checksum at byte ${offset}`)
    const prefix = text(header, 345, 155)
    const name = text(header, 0, 100)
    const size = octal(header, 124, 12)
    const type = String.fromCharCode(header[156] || 48)
    const start = offset + BLOCK
    if (start + size > archive.length) throw new TarError(`truncated member "${name}"`)
    if (type === '0') members.push({ path: safePath(prefix ? `${prefix}/${name}` : name), data: archive.slice(start, start + size) })
    else if (type !== '5') throw new TarError(`unsupported member type "${type}" for "${name}"`)
    offset = start + Math.ceil(size / BLOCK) * BLOCK
  }
  return members
}
