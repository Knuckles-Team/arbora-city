export declare const DEV_HOST_PORT: number
export declare const UPSTREAM_TIMEOUT_MS: number
export declare const MCP_PROTOCOL_VERSION: string
export declare const HOST_SCRIPT: string
export declare function loadOperations(path?: string): Map<string, string>
export interface McpClient {
  callTool(name: string, args: unknown, signal?: AbortSignal): Promise<unknown>
  readonly sessionId: string | null
}
export declare function createMcpClient(options: { url: string; token?: string | null; fetchImpl?: typeof fetch }): McpClient
export interface DevHost {
  url: string
  port: number
  close(): Promise<void>
}
export declare function createDevHost(options: {
  arboraUrl: string
  token?: string | null
  port?: number
  host?: string
  log?: (line: string) => void
  fetchImpl?: typeof fetch
}): Promise<DevHost>
export declare function openInBrowser(url: string): void
export declare function startDevSession(options: {
  arboraUrl: string
  token: string | null
  query?: Record<string, string>
}): Promise<{ page: string; devHost: DevHost; close(): Promise<void> }>
export declare function parseFlags(argv: readonly string[]): Record<string, string | true>
