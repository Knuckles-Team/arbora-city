// GAME-ANTICHEAT-SERVER test — Kick functionality
// spec: GAME-ANTICHEAT-SERVER-R004
import { describe, it, expect } from 'vitest';
import {
  shouldKick,
  kickPlayer,
  kickOnPositionDrift,
  kickOnTickDrift,
  kickOnMultipleViolations,
  KICK_POSITION_DRIFT_THRESHOLD,
  KICK_TICK_DRIFT_THRESHOLD,
  KICK_SEVERITY_MIN,
} from '../../../src/anticheat/server';
import type { KickResult, KickReason } from '../../../src/anticheat/server';

describe('GAME-ANTICHEAT-SERVER-R004 — Kick functionality', () => {
  describe('shouldKick', () => {
    it('should kick on HIGH severity', () => {
      expect(shouldKick('HIGH')).toBe(true);
    });

    it('should kick on CRITICAL severity', () => {
      expect(shouldKick('CRITICAL')).toBe(true);
    });

    it('should not kick on LOW severity', () => {
      expect(shouldKick('LOW')).toBe(false);
    });

    it('should not kick on MEDIUM severity', () => {
      expect(shouldKick('MEDIUM')).toBe(false);
    });

    it('should kick on severity equal to threshold', () => {
      expect(shouldKick(KICK_SEVERITY_MIN)).toBe(true);
    });

    it('should handle unknown severity gracefully', () => {
      // Unknown severity: indexOf returns -1, which is < order.indexOf('HIGH') = 2
      expect(shouldKick('UNKNOWN')).toBe(false);
    });

    it('should handle empty string severity', () => {
      expect(shouldKick('')).toBe(false);
    });

    it('should order severities correctly', () => {
      // LOW < MEDIUM < HIGH < CRITICAL
      expect(shouldKick('LOW')).toBe(false);
      expect(shouldKick('MEDIUM')).toBe(false);
      expect(shouldKick('HIGH')).toBe(true);
      expect(shouldKick('CRITICAL')).toBe(true);
    });
  });

  describe('kickPlayer', () => {
    it('should kick a player with HIGH severity', () => {
      const result = kickPlayer('player-1', 'Cheating detected', 'HIGH');
      expect(result.kicked).toBe(true);
      expect(result.playerId).toBe('player-1');
      expect(result.reason).toBe('Cheating detected');
    });

    it('should kick a player with CRITICAL severity', () => {
      const result = kickPlayer('player-1', 'Exploit detected', 'CRITICAL');
      expect(result.kicked).toBe(true);
      expect(result.playerId).toBe('player-1');
    });

    it('should not kick with LOW severity', () => {
      const result = kickPlayer('player-1', 'Minor infraction', 'LOW');
      expect(result.kicked).toBe(false);
      expect(result.playerId).toBe('player-1');
      expect(result.reason).toBe('');
    });

    it('should not kick with MEDIUM severity', () => {
      const result = kickPlayer('player-1', 'Suspicious behavior', 'MEDIUM');
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should kick with default HIGH severity', () => {
      // No severity argument → defaults to 'HIGH'
      const result = kickPlayer('player-1', 'Auto-kick');
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Auto-kick');
    });

    it('should include player ID in result', () => {
      const result = kickPlayer('unique-player-id', 'Test reason', 'HIGH');
      expect(result.playerId).toBe('unique-player-id');
    });
  });

  describe('kickOnPositionDrift', () => {
    it('should kick when drift exceeds threshold', () => {
      const result = kickOnPositionDrift('player-1', KICK_POSITION_DRIFT_THRESHOLD + 1);
      expect(result.kicked).toBe(true);
      expect(result.playerId).toBe('player-1');
      expect(result.reason).toContain('Position drift');
    });

    it('should not kick when drift is at the threshold boundary', () => {
      const result = kickOnPositionDrift('player-1', KICK_POSITION_DRIFT_THRESHOLD);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should not kick for small drift', () => {
      const result = kickOnPositionDrift('player-1', 1);
      expect(result.kicked).toBe(false);
    });

    it('should not kick for zero drift', () => {
      const result = kickOnPositionDrift('player-1', 0);
      expect(result.kicked).toBe(false);
    });

    it('should include drift value in reason message', () => {
      const drift = KICK_POSITION_DRIFT_THRESHOLD + 50;
      const result = kickOnPositionDrift('player-1', drift);
      expect(result.reason).toContain(String(drift));
    });

    it('should handle large drift values', () => {
      const result = kickOnPositionDrift('player-1', 99999);
      expect(result.kicked).toBe(true);
    });
  });

  describe('kickOnTickDrift', () => {
    it('should kick when tick drift exceeds threshold', () => {
      const result = kickOnTickDrift('player-1', KICK_TICK_DRIFT_THRESHOLD + 1);
      expect(result.kicked).toBe(true);
      expect(result.reason).toContain('Tick drift');
    });

    it('should not kick when tick drift is at the boundary', () => {
      const result = kickOnTickDrift('player-1', KICK_TICK_DRIFT_THRESHOLD);
      expect(result.kicked).toBe(false);
    });

    it('should not kick for small tick drift', () => {
      const result = kickOnTickDrift('player-1', 1);
      expect(result.kicked).toBe(false);
    });

    it('should not kick for zero tick drift', () => {
      const result = kickOnTickDrift('player-1', 0);
      expect(result.kicked).toBe(false);
    });

    it('should include tick drift value in reason', () => {
      const drift = KICK_TICK_DRIFT_THRESHOLD + 10;
      const result = kickOnTickDrift('player-1', drift);
      expect(result.reason).toContain(String(drift));
    });

    it('should handle large tick drift', () => {
      const result = kickOnTickDrift('player-1', 999);
      expect(result.kicked).toBe(true);
    });
  });

  describe('kickOnMultipleViolations', () => {
    it('should not kick on empty reasons', () => {
      const result = kickOnMultipleViolations('player-1', []);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should kick on the highest severity reason', () => {
      const reasons: KickReason[] = [
        { reason: 'Low issue', severity: 'LOW' },
        { reason: 'High issue', severity: 'HIGH' },
        { reason: 'Medium issue', severity: 'MEDIUM' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('High issue');
    });

    it('should kick on CRITICAL severity', () => {
      const reasons: KickReason[] = [
        { reason: 'Low', severity: 'LOW' },
        { reason: 'Critical', severity: 'CRITICAL' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Critical');
    });

    it('should kick when highest severity is HIGH', () => {
      const reasons: KickReason[] = [
        { reason: 'Medium only', severity: 'MEDIUM' },
        { reason: 'High only', severity: 'HIGH' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('High only');
    });

    it('should not kick when only LOW severity', () => {
      const reasons: KickReason[] = [
        { reason: 'Low warning', severity: 'LOW' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(false);
    });

    it('should not kick when only MEDIUM severity', () => {
      const reasons: KickReason[] = [
        { reason: 'Medium warning', severity: 'MEDIUM' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(false);
    });

    it('should select CRITICAL over HIGH when both present', () => {
      const reasons: KickReason[] = [
        { reason: 'High', severity: 'HIGH' },
        { reason: 'Critical', severity: 'CRITICAL' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.reason).toBe('Critical');
      expect(result.kicked).toBe(true);
    });

    it('should handle multiple HIGH severities', () => {
      const reasons: KickReason[] = [
        { reason: 'High first', severity: 'HIGH' },
        { reason: 'High second', severity: 'HIGH' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      // Should pick one of them
      expect(['High first', 'High second']).toContain(result.reason);
    });

    it('should return non-kick result when highest is below threshold', () => {
      const reasons: KickReason[] = [
        { reason: 'Low', severity: 'LOW' },
        { reason: 'Medium', severity: 'MEDIUM' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(false);
    });
  });

  describe('Constants', () => {
    it('should define position drift kick threshold', () => {
      expect(KICK_POSITION_DRIFT_THRESHOLD).toBe(100);
    });

    it('should define tick drift kick threshold', () => {
      expect(KICK_TICK_DRIFT_THRESHOLD).toBe(30);
    });

    it('should define minimum severity for auto-kick', () => {
      expect(KICK_SEVERITY_MIN).toBe('HIGH');
    });
  });
});
