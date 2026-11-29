// <GAME-PERSISTENCE-R001>-R001
import type { PlayerState, SaveResult } from '../persistence/types.js';
import { CURRENT_SCHEMA_VERSION } from '../persistence/types.js';

/**
 * IndexedDB database name for game persistence.
 */
const DB_NAME = 'GamePersistenceDB';
const STORE_NAME = 'saves';
const DB_VERSION = 1;

let db: IDBDatabase | null = null;

/**
 * Initialize the IndexedDB database.
 * Called once at app startup.
 */
export async function initStorage(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(new Error('Failed to open IndexedDB'));
    request.onsuccess = () => {
      db = request.result;
      resolve();
    };
    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result as IDBDatabase;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'slotId' });
      }
    };
  });
}

/**
 * Get the active database connection.
 */
function getDB(): Promise<IDBDatabase> {
  if (db) return Promise.resolve(db);
  return initStorage().then(() => {
    if (!db) throw new Error('Database not initialized');
    return db;
  });
}

/**
 * Save game data to IndexedDB.
 * @param slotId - The save slot identifier.
 * @param data - The player state to persist.
 * @param version - The schema version of the data.
 * @returns Result of the save operation.
 */
export async function saveGame(
  slotId: string,
  data: PlayerState,
  version: number = CURRENT_SCHEMA_VERSION,
): Promise<SaveResult> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const record = {
        slotId,
        version,
        createdAt: Date.now(),
        modifiedAt: Date.now(),
        data,
        checksum: computeChecksum(slotId + JSON.stringify(data) + version),
      };

      const request = store.put(record);

      request.onsuccess = () => {
        resolve({ success: true, slotId, encrypted: false, compressed: false });
      };
      request.onerror = () => {
        reject({
          code: 'SAVE_ERROR',
          message: 'Failed to save game data',
          details: request.error,
        } as never);
      };
    });
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'SAVE_ERROR',
        message: error instanceof Error ? error.message : 'Unknown save error',
      },
    };
  }
}

/**
 * Compute a simple checksum for data integrity verification.
 */
function computeChecksum(data: string): string {
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return hash.toString(16);
}
