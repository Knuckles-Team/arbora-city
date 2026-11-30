// <GAME-PERSISTENCE-ENCRYPTION-R001>-R001
import type { PlayerState } from '../../persistence/types.js';

/**
 * Encrypt save data before writing to storage.
 * Uses a simple XOR cipher for MVP; replace with WebCrypto in production.
 * @param data - The player state to encrypt.
 * @param key - The encryption key (minimum 8 characters recommended).
 * @returns The encrypted data as a base64 string.
 */
export function encryptSaveData(data: PlayerState, key: string): string {
  if (!key || key.length < 1) {
    throw new Error('Encryption key is required');
  }
  const serialized = JSON.stringify(data);
  let encrypted = '';
  for (let i = 0; i < serialized.length; i++) {
    const charCode = serialized.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    encrypted += String.fromCharCode(charCode);
  }
  return btoa(encrypted);
}
