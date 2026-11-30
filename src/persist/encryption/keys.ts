// <GAME-PERSISTENCE-ENCRYPTION-R003>-R003
import type { EncryptionKey } from '../../persistence/types.js';

/**
 * In-memory key store.
 */
const keyStore: Map<string, EncryptionKey> = new Map();

/**
 * Generate a new encryption key.
 * @param algorithm - The algorithm identifier.
 * @returns The new encryption key metadata.
 */
export function generateKey(algorithm: string): EncryptionKey {
  const keyId = `key-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
  const key: EncryptionKey = {
    keyId,
    algorithm,
    createdAt: Date.now(),
  };
  keyStore.set(keyId, key);
  return key;
}

/**
 * Rotate an existing key (mark old key as rotated).
 * @param keyId - The key to rotate.
 * @param algorithm - The algorithm for the new key.
 * @returns The new encryption key.
 */
export function rotateKey(keyId: string, algorithm: string): EncryptionKey {
  const existing = keyStore.get(keyId);
  if (!existing) {
    throw new Error(`Key "${keyId}" not found`);
  }

  existing.rotatedAt = Date.now();

  const newKey = generateKey(algorithm);
  return newKey;
}

/**
 * Get a key by its ID.
 * @param keyId - The key identifier.
 * @returns The key metadata or undefined.
 */
export function getKey(keyId: string): EncryptionKey | undefined {
  return keyStore.get(keyId);
}

/**
 * Get all stored keys.
 * @returns Array of all key metadata.
 */
export function getAllKeys(): EncryptionKey[] {
  return Array.from(keyStore.values());
}
