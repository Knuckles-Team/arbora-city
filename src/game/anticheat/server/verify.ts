// <GAME-ANTICHEAT-SERVER-R003>
// Client state verification — verifies the client state matches the server state.

import type {
  ClientStateReport,
  ServerPlayerState,
  VerificationResult,
  ServerSyncReport,
  AntiCheatServerConfig,
} from './types.js';
import { DEFAULT_SERVER_CONFIG, positionDrift } from './types.js';
import { validatePosition } from './position.js';

/**
 * Verifies a client state report against the server's authoritative state.
 */
export function verifyClientState(
  clientReport: ClientStateReport,
  serverState: ServerPlayerState,
  config: Partial<AntiCheatServerConfig> = {},
): VerificationResult {
  const c = { ...DEFAULT_SERVER_CONFIG, ...config };

  // Check tick drift
  const tickDrift = Math.abs(clientReport.serverTick - serverState.tick);
  const tickValid = tickDrift <= c.maxTickDrift;

  // Check position drift
  const posDrift = positionDrift(
    clientReport.position,
    serverState.position,
  );
  const posValid = posDrift <= c.maxPositionDrift;

  return {
    valid: tickValid && posValid,
    tickDrift,
    positionDrift: Math.round(posDrift * 100) / 100,
  };
}

/**
 * Verifies client-server tick synchronization.
 */
export function verifySync(
  report: ClientStateReport,
  serverTick: number,
): ServerSyncReport {
  const tickDrift = Math.abs(report.serverTick - serverTick);

  return {
    playerId: report.playerId,
    clientTick: report.tick,
    serverTick,
    tickDrift,
    valid: tickDrift <= DEFAULT_SERVER_CONFIG.maxTickDrift,
  };
}

/**
 * Validates that a client's reported velocity is within expected bounds.
 */
export function verifyVelocity(
  clientReport: ClientStateReport,
  expectedMaxSpeed: number,
): boolean {
  const speed = magnitude(clientReport.velocity);
  return speed <= expectedMaxSpeed;
}

/**
 * Full verification combining position, tick, and velocity checks.
 */
export function fullVerification(
  clientReport: ClientStateReport,
  serverState: ServerPlayerState,
  expectedMaxSpeed: number,
): {
  position: VerificationResult;
  sync: ServerSyncReport;
  velocityValid: boolean;
  overallValid: boolean;
} {
  const position = verifyClientState(clientReport, serverState);
  const sync = verifySync(clientReport, serverState.tick);
  const velocityValid = verifyVelocity(clientReport, expectedMaxSpeed);

  return {
    position,
    sync,
    velocityValid,
    overallValid: position.valid && sync.valid && velocityValid,
  };
}

/**
 * Computes vector magnitude.
 */
export function magnitude(v: { x: number; y: number; z: number }): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}
