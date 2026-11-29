// spec: GAME-AI-MISSION-PLAY-R001
// Mission types: Define mission-related interfaces and enums

export type MissionStatus = 'available' | 'active' | 'completed' | 'failed' | 'abandoned';
export type MissionType = 'escort' | 'delivery' | 'combat' | 'exploration' | 'retrieval';
export type MissionPriority = 'urgent' | 'normal' | 'low';

export interface MissionObjective {
  id: string;
  description: string;
  completed: boolean;
  type: 'travel' | 'kill' | 'collect' | 'defend' | 'escort';
  requiredCount?: number;
  currentCount?: number;
  targetId?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  type: MissionType;
  priority: MissionPriority;
  status: MissionStatus;
  objectives: MissionObjective[];
  reward?: { xp: number; items: string[] };
  assignedTo: string; // agent ID
  giverId: string; // NPC ID
  startTime?: number;
  deadline?: number;
  failConditions: string[];
}

export interface MissionResult {
  mission: Mission;
  success: boolean;
  reward: { xp: number; items: string[] };
}
