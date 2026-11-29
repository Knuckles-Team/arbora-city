// <GAME-SAVE-LOAD-R008>-R008
import type { PlayerState, SaveResult } from '../persistence/types.js';

/**
 * Simple XOR-based encryption for save data.
 * In production, use WebCrypto API with proper key management.
 */

/**
 * Encrypt save data before writing.
 * @param data - The player state to encrypt.
 * @param key - The encryption key.
 * @returns The encrypted data string.
 */
export function encryptSaveData(data: PlayerState, key: string): string {
  const serialized = JSON.stringify(data);
  return xorEncrypt(serialized, key);
}

/**
 * Decrypt save data when reading.
 * @param encryptedData - The encrypted data string.
 * @param key - The decryption key.
 * @returns The decrypted player state.
 */
export function decryptSaveData(encryptedData: string, key: string): PlayerState {
  const decrypted = xorDecrypt(encryptedData, key);
  return JSON.parse(decrypted) as PlayerState;
}

/**
 * XOR encrypt a string with a repeating key.
 */
function xorEncrypt(plaintext: string, key: string): string {
  let result = '';
  for (let i = 0; i < plaintext.length; i++) {
    const charCode = plaintext.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  return btoa(result); // Base64 encode for safe storage
}

/**
 * XOR decrypt a base64-encoded string.
 */
function xorDecrypt(encrypted: string, key: string): string {
  const decoded = atob(encrypted);
  let result = '';
  for (let i = 0; i < decoded.length; i++) {
    const charCode = decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length);
    result += String.fromCharCode(charCode);
  }
  return result;
}
