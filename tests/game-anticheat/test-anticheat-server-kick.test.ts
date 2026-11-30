// spec: GAME-ANTICHEAT-SERVER-R004
// Server kick tests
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
} from '../../src/anticheat/server';
import type { KickReason } from '../../src/anticheat/server';

describe('GAME-ANTICHEAT-SERVER-R004 — Kick system', () => {
  describe('shouldKick', () => {
    it('should not kick for LOW severity', () => {
      expect(shouldKick('LOW')).toBe(false);
    });

    it('should not kick for MEDIUM severity', () => {
      expect(shouldKick('MEDIUM')).toBe(false);
    });

    it('should kick for HIGH severity', () => {
      expect(shouldKick('HIGH')).toBe(true);
    });

    it('should kick for CRITICAL severity', () => {
      expect(shouldKick('CRITICAL')).toBe(true);
    });

    it('should handle unknown severity gracefully', () => {
      expect(shouldKick('UNKNOWN' as any)).toBe(false);
    });
  });

  describe('kickPlayer', () => {
    it('should kick for HIGH severity', () => {
      const result = kickPlayer('player-1', 'Cheating', 'HIGH');
      expect(result.kicked).toBe(true);
      expect(result.playerId).toBe('player-1');
      expect(result.reason).toBe('Cheating');
    });

    it('should kick for CRITICAL severity', () => {
      const result = kickPlayer('player-1', 'Hacked', 'CRITICAL');
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Hacked');
    });

    it('should not kick for LOW severity', () => {
      const result = kickPlayer('player-1', 'Minor', 'LOW');
      expect(result.kicked).toBe(false);
      expect(result.playerId).toBe('player-1');
      expect(result.reason).toBe('');
    });

    it('should not kick for MEDIUM severity', () => {
      const result = kickPlayer('player-1', 'Suspicious', 'MEDIUM');
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should default to HIGH severity', () => {
      const result = kickPlayer('player-1', 'Unknown', undefined as any);
      // undefined falls through to default 'HIGH'
      // Actually, the default parameter is 'HIGH'
      expect(result.kicked).toBe(true);
    });
  });

  describe('kickOnPositionDrift', () => {
    it('should kick when drift exceeds threshold', () => {
      const result = kickOnPositionDrift('player-1', KICK_POSITION_DRIFT_THRESHOLD + 1);
      expect(result.kicked).toBe(true);
      expect(result.reason).toContain('Position drift');
      expect(result.reason).toContain('exceeds threshold');
    });

    it('should not kick within threshold', () => {
      const result = kickOnPositionDrift('player-1', KICK_POSITION_DRIFT_THRESHOLD - 1);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should not kick at exact threshold', () => {
      const result = kickOnPositionDrift('player-1', KICK_POSITION_DRIFT_THRESHOLD);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should include drift value in reason', () => {
      const result = kickOnPositionDrift('player-1', 200);
      expect(result.reason).toContain('200');
    });

    it('should handle player ID correctly', () => {
      const result = kickOnPositionDrift('unique-player', 101);
      expect(result.playerId).toBe('unique-player');
    });
  });

  describe('kickOnTickDrift', () => {
    it('should kick when tick drift exceeds threshold', () => {
      const result = kickOnTickDrift('player-1', KICK_TICK_DRIFT_THRESHOLD + 1);
      expect(result.kicked).toBe(true);
    });

    it('should not kick within threshold', () => {
      const result = kickOnTickDrift('player-1', KICK_TICK_DRIFT_THRESHOLD - 1);
      expect(result.kicked).toBe(false);
    });

    it('should not kick at exact threshold', () => {
      const result = kickOnTickDrift('player-1', KICK_TICK_DRIFT_THRESHOLD);
      expect(result.kicked).toBe(false);
    });

    it('should include tick drift value in reason', () => {
      const result = kickOnTickDrift('player-1', 100);
      expect(result.reason).toContain('Tick drift 100');
    });
  });

  describe('kickOnMultipleViolations', () => {
    it('should return not kicked for empty reasons', () => {
      const result = kickOnMultipleViolations('player-1', []);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('');
    });

    it('should kick for highest severity among reasons', () => {
      const reasons: KickReason[] = [
        { reason: 'Low issue', severity: 'LOW' },
        { reason: 'Critical hack', severity: 'CRITICAL' },
        { reason: 'Medium suspicion', severity: 'MEDIUM' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Critical hack');
    });

    it('should not kick when all reasons are LOW', () => {
      const reasons: KickReason[] = [
        { reason: 'Minor issue', severity: 'LOW' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(false);
    });

    it('should kick for HIGH severity', () => {
      const reasons: KickReason[] = [
        { reason: 'High violation', severity: 'HIGH' },
        { reason: 'Low issue', severity: 'LOW' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('High violation');
    });

    it('should kick for MEDIUM if it is the highest among non-kickable', () => {
      // MEDIUM is below KICK_SEVERITY_MIN (HIGH), so should not kick
      const reasons: KickReason[] = [
        { reason: 'Medium issue', severity: 'MEDIUM' },
        { reason: 'Low issue', severity: 'LOW' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(false);
      expect(result.reason).toBe('Medium issue');
    });

    it('should handle single HIGH reason', () => {
      const reasons: KickReason[] = [
        { reason: 'Single high', severity: 'HIGH' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Single high');
    });

    it('should handle single CRITICAL reason', () => {
      const reasons: KickReason[] = [
        { reason: 'Single critical', severity: 'CRITICAL' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      expect(result.reason).toBe('Single critical');
    });

    it('should preserve player ID', () => {
      const result = kickOnMultipleViolations('p99', [
        { reason: 'test', severity: 'HIGH' },
      ]);
      expect(result.playerId).toBe('p99');
    });

    it('should pick highest severity among equal severities', () => {
      const reasons: KickReason[] = [
        { reason: 'First high', severity: 'HIGH' },
        { reason: 'Second high', severity: 'HIGH' },
      ];
      const result = kickOnMultipleViolations('player-1', reasons);
      expect(result.kicked).toBe(true);
      // Should pick the first one since both have same severity
      expect(result.reason).toBe('First high');
    });
  });

  describe('constants', () => {
    it('should define correct position drift threshold', () => {
      expect(KICK_POSITION_DRIFT_THRESHOLD).toBe(100);
    });

    it('should define correct tick drift threshold', () => {
      expect(KICK_TICK_DRIFT_THRESHOLD).toBe(30);
    });

    it('should define correct minimum kick severity', () => {
      expect(KICK_SEVERITY_MIN).toBe('HIGH');
    });
  });
});
