// <GAME-NETWORKING-BW-OPT-R001>
/** Run-length compresses a byte message. Output is pairs of (count, value). */
export class OptimizationCompressor {
  compress(data: Uint8Array): Uint8Array {
    const out: number[] = [];
    for (let i = 0; i < data.length; ) {
      let run = 1;
      while (i + run < data.length && data[i + run] === data[i] && run < 255) run++;
      out.push(run, data[i]!);
      i += run;
    }
    return Uint8Array.from(out);
  }
  decompress(data: Uint8Array): Uint8Array {
    const out: number[] = [];
    for (let i = 0; i + 1 < data.length; i += 2) for (let k = 0; k < data[i]!; k++) out.push(data[i + 1]!);
    return Uint8Array.from(out);
  }
}
