// CITY-PROGRESSION-R001.1 — Create a mission with objectives and rewards

import type { WorldPosition } from '../types/mode';

export interface MissionObjective {
  id: string;
  description: string;
  type: 'kill' | 'collect' | 'reach' | 'defend' | 'escort';
  target: number;
  progress: number;
  completed: boolean;
}

export interface MissionReward {
  type: 'xp' | 'credits' | 'item';
  amount: number;
  itemId?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  objectives: MissionObjective[];
  rewards: MissionReward[];
  status: 'available' | 'active' | 'completed' | 'failed';
  requiredLevel: number;
  giver: string;
  position?: WorldPosition;
}

const missions: Map<string, Mission> = new Map();
let nextId = 1;

/**
 * Create a mission.
 * CITY-PROGRESSION-R001.1
 */
export function createMission(title: string, description: string, objectives: Omit<MissionObjective, 'progress' | 'completed'>[], rewards: MissionReward[], requiredLevel: number = 1, giver: string = 'npc'): Mission {
  const id = `mission-${nextId++}`;
  const mission: Mission = {
    id,
    title,
    description,
    objectives: objectives.map(o => ({ ...o, progress: 0, completed: false })),
    rewards,
    status: 'available',
    requiredLevel,
    giver,
  };

  missions.set(id, mission);
  return mission;
}

/**
 * Get a mission by ID.
 */
export function getMission(id: string): Mission | undefined {
  return missions.get(id);
}

/**
 * Get all available missions.
 */
export function getAvailableMissions(): Mission[] {
  return Array.from(missions.values()).filter(m => m.status === 'available');
}

/**
 * Get all missions.
 */
export function getAllMissions(): Mission[] {
  return Array.from(missions.values());
}

/**
 * Remove a mission (for cleanup).
 */
export function removeMission(id: string): boolean {
  return missions.delete(id);
}

/**
 * Clear all missions (for testing).
 */
export function clearMissions(): void {
  missions.clear();
  nextId = 1;
}
