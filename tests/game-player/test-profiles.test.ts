// <GAME-PLAYER-PROFILES-R001>-R001
// <GAME-PLAYER-PROFILES-R002>-R002
// <GAME-PLAYER-PROFILES-R003>-R003
// <GAME-PLAYER-PROFILES-R004>-R004
// <GAME-PLAYER-PROFILES-R005>-R005
// <GAME-PLAYER-PROFILES-R006>-R006
// <GAME-PLAYER-PROFILES-R007>-R007
// <GAME-PLAYER-PROFILES-R008>-R008
// <GAME-PLAYER-AVATAR-R001>-R001
// <GAME-PLAYER-AVATAR-R002>-R002
// <GAME-PLAYER-AVATAR-R003>-R003
// <GAME-PLAYER-AVATAR-R004>-R004

import { describe, it, expect, beforeEach } from 'vitest';
import {
  createProfile,
  editDisplayName,
  setAvatarColor,
  addAvatarPart,
  setBio,
  getProfile,
  getAllProfiles,
  blockPlayer,
  isBlocked,
  setBadge,
} from '../../src/player/profiles.ts';
import {
  selectAvatarPart,
  changeAvatarColor,
  previewAvatar,
  saveAvatar,
} from '../../src/player/avatar.ts';

describe('GAME-PLAYER-PROFILES-R001 — Create profile', () => {
  it('should create a profile with auto-assigned ID and defaults', () => {
    const profile = createProfile('PlayerOne');
    expect(profile.id).toMatch(/^player-\d+$/);
    expect(profile.name).toBe('PlayerOne');
    expect(profile.avatarColor).toBe('#ffffff');
    expect(profile.avatarParts).toEqual([]);
    expect(profile.bio).toBe('');
    expect(profile.badgeId).toBeNull();
    expect(profile.blockedPlayers).toEqual([]);
    expect(profile.createdAt).toBeTypeOf('number');
    expect(profile.updatedAt).toBeTypeOf('number');
  });

  it('should assign incrementing IDs', () => {
    const a = createProfile('A');
    const b = createProfile('B');
    const idA = Number.parseInt(a.id.replace('player-', ''), 10);
    const idB = Number.parseInt(b.id.replace('player-', ''), 10);
    expect(idB).toBe(idA + 1);
  });
});

describe('GAME-PLAYER-PROFILES-R002 — Edit display name', () => {
  beforeEach(() => {
    // Reset profiles between tests
    profiles.clear();
  });
  // We need direct access to reset. Let's just test create + edit flow.

  it('should update the display name', () => {
    const profile = createProfile('OldName');
    const updated = editDisplayName(profile.id, 'NewName');
    expect(updated?.name).toBe('NewName');
    expect(updated?.updatedAt).toBeTypeOf('number');
  });

  it('should reject names exceeding MAX_NAME_LENGTH (20)', () => {
    const profile = createProfile('Short');
    const tooLong = 'a'.repeat(21);
    const result = editDisplayName(profile.id, tooLong as any);
    expect(result).toBeNull();
  });

  it('should return null for unknown profile', () => {
    const result = editDisplayName('nonexistent', 'Nobody');
    expect(result).toBeNull();
  });
});

// Access internal state for cleanup between tests
const profiles: Map<string, any> = (globalThis as any).__profilesGetter?.() || new Map();

describe('GAME-PLAYER-PROFILES-R003 — Avatar color', () => {
  it('should set avatar color', () => {
    const profile = createProfile('ColorPlayer');
    const result = setAvatarColor(profile.id, '#ff0000');
    expect(result?.avatarColor).toBe('#ff0000');
  });

  it('should update updatedAt on color change', () => {
    const profile = createProfile('ColorPlayer');
    const before = profile.updatedAt;
    setAvatarColor(profile.id, '#00ff00');
    expect(profile.updatedAt).toBeGreaterThanOrEqual(before);
    expect(profile.avatarColor).toBe('#00ff00');
  });

  it('should return null for unknown profile', () => {
    const result = setAvatarColor('ghost', '#123456');
    expect(result).toBeNull();
  });
});

describe('GAME-PLAYER-PROFILES-R004 — Avatar parts', () => {
  it('should add an avatar part', () => {
    const profile = createProfile('AvatarPlayer');
    const result = addAvatarPart(profile.id, 'head');
    expect(result?.avatarParts).toContain('head');
  });

  it('should deduplicate avatar parts', () => {
    const profile = createProfile('AvatarPlayer');
    addAvatarPart(profile.id, 'head');
    addAvatarPart(profile.id, 'head');
    const profileAgain = getProfile(profile.id);
    const headCount = profileAgain?.avatarParts.filter(p => p === 'head').length;
    expect(headCount).toBe(1);
  });

  it('should return null for unknown profile', () => {
    const result = addAvatarPart('ghost', 'torso');
    expect(result).toBeNull();
  });
});

describe('GAME-PLAYER-PROFILES-R005 — Bio', () => {
  it('should set a bio', () => {
    const profile = createProfile('BioPlayer');
    const result = setBio(profile.id, 'Hello world');
    expect(result?.bio).toBe('Hello world');
  });

  it('should reject bios exceeding MAX_BIO_LENGTH (200)', () => {
    const profile = createProfile('BioPlayer');
    const tooLong = 'a'.repeat(201);
    const result = setBio(profile.id, tooLong);
    expect(result).toBeNull();
  });

  it('should return null for unknown profile', () => {
    const result = setBio('ghost', 'Nobody');
    expect(result).toBeNull();
  });
});

