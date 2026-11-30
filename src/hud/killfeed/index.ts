// Killfeed HUD subsystem public API
// GAME-HUD-KILLFEED

export { createKillfeedEntry, KillfeedEntryOptions, createKillfeedEntries } from './create.ts';
export { displayKillfeed, getRecentKillfeed, KillfeedDisplayOptions } from './display.ts';
export { fadeKillfeedEntry, fadeAllKillfeedEntries, FadeOptions } from './fade.ts';
export { removeKilledEntry, cleanupFadedEntries, removeFaded } from './remove.ts';
