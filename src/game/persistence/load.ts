// spec: GAME-PERSISTENCE-R002
import type { LoadResult, PlayerState } from '../persistence/types.js';

/**
 * Load game data from IndexedDB by slot ID.
 * @param slotId - The save slot identifier.
 * @returns The loaded player state and metadata, or an error.
 */
export async function loadGame(slotId: string): Promise<LoadResult> {
  try {
    const { getDB, STORE_NAME } = await import('../persistence/save.js');
    const db = await getDB();
    return new Promise((resolve, _reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(slotId);

      request.onsuccess = () => {
        const record = request.result as {
          slotId: string;
          version: number;
          createdAt: number;
          modifiedAt: number;
          data: PlayerState;
          checksum: string;
        } | undefined;

        if (!record) {
          resolve({
            success: false,
            error: {
              code: 'NOT_FOUND',
              message: `Save slot "${slotId}" not found`,
            },
          });
          return;
        }

        resolve({
          success: true,
          data: record.data,
          metadata: {
            slotId: record.slotId,
            version: record.version,
            createdAt: record.createdAt,
            modifiedAt: record.modifiedAt,
            playerState: record.data,
            checksum: record.checksum,
          },
          decrypted: false,
          decompressed: false,
        });
      };

      request.onerror = () => {
        resolve({
          success: false,
          error: {
            code: 'LOAD_ERROR',
            message: 'Failed to load game data',
            details: request.error,
          },
        });
      };
    });
  } catch (error) {
    return {
      success: false,
      error: {
        code: 'LOAD_ERROR',
        message: error instanceof Error ? error.message : 'Unknown load error',
      },
    };
  }
}
