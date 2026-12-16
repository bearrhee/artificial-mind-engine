import type { Server } from 'node:http';

export interface SandboxAppOptions {
  /** Optional API key required via X-AME-API-Key on all endpoints except GET /, /v1/health, /v1/livez, /v1/readyz, and /v1/presets. */
  apiKey?: string;
  /** Pluggable persistence mode: 'memory' (default), or 'file'. */
  storageMode?: 'memory' | 'file';
  /** Target JSON persistence path when storageMode === 'file'. */
  storagePath?: string;
}

export declare function createSandboxApp(options?: SandboxAppOptions): Server;
