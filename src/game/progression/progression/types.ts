// <SPEC-ID>-R000

import { PlayerId } from '../../player/types.js';

/** An achievement definition */
export interface AchievementDefinition {
  id: string;
  name: string;
  description: string;
  category: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  triggerCondition: string;
  rewardId: string;
}

/** An unlocked achievement instance for a player */
export interface UnlockedAchievement {
  achievementId: string;
  unlockedAt: number;
  progress: number;
  total: number;
  claimed: boolean;
}

/** A trophy definition */
export interface TrophyDefinition {
  id: string;
  name: string;
  description: string;
  rarity: 'bronze' | 'silver' | 'gold' | 'platinum';
  requiredAchievementId: string;
}

/** An unlocked trophy for a player */
export interface UnlockedTrophy {
  trophyId: string;
  unlockedAt: number;
  synced: boolean;
}

/** A milestone definition */
export interface MilestoneDefinition {
  id: string;
  name: string;
  description: string;
  objectives: MilestoneObjective[];
  rewardId: string;
  isDaily: boolean;
  seasonId: string | null;
}

/** A single objective within a milestone */
export interface MilestoneObjective {
  type: string;
  target: number;
  current: number;
  completed: boolean;
}

/** A challenge definition (daily or seasonal) */
export interface ChallengeDefinition {
  id: string;
  type: 'daily' | 'seasonal';
  name: string;
  description: string;
  objectives: ChallengeObjective[];
  rewardId: string;
  expiresAt: number;
}

/** An objective within a challenge */
export interface ChallengeObjective {
  type: string;
  target: number;
  current: number;
  completed: boolean;
}

/** A daily challenge instance for a player */
export interface DailyChallenge {
  id: string;
  completed: boolean;
  rewardClaimed: boolean;
  objectives: ChallengeObjective[];
  expiresAt: number;
}

/** A seasonal event definition */
export interface SeasonalEvent {
  id: string;
  name: string;
  description: string;
  content: string[];
  rewards: SeasonalReward[];
  startAt: number;
  endAt: number;
  active: boolean;
}

/** A reward within a seasonal event */
export interface SeasonalReward {
  tier: number;
  rewardId: string;
  requirement: string;
}

/** A rank tier definition */
export interface RankTierDefinition {
  id: string;
  name: string;
  icon: string;
  minMmr: number;
  maxMmr: number;
  order: number;
}

/** A division within a rank tier */
export interface RankDivision {
  divisionId: string;
  tierId: string;
  name: string;
  order: number;
  mmrFloor: number;
  mmrCeiling: number;
}

/** A player's current rank state */
export interface PlayerRank {
  playerId: PlayerId;
  tierId: string;
  divisionId: string;
  mmr: number;
  wins: number;
  losses: number;
  decayWarning: boolean;
  decayActive: boolean;
  lastPlayedAt: number;
}

/** An XP requirement entry per level */
export interface XpRequirement {
  level: number;
  xpRequired: number;
  cumulativeXp: number;
}

/** A level-up bonus applied to a player */
export interface LevelUpBonus {
  statKey: string;
  bonusValue: number;
  accumulated: number;
}

/** XP display state */
export interface XpDisplayState {
  currentXp: number;
  xpToNextLevel: number;
  percentage: number;
  totalXp: number;
  level: number;
}

/** A milestone progression record */
export interface MilestoneProgress {
  milestoneId: string;
  objectives: MilestoneObjective[];
  completed: boolean;
  rewardClaimed: boolean;
  completedAt: number | null;
}
