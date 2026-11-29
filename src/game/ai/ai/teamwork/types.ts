// GAME-AI-TEAMWORK-R001
// Teamwork types: Define teamwork-related interfaces and enums

export type TeamRole = 'leader' | 'scout' | 'combat' | 'support' | 'medic';
export type TeamState = 'idle' | 'moving' | 'engaged' | 'retreating' | 'dispersed';

export interface TeamMember {
  id: string;
  role: TeamRole;
  health: number;
  ammo: number;
  position: { x: number; y: number; z: number };
  targetId?: string;
  isAlive: boolean;
}

export interface TeamFormation {
  id: string;
  name: string;
  offsets: { x: number; z: number }[];
}

export interface TeamCommand {
  type: 'move_to' | 'attack' | 'defend' | 'retreat' | 'dispers' | 'form_up';
  targetPosition?: { x: number; z: number };
  targetId?: string;
  issuedBy: string;
  timestamp: number;
}

export interface TeamActionResult {
  success: boolean;
  reason: string;
  membersAffected: string[];
}
