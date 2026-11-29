// <GAME-PERSIST>-index
// Persistence: compression, encryption, and data management

export * as compression from './compression/index.js';
export * as encryption from './encryption/index.js';

export { compress, compressData, decompress, decompressData } from './compression/index.js';
export { setCompressionLevel, getCompressionLevel } from './compression/level.js';
export { encryptSaveData, decryptSaveData } from './encryption/index.js';
export { generateKey, rotateKey, getKey, getAllKeys } from './encryption/keys.js';

export * from '../persistence/index.js';
