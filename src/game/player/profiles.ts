// spec: GAME-PLAYER-PROFILES-R001
// spec: GAME-PLAYER-PROFILES-R002
// spec: GAME-PLAYER-PROFILES-R003
// spec: GAME-PLAYER-PROFILES-R004
// spec: GAME-PLAYER-PROFILES-R005
// spec: GAME-PLAYER-PROFILES-R006
// spec: GAME-PLAYER-PROFILES-R007
// spec: GAME-PLAYER-PROFILES-R008

import { type PlayerProfile, type PlayerId, type PlayerName } from './types.js';

const MAX_NAME_LENGTH = 20;
const MAX_BIO_LENGTH = 200;

const profiles: Map<PlayerId, PlayerProfile> = new Map();
let nextId = 1;

export function createProfile(name: PlayerName): PlayerProfile {
  const id = `player-${nextId++}`;
  const now = Date.now();
  const profile: PlayerProfile = {
    id,
    name,
    avatarColor: '#ffffff',
    avatarParts: [],
    bio: '',
    badgeId: null,
    blockedPlayers: [],
    createdAt: now,
    updatedAt: now,
  };
  profiles.set(id, profile);
  return profile;
}

export function editDisplayName(profileId: PlayerId, newName: PlayerName): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  if (newName.length > MAX_NAME_LENGTH) return null;
  profile.name = newName;
  profile.updatedAt = Date.now();
  return profile;
}

export function setAvatarColor(profileId: PlayerId, color: string): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  profile.avatarColor = color;
  profile.updatedAt = Date.now();
  return profile;
}

export function addAvatarPart(profileId: PlayerId, part: string): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  if (!profile.avatarParts.includes(part)) {
    profile.avatarParts.push(part);
  }
  profile.updatedAt = Date.now();
  return profile;
}

export function setBio(profileId: PlayerId, bio: string): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  if (bio.length > MAX_BIO_LENGTH) return null;
  profile.bio = bio;
  profile.updatedAt = Date.now();
  return profile;
}

export function getProfile(profileId: PlayerId): PlayerProfile | null {
  return profiles.get(profileId) ?? null;
}

export function getAllProfiles(): PlayerProfile[] {
  return Array.from(profiles.values());
}

export function blockPlayer(profileId: PlayerId, targetId: PlayerId): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  if (!profile.blockedPlayers.includes(targetId)) {
    profile.blockedPlayers.push(targetId);
    profile.updatedAt = Date.now();
  }
  return profile;
}

export function isBlocked(profileId: PlayerId, targetId: PlayerId): boolean {
  const profile = profiles.get(profileId);
  if (!profile) return true;
  return profile.blockedPlayers.includes(targetId);
}

export function setBadge(profileId: PlayerId, badgeId: string): PlayerProfile | null {
  const profile = profiles.get(profileId);
  if (!profile) return null;
  profile.badgeId = badgeId;
  profile.updatedAt = Date.now();
  return profile;
}
