// HUD subsystems public API
// GAME-HUD

export {
  type Vector2,
  type Rect,
  type Color,
  type ChatMessage,
  type ChatChannel,
  type ChatSource,
  type HealthBarState,
  type EntityType,
  type MinimapEntity,
  type MinimapState,
  type KillfeedEntry,
  type NotificationType,
  type NotificationPriority,
  type Notification,
  type Objective,
  type CompassDirection,
  type CompassState,
  type CrosshairStyle,
  type CrosshairState,
  type PingQuality,
  type PingDisplayState,
  type PlayerStats,
  type TeamScore,
  type ScoreboardState,
  type DamageDirection,
  type DamageIndicatorState,
  type ChatDisplayState,
} from './types';

// Chat
export {
  displayChatMessage,
  createChatDisplayState,
} from './chat/display';
export {
  acceptChatInput,
  submitChatInput,
} from './chat/input';
export {
  switchChatChannel,
  getCurrentChannel,
  type ChannelOptions,
} from './chat/channel';
export {
  sendChatMessage,
  sendAndDisplay,
  type SendOptions,
} from './chat/send';
export {
  filterChatMessages,
  isMessageFiltered,
  type FilterOptions,
} from './chat/filter';

// Chat Display
export {
  renderChatMessage,
  type ChatRenderOptions,
} from './chat-display/render';
export {
  formatChatMessageBySource,
  getChatSourceColor,
  type FormatOptions,
} from './chat-display/format';
export {
  storeChatMessage,
  searchChatHistory,
  getMessagesInRange,
  getRecentMessages,
  type HistoryOptions,
} from './chat-display/history';
export {
  scrollChatLog,
  pageUp,
  pageDown,
  type ScrollOptions,
} from './chat-display/scroll';

// Notifications
export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  type ShowOptions,
} from './notifications/show';
export {
  dismissNotification,
  dismissAll,
  dismissByIndex,
  canDismiss,
} from './notifications/dismiss';
export {
  autoDismissNotifications,
  cleanupDismissed,
  getRemainingTime,
  type AutoDismissOptions,
} from './notifications/autodismiss';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  type QueueOptions,
} from './notifications/queue';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  type PriorityOptions,
} from './notifications/priority';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  type CustomTextOptions,
} from './notifications/custom';

// Notification Types
export {
  classifyNotification,
  getNotificationType,
  getNotificationTypes,
  type ClassificationOptions,
} from './notifications-types/classify';
export {
  getNotificationIcon,
  assignNotificationIcon,
  getTypeEmoji,
} from './notifications-types/icon';
export {
  sortNotificationsByPriority,
  getPriorityValue,
  filterByPriority,
} from './notifications-types/priority';

// Objectives
export {
  renderObjectiveText,
  getAllObjectiveTexts,
  countActiveObjectives,
  type ObjectiveTextOptions,
} from './objectives/text';
export {
  renderObjectiveProgress,
  updateObjectiveProgress,
  type ObjectiveProgressOptions,
} from './objectives/progress';
export {
  renderObjectiveIcon,
  getObjectiveIconColor,
  ObjectiveTypeIcons,
} from './objectives/icon';
export {
  markObjectiveComplete,
  markObjectiveIncomplete,
  areAllObjectivesComplete,
  findNextObjective,
  type CompleteOptions,
} from './objectives/complete';
export {
  reorderObjectives,
  getOrdering,
} from './objectives/reorder';

// Scoreboard
export {
  toggleScoreboard,
  isScoreboardVisible,
  createScoreboardState,
  type ToggleOptions,
} from './scoreboard/toggle';
export {
  updatePlayerStats,
  getPlayerStats,
  getAllPlayerStats,
  type StatsOptions,
} from './scoreboard/stats';
export {
  sortScoreboard,
  getSortColumns,
  type SortOptions,
} from './scoreboard/sort';
export {
  getTeamScores,
  getTeamScore,
  getWinningTeam,
} from './scoreboard/team';

// Health Bar
export {
  renderHealthBar,
  getHealthBarColor,
  type HealthBarRenderOptions,
} from './health/render';
export {
  updateHealthBar,
  createHealthState,
  type HealthUpdateOptions,
} from './health/update';
export {
  animateHealthDecrease,
  tickHealthDecrease,
  type DecreaseOptions,
} from './health/decrease';
export {
  pulseHealthBar,
  getPulseAlpha,
  type PulseOptions,
} from './health/pulse';
export {
  toggleHealthBarVisibility,
  setHealthBarVisibility,
} from './health/toggle';

