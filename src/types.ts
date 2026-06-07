export interface Position {
  x: number;
  y: number;
}

export interface Drone {
  id: string;
  name: string;
  pos: Position;
  targetPos: Position | null;
  assignedSector: string;
  status: 'idle' | 'searching' | 'moving_to_target' | 'rescuing';
  color: string;
  battery: number;
}

export interface Target {
  id: string;
  pos: Position;
  status: 'active' | 'rescued';
}

export interface Obstacle {
  id: string;
  pos: Position;
  type: 'fire' | 'debris';
}

export type LogLevel = 'system' | 'high_level' | 'low_level' | 'metric';

export interface Log {
  id: string;
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
  reasoning?: string;
}

export interface GameState {
  gridSize: { width: number; height: number };
  drones: Drone[];
  targets: Target[];
  obstacles: Obstacle[];
  logs: Log[];
  tick: number;
  efficiencyScore: number;
  completed: boolean;
  shapValues: {
    obstacle: number;
    goal: number;
    coordination: number;
  };
}
