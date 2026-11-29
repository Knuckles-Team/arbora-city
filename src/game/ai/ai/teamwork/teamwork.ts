// GAME-AI-TEAMWORK-R002
// Teamwork core: Coordinate team actions and formations

import type { TeamMember, TeamState, TeamCommand, TeamActionResult, TeamFormation } from './types.js';

export function executeTeamCommand(
  members: TeamMember[],
  command: TeamCommand,
  leaderId: string,
): TeamActionResult {
  if (command.issuedBy !== leaderId) {
    return { success: false, reason: 'Not authorized', membersAffected: [] };
  }

  const affected: string[] = [];

  switch (command.type) {
    case 'move_to': {
      if (!command.targetPosition) {
        return { success: false, reason: 'No target position', membersAffected: [] };
      }
      for (const member of members) {
        if (member.isAlive) {
          member.position.x = command.targetPosition.x;
          member.position.z = command.targetPosition.z;
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team moved', membersAffected: affected };
    }

    case 'attack': {
      for (const member of members) {
        if (member.isAlive && member.ammo > 0) {
          member.targetId = command.targetId;
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team attacking', membersAffected: affected };
    }

    case 'defend': {
      for (const member of members) {
        if (member.isAlive) {
          member.targetId = undefined;
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team defending', membersAffected: affected };
    }

    case 'retreat': {
      for (const member of members) {
        if (member.isAlive) {
          member.targetId = undefined;
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team retreating', membersAffected: affected };
    }

    case 'dispers': {
      for (const member of members) {
        if (member.isAlive) {
          member.targetId = undefined;
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team dispersed', membersAffected: affected };
    }

    case 'form_up': {
      for (const member of members) {
        if (member.isAlive) {
          affected.push(member.id);
        }
      }
      return { success: true, reason: 'Team formed up', membersAffected: affected };
    }
  }

  return { success: false, reason: 'Unknown command', membersAffected: [] };
}

export function getTeamState(members: TeamMember[]): TeamState {
  const alive = members.filter((m) => m.isAlive);
  if (alive.length === 0) return 'dispersed';
  if (alive.every((m) => m.health < 20)) return 'retreating';
  if (alive.some((m) => m.targetId)) return 'engaged';
  if (alive.every((m) => m.targetId === undefined)) return 'idle';
  return 'moving';
}

export function calculateTeamHealth(members: TeamMember[]): { total: number; average: number; count: number } {
  const alive = members.filter((m) => m.isAlive);
  const total = alive.reduce((sum, m) => sum + m.health, 0);
  return {
    total,
    average: alive.length > 0 ? total / alive.length : 0,
    count: alive.length,
  };
}
