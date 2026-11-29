// GAME-CITY-PARKS-R003

import { type CityPark, ParkType } from './place.js';

/** Park activity type. */
export const ParkActivity = {
  Walking: 0,
  Sitting: 1,
  Jogging: 2,
  Picnic: 3,
  Sports: 4,
  Playing: 5,
} as const;
export type ParkActivity = (typeof ParkActivity)[keyof typeof ParkActivity];

/** An active park activity. */
export interface ParkActivityInstance {
  /** Unique activity ID. */
  id: number;
  /** Activity type. */
  type: ParkActivity;
  /** Owning park ID. */
  parkId: number;
  /** Participant count. */
  participantCount: number;
  /** Duration of the activity (in ticks). */
  duration: number;
  /** Whether the activity is still active. */
  active: boolean;
}

/**
 * Start a park-specific activity at a park.
 * @param park - The park where the activity occurs.
 * @param activityType - Type of activity.
 * @param participantCount - Number of participants.
 * @param id - Activity instance ID.
 * @returns The created activity instance.
 */
export function startParkActivity(
  park: CityPark,
  activityType: ParkActivity,
  participantCount: number = 1,
  id: number = 0,
): ParkActivityInstance {
  // Validate activity is allowed for this park type
  if (!isActivityAllowedForPark(park.type, activityType)) {
    throw new Error(`Activity ${activityType} is not allowed in park type ${park.type}`);
  }

  park.visitorCount += participantCount;

  return {
    id,
    type: activityType,
    parkId: park.id,
    participantCount,
    duration: 0,
    active: true,
  };
}

/**
 * Update all active activities by one tick.
 * @param activities - All park activities.
 * @param ticks - Number of ticks.
 * @returns Number of activities that expired.
 */
export function updateActivities(activities: ParkActivityInstance[], ticks: number = 1): number {
  let expired = 0;

  for (const activity of activities) {
    if (!activity.active) continue;

    activity.duration += ticks;

    // Activities have a maximum duration
    const maxDuration = getMaxDuration(activity.type);
    if (activity.duration >= maxDuration) {
      activity.active = false;
      expired++;
    }
  }

  return expired;
}

/**
 * Check if an activity type is allowed for a park type.
 */
function isActivityAllowedForPark(parkType: ParkType, activity: ParkActivity): boolean {
  switch (parkType) {
    case ParkType.Playground:
      return activity === ParkActivity.Playing || activity === ParkActivity.Walking || activity === ParkActivity.Sitting;
    case ParkType.Garden:
      return activity === ParkActivity.Walking || activity === ParkActivity.Sitting || activity === ParkActivity.Picnic;
    case ParkType.SportsField:
      return activity === ParkActivity.Sports || activity === ParkActivity.Walking || activity === ParkActivity.Jogging;
    case ParkType.LakePark:
      return activity === ParkActivity.Walking || activity === ParkActivity.Sitting || activity === ParkActivity.Picnic;
    case ParkType.Forest:
      return activity === ParkActivity.Walking || activity === ParkActivity.Jogging || activity === ParkActivity.Picnic;
    default:
      return activity === ParkActivity.Walking;
  }
}

/**
 * Get the maximum duration for an activity type.
 */
function getMaxDuration(activity: ParkActivity): number {
  switch (activity) {
    case ParkActivity.Sitting: return 500;
    case ParkActivity.Picnic: return 300;
    case ParkActivity.Sports: return 400;
    case ParkActivity.Playing: return 200;
    case ParkActivity.Jogging: return 250;
    case ParkActivity.Walking: return 1000;
    default: return 500;
  }
}

/**
 * Get all active activities at a park.
 */
export function getActiveActivities(parkId: number, activities: ParkActivityInstance[]): ParkActivityInstance[] {
  return activities.filter(a => a.parkId === parkId && a.active);
}
