export declare const LOOPBACK_HOSTS: readonly string[]
export declare class DevHostNotLoopback extends Error {
  readonly code: 'DEV_HOST_NOT_LOOPBACK'
  readonly host: unknown
  constructor(host: unknown)
}
export declare function assertLoopback(host: unknown): string
export declare function hostFromArgv(argv: readonly string[]): string | true | undefined
export declare function guardArgvOrExit(argv: readonly string[]): void
