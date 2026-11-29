// <GAME-UI-NOTIFICATION-R001>
// <GAME-UI-NOTIFICATION-R002>
// <GAME-UI-NOTIFICATION-R003>
// <GAME-UI-NOTIFICATION-R004>
// <GAME-UI-NOTIFICATION-R005>
// Notification system public API

export {
  createNotification,
  renderNotification,
  createAndShowNotification,
  NotificationEntry,
  NotificationOptions,
  NotificationType,
} from './create.ts';

export {
  createNotificationDisplay,
  DisplayConfig,
  DisplayState,
  showNotification,
} from './display.ts';

export {
  createNotificationQueue,
  QueueConfig,
  NotificationQueueState,
} from './queue.ts';

export {
  dismissNotification,
  dismissIfExpired,
  dismissByType,
  dismissAll,
  DismissResult,
} from './dismiss.ts';

export {
  tickExpiration,
  startAutoExpiration,
  ExpirationConfig,
  ExpirationState,
} from './expire.ts';
