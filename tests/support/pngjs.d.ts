/** The part of `pngjs` the kit tests and the golden suite use. */
declare module 'pngjs' {
  export class PNG {
    constructor(options?: { width: number; height: number })
    width: number
    height: number
    data: Buffer
    static sync: { read(buffer: Uint8Array): PNG; write(png: PNG): Buffer }
  }
}
