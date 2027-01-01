/**
 * @file seal.ts
 * @description CITY-RUNTIME-R004.5: save text is compressed and may be
 * encrypted with a player passphrase. The text is compressed with the
 * browser compression stream at level `fast` (default), `balanced` or
 * `small`; with a passphrase the compressed bytes are sealed with AES-GCM
 * under a PBKDF2 key (310000 iterations, a random 16-byte salt), and the
 * text with a random 12-byte nonce. The salt and nonce are stored with the
 * save; the passphrase and key are never stored or logged. A wrong
 * passphrase refuses `SAVE_DECRYPT_FAILED` and leaves the save intact.
 */
// spec: CITY-RUNTIME-R004.5

/** A refused save. */
export class SaveRefusal extends Error {
  readonly code = 'SAVE_DECRYPT_FAILED'
  constructor(message: string) {
    super(`SAVE_DECRYPT_FAILED: ${message}`)
    this.name = 'SaveRefusal'
  }
}

/** The compression levels a save may seal at; `fast` is the default. */
export type SealLevel = 'fast' | 'balanced' | 'small'

/** The options of one seal. */
export interface SealOptions {
  /** The compression level; `fast` when absent. */
  level?: SealLevel
  /** The player passphrase; absent seals without encryption. */
  passphrase?: string
}

// spec: CITY-RUNTIME-R004.5 — the constants and the codec map.

/** The PBKDF2 iteration count of the key derivation. */
export const PBKDF2_ITERATIONS = 310000
/** The salt length of the key derivation, in bytes. */
export const SALT_BYTES = 16
/** The AES-GCM nonce length, in bytes. */
export const NONCE_BYTES = 12

/**
 * The browser compression stream exposes formats, not levels; the seal
 * levels pick the codec: `fast` the raw deflate stream, `balanced` the
 * deflate stream and `small` the gzip stream.
 */
const CODECS: Record<SealLevel, string> = {
  fast: 'deflate-raw',
  balanced: 'deflate',
  small: 'gzip',
}

/** The envelope a sealed save stores: the codec, the salt and nonce, the data. */
interface SealEnvelope {
  v: 1
  kind: 'compressed' | 'encrypted'
  codec: string
  salt?: string
  nonce?: string
  data: string
}

// spec: CITY-RUNTIME-R004.5 — the entry points.

/** Compresses one save text, and encrypts it when a passphrase is given. */
export async function seal(text: string, options: SealOptions = {}): Promise<string> {
  const codec = CODECS[options.level ?? 'fast']
  const compressed = await compressText(text, codec)
  if (options.passphrase === undefined) {
    return JSON.stringify({ v: 1, kind: 'compressed', codec, data: toBase64(compressed) } satisfies SealEnvelope)
  }
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(SALT_BYTES))
  const nonce = globalThis.crypto.getRandomValues(new Uint8Array(NONCE_BYTES))
  const key = await deriveKey(options.passphrase, salt)
  const cipher = await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, compressed)
  const envelope: SealEnvelope = { v: 1, kind: 'encrypted', codec, salt: toBase64(salt), nonce: toBase64(nonce), data: toBase64(new Uint8Array(cipher)) }
  return JSON.stringify(envelope)
}

/**
 * Opens one sealed save text: it decrypts with the passphrase when the save
 * is encrypted, decompresses, and returns the save text. A text that is not
 * a seal envelope passes through unchanged. A wrong passphrase refuses
 * `SAVE_DECRYPT_FAILED` and leaves the save intact.
 */
export async function unseal(text: string, passphrase?: string): Promise<string> {
  const envelope = readEnvelope(text)
  if (envelope === null) return text
  let data = fromBase64(envelope.data)
  if (envelope.kind === 'encrypted') {
    if (passphrase === undefined || envelope.salt === undefined || envelope.nonce === undefined) {
      throw new SaveRefusal('the sealed save needs its passphrase')
    }
    const key = await deriveKey(passphrase, fromBase64(envelope.salt))
    let plain: ArrayBuffer
    try {
      plain = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv: fromBase64(envelope.nonce) }, key, data)
    } catch {
      throw new SaveRefusal('the passphrase does not open the save')
    }
    data = new Uint8Array(plain)
  }
  return decompressBytes(data, envelope.codec)
}

// spec: CITY-RUNTIME-R004.5 — the plumbing.

/** Reads the seal envelope of a text; null when the text is not sealed. */
function readEnvelope(text: string): SealEnvelope | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch {
    return null
  }
  if (parsed === null || typeof parsed !== 'object') return null
  const candidate = parsed as Partial<SealEnvelope>
  if (candidate.v !== 1 || typeof candidate.data !== 'string') return null
  if (candidate.kind !== 'compressed' && candidate.kind !== 'encrypted') return null
  if (typeof candidate.codec !== 'string' || !Object.values(CODECS).includes(candidate.codec)) return null
  return candidate as SealEnvelope
}

/** The PBKDF2 key of one passphrase and salt. */
async function deriveKey(passphrase: string, salt: Uint8Array<ArrayBuffer>): Promise<CryptoKey> {
  const material = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(passphrase), 'PBKDF2', false, ['deriveKey'])
  return globalThis.crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

/** Compresses or decompresses one text through the browser compression stream. */
async function compressText(text: string, codec: string): Promise<Uint8Array<ArrayBuffer>> {
  const stream = new CompressionStream(codec as CompressionFormat)
  const writer = stream.writable.getWriter()
  const writing = writer.write(new TextEncoder().encode(text)).then(() => writer.close())
  const bytes = await drain(stream.readable)
  await writing
  return bytes
}

async function decompressBytes(bytes: Uint8Array<ArrayBuffer>, codec: string): Promise<string> {
  const stream = new DecompressionStream(codec as CompressionFormat)
  const writer = stream.writable.getWriter()
  const writing = writer.write(bytes).then(() => writer.close())
  const out = await drain(stream.readable)
  await writing
  return new TextDecoder().decode(out)
}

/** Reads one readable stream to its end. */
async function drain(readable: ReadableStream<Uint8Array>): Promise<Uint8Array<ArrayBuffer>> {
  const reader = readable.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    total += value.byteLength
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

function toBase64(bytes: Uint8Array): string {
  let binary = ''
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary)
}

function fromBase64(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}