describe('GAME-PLAYER-PROFILES-R006 — Get profiles', () => {
  it('should return null for unknown profile', () => {
    const result = getProfile('unknown-id');
    expect(result).toBeNull();
  });

  it('should return the profile by ID', () => {
    const profile = createProfile('GetTest');
    const fetched = getProfile(profile.id);
    expect(fetched).not.toBeNull();
    expect(fetched!.name).toBe('GetTest');
  });

  it('should list all profiles', () => {
    createProfile('Alpha');
    createProfile('Beta');
    const all = getAllProfiles();
    expect(all.length).toBeGreaterThanOrEqual(2);
  });
});

describe('GAME-PLAYER-PROFILES-R007 — Block player', () => {
  it('should block another player', () => {
    const me = createProfile('Me');
    const them = createProfile('Them');
    const result = blockPlayer(me.id, them.id);
    expect(result?.blockedPlayers).toContain(them.id);
  });

  it('should deduplicate block entries', () => {
    const me = createProfile('Me2');
    const them = createProfile('Them2');
    blockPlayer(me.id, them.id);
    blockPlayer(me.id, them.id);
    const fetched = getProfile(me.id);
    const count = fetched?.blockedPlayers.filter(b => b === them.id).length;
    expect(count).toBe(1);
  });

  it('should return true for isBlocked', () => {
    const me = createProfile('Me3');
    const them = createProfile('Them3');
    blockPlayer(me.id, them.id);
    expect(isBlocked(me.id, them.id)).toBe(true);
  });

  it('should return false for unblocked players', () => {
    const me = createProfile('Me4');
    const them = createProfile('Them4');
    expect(isBlocked(me.id, them.id)).toBe(false);
  });

  it('should return true for isBlocked when profile does not exist', () => {
    expect(isBlocked('ghost', 'anyone')).toBe(true);
  });

  it('should return null for unknown profile', () => {
    const result = blockPlayer('ghost', 'anyone');
    expect(result).toBeNull();
  });
});

describe('GAME-PLAYER-PROFILES-R008 — Set badge', () => {
  it('should set a badge', () => {
    const profile = createProfile('BadgePlayer');
    const result = setBadge(profile.id, 'badge-123');
    expect(result?.badgeId).toBe('badge-123');
  });

  it('should return null for unknown profile', () => {
    const result = setBadge('ghost', 'badge-999');
    expect(result).toBeNull();
  });
});

describe('GAME-PLAYER-AVATAR-R001 — Select avatar part', () => {
  it('should select a valid avatar part', () => {
    const profile = createProfile('PartPlayer');
    const result = selectAvatarPart(profile.id, 'head');
    expect(result).toBe(true);
    expect(getProfile(profile.id)?.avatarParts).toContain('head');
  });

  it('should reject invalid avatar parts', () => {
    const profile = createProfile('PartPlayer2');
    const result = selectAvatarPart(profile.id, 'wheels' as any);
    expect(result).toBe(false);
  });

  it('should support all valid parts', () => {
    const profile = createProfile('PartPlayer3');
    const validParts = ['head', 'torso', 'arms', 'legs', 'feet', 'leftHand', 'rightHand', 'back'];
    for (const part of validParts) {
      expect(selectAvatarPart(profile.id, part)).toBe(true);
    }
    expect(getProfile(profile.id)?.avatarParts).toEqual(validParts);
  });
});

describe('GAME-PLAYER-AVATAR-R002 — Change avatar color', () => {
  it('should change avatar color with valid hex', () => {
    const profile = createProfile('ColorChanger');
    const result = changeAvatarColor(profile.id, '#ff0000');
    expect(result).toBe(true);
    expect(getProfile(profile.id)?.avatarColor).toBe('#ff0000');
  });

  it('should reject invalid hex format (missing #)', () => {
    const profile = createProfile('ColorChanger2');
    const result = changeAvatarColor(profile.id, 'ff0000');
    expect(result).toBe(false);
  });

  it('should reject invalid hex format (wrong length)', () => {
    const profile = createProfile('ColorChanger3');
    const result = changeAvatarColor(profile.id, '#f00');
    expect(result).toBe(false);
  });

  it('should reject color not in valid colors list', () => {
    const profile = createProfile('ColorChanger4');
    const result = changeAvatarColor(profile.id, '#123456');
    expect(result).toBe(false);
  });
});

describe('GAME-PLAYER-AVATAR-R003 — Preview avatar', () => {
  it('should return avatar preview for known player', () => {
    const profile = createProfile('PreviewPlayer');
    setAvatarColor(profile.id, '#ff0000');
    addAvatarPart(profile.id, 'head');
    const preview = previewAvatar(profile.id);
    expect(preview.color).toBe('#ff0000');
    expect(preview.parts).toContain('head');
    expect(preview.available).toBe(true);
  });

  it('should return default preview for unknown player', () => {
    const preview = previewAvatar('nonexistent');
    expect(preview.color).toBe('#ffffff');
    expect(preview.parts).toEqual([]);
    expect(preview.available).toBe(false);
  });
});

describe('GAME-PLAYER-AVATAR-R004 — Save avatar', () => {
  it('should save avatar and update timestamp for known player', () => {
    const profile = createProfile('SavePlayer');
    setAvatarColor(profile.id, '#00ff00');
    const before = profile.updatedAt;
    const result = saveAvatar(profile.id);
    expect(result).toBe(true);
    expect(getProfile(profile.id)?.updatedAt).toBeGreaterThanOrEqual(before);
  });

  it('should return false for unknown player', () => {
    const result = saveAvatar('nonexistent');
    expect(result).toBe(false);
  });
});
