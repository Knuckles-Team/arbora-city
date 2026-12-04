/**
 * @file png.mjs
 * @description PNG header reading for the kit build: the pixel size of a baked or authored texture.
 */
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

/** Width and height from a PNG header, or null when the bytes are not a PNG. */
export function pngSize(buf) {
  if (buf.length < 24 || PNG_MAGIC.some((b, i) => buf[i] !== b)) return null
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}
