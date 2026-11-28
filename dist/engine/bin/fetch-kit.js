#!/usr/bin/env node
/**
 * @file fetch-kit.ts
 * @description `arbora-city-kit --out <dir> [--from <tarball>]`: fetch and
 * verify the asset kit at host build time. Exit codes: 0 success, 2 usage
 * error, 3 digest mismatch, 4 download failure.
 */
import { parseArgs } from 'node:util';
export const EXIT = { ok: 0, usage: 2, digest: 3, download: 4 };
/** Parse the command line; returns the options or a usage message. */
export function parseKitArgs(argv) {
    try {
        const { values } = parseArgs({ args: argv, options: { out: { type: 'string' }, from: { type: 'string' } }, strict: true });
        if (!values.out)
            return { usage: 'usage: arbora-city-kit --out <dir> [--from <tarball>]' };
        return { out: values.out, from: values.from };
    }
    catch (err) {
        return { usage: `${String(err instanceof Error ? err.message : err)}\nusage: arbora-city-kit --out <dir> [--from <tarball>]` };
    }
}
function main() {
    const parsed = parseKitArgs(process.argv.slice(2));
    if ('usage' in parsed) {
        process.stderr.write(`${parsed.usage}\n`);
        return EXIT.usage;
    }
    process.stderr.write('arbora-city-kit: fetching the kit is not available in this build\n');
    return 1;
}
if (import.meta.url === `file://${process.argv[1]}`)
    process.exit(main());
//# sourceMappingURL=fetch-kit.js.map