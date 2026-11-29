// Core AI types shared across all AI subsystems

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface AiNode {
  id: string;
  type: string;
  children: AiNode[];
  metadata?: Record<string, unknown>;
}

export interface AiTickResult {
  status: 'running' | 'success' | 'failure';
  duration?: number;
  message?: string;
}

export interface AiState {
  nodeId: string;
  data: Map<string, unknown>;
  lastTick: number;
}

export interface AiContext {
  tickId: number;
  startTime: number;
  logs: string[];
}

// AI Agent base
export interface AiAgent {
  id: string;
  position: Vec3;
  targetPosition?: Vec3;
  state: string;
  behaviorTree?: AiNode;
  perception?: AiPerceptionState;
  alertness?: AiAlertnessState;
}

export interface AiPerceptionState {
  visibleEntities: string[];
  audibleEvents: string[];
  lastUpdate: number;
  range: number;
}

export interface AiAlertnessState {
  level: 'calm' | 'suspicious' | 'alert';
  threatId?: string;
  lastThreatTime: number;
}
