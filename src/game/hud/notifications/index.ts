// Notifications HUD subsystem public API
// GAME-HUD-NOTIFICATIONS

export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  ShowOptions,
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
  AutoDismissOptions,
} from './autodismiss';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  QueueOptions,
} from './queue';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  PriorityOptions,
} from './priority';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  CustomTextOptions,
} from './custom';
