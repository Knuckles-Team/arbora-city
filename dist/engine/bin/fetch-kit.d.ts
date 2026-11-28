#!/usr/bin/env node
export declare const EXIT: {
    readonly ok: 0;
    readonly usage: 2;
    readonly digest: 3;
    readonly download: 4;
};
/** Parse the command line; returns the options or a usage message. */
export declare function parseKitArgs(argv: string[]): {
    out: string;
    from?: string;
} | {
    usage: string;
};
//# sourceMappingURL=fetch-kit.d.ts.map