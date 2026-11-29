// Notifications HUD subsystem public API
// GAME-HUD-NOTIFICATIONS

export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  type ShowOptions,
} from './show';
export {
  dismissNotification,
  dismissAll,
  dismissByIndex,
  canDismiss,
} from './dismiss';
export {
  autoDismissNotifications,
  cleanupDismissed,
  getRemainingTime,
  type AutoDismissOptions,
} from './autodismiss';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  type QueueOptions,
} from './queue';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  type PriorityOptions,
} from './priority';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  type CustomTextOptions,
} from './custom';