// Compass
export {
  renderCompass,
  createCompassState,
  type CompassRenderOptions,
} from './compass/render';
export {
  getCompassDirections,
  getDirectionByLabel,
  isDirectionVisible,
} from './compass/directions';
export {
  updateCompassHeading,
  getCardinalDirection,
} from './compass/heading';
export {
  setObjectiveMarker,
  clearObjectiveMarker,
  getObjectiveAngle,
} from './compass/marker';

// Crosshair
export {
  renderCrosshair,
  createCrosshairState,
  type CrosshairRenderOptions,
} from './crosshair/render';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  type StyleChangeOptions,
} from './crosshair/style';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  type GapOptions,
} from './crosshair/gap';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './crosshair/hide';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  type MovementOptions,
} from './crosshair/move';

// Killfeed
export {
  createKillfeedEntry,
  type KillfeedEntryOptions,
  createKillfeedEntries,
} from './killfeed/create';
export {
  displayKillfeed,
  getRecentKillfeed,
  type KillfeedDisplayOptions,
} from './killfeed/display';
export {
  fadeKillfeedEntry,
  fadeAllKillfeedEntries,
  type FadeOptions,
} from './killfeed/fade';
export {
  removeKilledEntry,
  cleanupFadedEntries,
  removeFaded,
} from './killfeed/remove';

// Ping Display
export {
  setPingValue,
  getPingValue,
  createPingDisplayState,
  type PingOptions,
} from './ping-display/value';
export {
  colorPingByQuality,
  getColorForPing,
  getPingLabel,
} from './ping-display/color';
export {
  getPingIcon,
  getIconForQuality,
  getColorForQuality,
} from './ping-display/icon';

// Damage Indicator
export {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  type FlashOptions,
} from './damage-indicator/flash';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  type DirectionOptions,
} from './damage-indicator/direction';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  type DamageHealthOptions,
} from './damage-indicator/health';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  type DamagePulseOptions,
} from './damage-indicator/pulse';

// Minimap
export {
  renderMinimap,
  createMinimapState,
  type MinimapRenderOptions,
} from './minimap/render';
export {
  drawPlayerIcon,
  createPlayerEntity,
  type PlayerIconOptions,
} from './minimap/player';
export {
  drawNpcIcon,
  createNpcEntity,
  drawNpcEntities,
} from './minimap/npcs';
export {
  zoomMinimap,
  zoomMinimapBy,
  getZoomLevel,
  type ZoomOptions,
} from './minimap/zoom';
export {
  rotateMinimap,
  getEffectiveRotation,
  type RotationOptions,
} from './minimap/rotate';
export {
  drawEntityIcon,
  getIconColor,
  type EntityIconOptions,
} from './minimap/icons';

// Minimap Entities
export {
  showPlayerOnMinimap,
  getPlayerMinimapPosition,
  type PlayerVisibilityOptions,
} from './minimap/entities/player';
export {
  showNpcsOnMinimap,
  type NpcVisibilityOptions,
} from './minimap/entities/npcs';
export {
  showVehiclesOnMinimap,
  type VehicleOptions,
} from './minimap/entities/vehicles';
export {
  filterMinimapEntities,
  countByType,
  getUniqueTypes,
} from './minimap/entities/filter';
export {
  changeMinimapZoom,
  zoomIn,
  zoomOut,
  resetZoom,
} from './minimap/entities/zoom';

// Minimap Objectives
export {
  placeWaypoint,
  getWaypoint,
  isAtWaypoint,
  type WaypointOptions,
} from './minimap/objectives/place';
export {
  navigateToWaypoint,
  getDirectionToWaypoint,
  type NavigationResult,
  type NavigateOptions,
} from './minimap/objectives/navigate';
export {
  calculateWaypointProgress,
  type WaypointProgress,
  type ProgressOptions,
} from './minimap/objectives/progress';
export {
  removeWaypoint,
  clearWaypoints,
  hasWaypoint,
  getActiveWaypointId,
} from './minimap/objectives/remove';

// Minimap Rotation
export {
  toggleNorthUp,
  getNorthUpHeading,
  isNorthUpActive,
  type NorthUpOptions,
} from './minimap-rotation/northup';
export {
  rotateByHeading,
  getEntityRotation,
  calculateAngle,
  type HeadingRotationOptions,
} from './minimap-rotation/heading';
export {
  animateMapRotation,
  updateRotationAnimation,
  cancelRotationAnimation,
  type RotationAnimation,
} from './minimap-rotation/animate';
