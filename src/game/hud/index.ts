// HUD subsystems public API
// GAME-HUD

export {
  Vector2,
  Rect,
  Color,
  ChatMessage,
  ChatChannel,
  ChatSource,
  HealthBarState,
  EntityType,
  MinimapEntity,
  MinimapState,
  KillfeedEntry,
  NotificationType,
  NotificationPriority,
  Notification,
  Objective,
  CompassDirection,
  CompassState,
  CrosshairStyle,
  CrosshairState,
  PingQuality,
  PingDisplayState,
  PlayerStats,
  TeamScore,
  ScoreboardState,
  DamageDirection,
  DamageIndicatorState,
  ChatDisplayState,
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
  ChannelOptions,
} from './chat/channel';
export {
  sendChatMessage,
  sendAndDisplay,
  SendOptions,
} from './chat/send';
export {
  filterChatMessages,
  isMessageFiltered,
  FilterOptions,
} from './chat/filter';

// Chat Display
export {
  renderChatMessage,
  ChatRenderOptions,
} from './chat-display/render';
export {
  formatChatMessageBySource,
  getChatSourceColor,
  FormatOptions,
} from './chat-display/format';
export {
  storeChatMessage,
  searchChatHistory,
  getMessagesInRange,
  getRecentMessages,
  HistoryOptions,
} from './chat-display/history';
export {
  scrollChatLog,
  pageUp,
  pageDown,
  ScrollOptions,
} from './chat-display/scroll';

// Notifications
export {
  showNotification,
  getVisibleNotifications,
  isNotificationVisible,
  ShowOptions,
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
  AutoDismissOptions,
} from './notifications/autodismiss';
export {
  queueNotification,
  peekNextNotification,
  dequeueNext,
  isQueueEmpty,
  getQueueSize,
  QueueOptions,
} from './notifications/queue';
export {
  insertPriorityNotification,
  promoteNotification,
  getPriorityLevel,
  PriorityOptions,
} from './notifications/priority';
export {
  setNotificationText,
  createCustomNotification,
  truncateText,
  CustomTextOptions,
} from './notifications/custom';

// Notification Types
export {
  classifyNotification,
  getNotificationType,
  getNotificationTypes,
  ClassificationOptions,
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
  ObjectiveTextOptions,
} from './objectives/text';
export {
  renderObjectiveProgress,
  updateObjectiveProgress,
  ObjectiveProgressOptions,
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
  CompleteOptions,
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
  ToggleOptions,
} from './scoreboard/toggle';
export {
  updatePlayerStats,
  getPlayerStats,
  getAllPlayerStats,
  StatsOptions,
} from './scoreboard/stats';
export {
  sortScoreboard,
  getSortColumns,
  SortOptions,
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
  HealthBarRenderOptions,
} from './health/render';
export {
  updateHealthBar,
  createHealthState,
  HealthUpdateOptions,
} from './health/update';
export {
  animateHealthDecrease,
  tickHealthDecrease,
  DecreaseOptions,
} from './health/decrease';
export {
  pulseHealthBar,
  getPulseAlpha,
  PulseOptions,
} from './health/pulse';
export {
  toggleHealthBarVisibility,
  setHealthBarVisibility,
} from './health/toggle';

// Compass
export {
  renderCompass,
  createCompassState,
  CompassRenderOptions,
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
  CrosshairRenderOptions,
} from './crosshair/render';
export {
  setCrosshairStyle,
  getAvailableStyles,
  isValidStyle,
  StyleChangeOptions,
} from './crosshair/style';
export {
  setCrosshairGap,
  getCrosshairGap,
  increaseGap,
  decreaseGap,
  GapOptions,
} from './crosshair/gap';
export {
  hideCrosshair,
  showCrosshair,
  toggleCrosshairVisibility,
} from './crosshair/hide';
export {
  adjustCrosshairOnMovement,
  isCrosshairWide,
  MovementOptions,
} from './crosshair/move';

// Killfeed
export {
  createKillfeedEntry,
  KillfeedEntryOptions,
  createKillfeedEntries,
} from './killfeed/create';
export {
  displayKillfeed,
  getRecentKillfeed,
  KillfeedDisplayOptions,
} from './killfeed/display';
export {
  fadeKillfeedEntry,
  fadeAllKillfeedEntries,
  FadeOptions,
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
  PingOptions,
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
  FlashOptions,
} from './damage-indicator/flash';
export {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  DirectionOptions,
} from './damage-indicator/direction';
export {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  DamageHealthOptions,
} from './damage-indicator/health';
export {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  DamagePulseOptions,
} from './damage-indicator/pulse';

// Minimap
export {
  renderMinimap,
  createMinimapState,
  MinimapRenderOptions,
} from './minimap/render';
export {
  drawPlayerIcon,
  createPlayerEntity,
  PlayerIconOptions,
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
  ZoomOptions,
} from './minimap/zoom';
export {
  rotateMinimap,
  getEffectiveRotation,
  RotationOptions,
} from './minimap/rotate';
export {
  drawEntityIcon,
  getIconColor,
  EntityIconOptions,
} from './minimap/icons';

// Minimap Entities
export {
  showPlayerOnMinimap,
  getPlayerMinimapPosition,
  PlayerVisibilityOptions,
} from './minimap/entities/player';
export {
  showNpcsOnMinimap,
  NpcVisibilityOptions,
} from './minimap/entities/npcs';
export {
  showVehiclesOnMinimap,
  VehicleOptions,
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
  WaypointOptions,
} from './minimap/objectives/place';
export {
  navigateToWaypoint,
  getDirectionToWaypoint,
  NavigationResult,
  NavigateOptions,
} from './minimap/objectives/navigate';
export {
  calculateWaypointProgress,
  WaypointProgress,
  ProgressOptions,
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
  NorthUpOptions,
} from './minimap-rotation/northup';
export {
  rotateByHeading,
  getEntityRotation,
  calculateAngle,
  HeadingRotationOptions,
} from './minimap-rotation/heading';
export {
  animateMapRotation,
  updateRotationAnimation,
  cancelRotationAnimation,
  RotationAnimation,
} from './minimap-rotation/animate';
