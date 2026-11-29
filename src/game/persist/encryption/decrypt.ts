// <GAME-PERSISTENCE-ENCRYPTION-R002>-R002
import type { PlayerState } from '../../persistence/types.js';

/**
 * Decrypt save data when reading from storage.
 * @param encryptedData - The base64-encoded encrypted data.
 * @param key - The decryption key (same key used for encryption).
 * @returns The decrypted player state.
 */
export function decryptSaveData(encryptedData: string, key: string): PlayerState {
  if (!key || key.length < 1) {
    throw new Error('Decryption key is required');
  }
  const decoded = atob(encryptedData);
  let decrypted = '';
  for (let i = 0; i < decoded.length; i++) {
    const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    decrypted += String.fromCharCode(charCode);
  }
  return JSON.parse(decrypted) as PlayerState;
}
