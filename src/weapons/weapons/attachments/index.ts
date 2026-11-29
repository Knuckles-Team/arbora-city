// GAME-WEAPONS-ATTACHMENTS — Public API

export { AttachmentEngine, registerDefaultAttachments, registerAttachment } from './define.js';
export {
  equipAttachment,
  unequipAttachment,
  swapAttachments,
  validateCompatibility,
  getActiveAttachments,
} from './equip.js';
export { applyAttachmentModifiers, getEffectiveStats } from './stats.js';
export { filterAttachmentsBySlot } from './filter.js';
export { getAttachmentDisplayInfo } from './display.js';
export { validateCompat } from './compat.js';
