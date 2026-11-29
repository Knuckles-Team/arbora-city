// spec: GAME-PLAYER-AVATAR-R001
// spec: GAME-PLAYER-AVATAR-R002
// spec: GAME-PLAYER-AVATAR-R003
// spec: GAME-PLAYER-AVATAR-R004

import { type PlayerId, type AvatarColor, type AvatarPart } from './types.js';
import { setAvatarColor, addAvatarPart, getProfile } from './profiles.js';

const VALID_COLORS: AvatarColor[] = [
  '#ff0000', '#00ff00', '#0000ff', '#ffff00',
  '#00ffff', '#ff00ff', '#ffffff', '#000000',
  '#ff8800', '#8800ff', '#ff4488', '#44ff88',
];

const VALID_PARTS: AvatarPart[] = [
  'head', 'torso', 'arms', 'legs', 'feet',
  'leftHand', 'rightHand', 'back',
];

export function selectAvatarPart(playerId: PlayerId, part: AvatarPart): boolean {
  if (!VALID_PARTS.includes(part)) return false;
  addAvatarPart(playerId, part);
  return true;
}

export function changeAvatarColor(playerId: PlayerId, color: AvatarColor): boolean {
  if (color.length !== 7 || !color.startsWith('#')) return false;
  if (!VALID_COLORS.includes(color)) return false;
  setAvatarColor(playerId, color);
  return true;
}

export function previewAvatar(playerId: PlayerId): {
  color: AvatarColor;
  parts: AvatarPart[];
  available: boolean;
} {
  const profile = getProfile(playerId);
  if (!profile) {
    return { color: '#ffffff', parts: [], available: false };
  }
  return { color: profile.avatarColor, parts: profile.avatarParts, available: true };
}

export function saveAvatar(playerId: PlayerId): boolean {
  const profile = getProfile(playerId);
  if (!profile) return false;
  profile.updatedAt = Date.now();
  return true;
}
