// spec: GAME-AI-MISSION-PLAY-R001
// spec: GAME-AI-MISSION-PLAY-R002
// spec: GAME-AI-MISSION-PLAY-R005
// Mission core: Create, track, and complete missions

import type { Mission, MissionObjective, MissionResult } from './types.js';

const MAX_ACTIVE_MISSIONS = 3;

export function createMission(
  id: string,
  title: string,
  objectives: Omit<MissionObjective, 'currentCount'>[],
  agentId: string,
  giverId: string,
): Mission {
  const typedObjectives: MissionObjective[] = objectives.map((o, i) => ({
    ...o,
    id: `${o.id || `obj-${i}`}`,
    currentCount: 0,
    completed: false,
  }));

  return {
    id,
    title,
    description: title,
    type: 'exploration',
    priority: 'normal',
    status: 'available',
    objectives: typedObjectives,
    reward: { xp: 100, items: [] },
    assignedTo: agentId,
    giverId,
    startTime: Date.now(),
    failConditions: [],
  };
}

export function assignMission(mission: Mission, agentId: string): boolean {
  if (mission.status !== 'available') return false;
  mission.status = 'active';
  mission.assignedTo = agentId;
  mission.startTime = Date.now();
  return true;
}

export function updateObjective(mission: Mission, objectiveId: string, progress: number): boolean {
  const obj = mission.objectives.find((o) => o.id === objectiveId);
  if (!obj) return false;

  obj.currentCount = (obj.currentCount ?? 0) + progress;

  if (obj.requiredCount && obj.currentCount >= obj.requiredCount) {
    obj.completed = true;
  }

  return obj.completed;
}

export function completeMission(mission: Mission): MissionResult {
  if (mission.status !== 'active') {
    return { mission, success: false, reward: { xp: 0, items: [] } };
  }

  const allCompleted = mission.objectives.every((o) => o.completed);
  if (!allCompleted) {
    return { mission, success: false, reward: { xp: 0, items: [] } };
  }

  mission.status = 'completed';

  return {
    mission,
    success: true,
    reward: mission.reward ?? { xp: 0, items: [] },
  };
}

export function failMission(mission: Mission, reason: string): boolean {
  if (mission.failConditions.includes(reason)) {
    mission.status = 'failed';
    return true;
  }
  return false;
}

export function canTakeMoreMissions(activeCount: number): boolean {
  return activeCount < MAX_ACTIVE_MISSIONS;
}
