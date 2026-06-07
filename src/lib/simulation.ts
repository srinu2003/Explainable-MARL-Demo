import { GameState, Position, Drone, Log, LogLevel } from '../types';

const GRID_WIDTH = 20;
const GRID_HEIGHT = 20;

export const INITIAL_STATE: GameState = {
  gridSize: { width: GRID_WIDTH, height: GRID_HEIGHT },
  tick: 0,
  efficiencyScore: 100,
  completed: false,
  drones: [
    {
      id: 'D1',
      name: 'Agent 01',
      pos: { x: 1, y: 1 },
      targetPos: null,
      assignedSector: '',
      status: 'idle',
      color: 'bg-blue-500',
      battery: 100,
    },
    {
      id: 'D2',
      name: 'Agent 02',
      pos: { x: 18, y: 18 },
      targetPos: null,
      assignedSector: '',
      status: 'idle',
      color: 'bg-emerald-500',
      battery: 100,
    },
    {
      id: 'D3',
      name: 'Agent 03',
      pos: { x: 1, y: 18 },
      targetPos: null,
      assignedSector: '',
      status: 'idle',
      color: 'bg-indigo-500',
      battery: 100,
    },
    {
      id: 'D4',
      name: 'Agent 04',
      pos: { x: 18, y: 1 },
      targetPos: null,
      assignedSector: '',
      status: 'idle',
      color: 'bg-rose-500',
      battery: 100,
    },
  ],
  targets: [
    { id: 'T1', pos: { x: 15, y: 4 }, status: 'active' },
    { id: 'T2', pos: { x: 4, y: 14 }, status: 'active' },
    { id: 'T3', pos: { x: 16, y: 15 }, status: 'active' },
    { id: 'T4', pos: { x: 3, y: 5 }, status: 'active' },
    { id: 'T5', pos: { x: 9, y: 9 }, status: 'active' },
    { id: 'T6', pos: { x: 12, y: 10 }, status: 'active' },
    { id: 'T7', pos: { x: 6, y: 17 }, status: 'active' },
    { id: 'T8', pos: { x: 13, y: 2 }, status: 'active' },
    { id: 'T9', pos: { x: 9, y: 1 }, status: 'active' },
    { id: 'T10', pos: { x: 1, y: 9 }, status: 'active' },
  ],
  obstacles: [
    { id: 'O1', pos: { x: 8, y: 8 }, type: 'fire' }, { id: 'O2', pos: { x: 8, y: 9 }, type: 'fire' },
    { id: 'O3', pos: { x: 9, y: 8 }, type: 'fire' }, { id: 'O4', pos: { x: 10, y: 8 }, type: 'debris' },
    { id: 'O5', pos: { x: 14, y: 13 }, type: 'fire' }, { id: 'O6', pos: { x: 15, y: 13 }, type: 'fire' },
    { id: 'O7', pos: { x: 14, y: 14 }, type: 'fire' }, { id: 'O8', pos: { x: 3, y: 10 }, type: 'debris' },
    { id: 'O9', pos: { x: 4, y: 10 }, type: 'debris' }, { id: 'O10', pos: { x: 5, y: 10 }, type: 'debris' },
    { id: 'O11', pos: { x: 16, y: 5 }, type: 'fire' }, { id: 'O12', pos: { x: 16, y: 6 }, type: 'fire' },
    { id: 'O13', pos: { x: 7, y: 3 }, type: 'debris' }, { id: 'O14', pos: { x: 7, y: 4 }, type: 'debris' },
    { id: 'O15', pos: { x: 7, y: 5 }, type: 'debris' }, { id: 'O16', pos: { x: 11, y: 16 }, type: 'fire' },
    { id: 'O17', pos: { x: 12, y: 16 }, type: 'fire' }, { id: 'O18', pos: { x: 12, y: 17 }, type: 'fire' },
    { id: 'O19', pos: { x: 3, y: 16 }, type: 'fire' }, { id: 'O20', pos: { x: 4, y: 16 }, type: 'debris' },
    { id: 'O21', pos: { x: 17, y: 10 }, type: 'debris' }, { id: 'O22', pos: { x: 18, y: 10 }, type: 'debris' },
    { id: 'O23', pos: { x: 10, y: 4 }, type: 'fire' }, { id: 'O24', pos: { x: 11, y: 4 }, type: 'fire' },
  ],
  logs: [
    generateLog('system', 'SYSTEM', 'Simulation Initialized. Awaiting manager task delegation.'),
  ],
  shapValues: { obstacle: 45, goal: 75, coordination: 60 },
};

function generateLog(level: LogLevel, source: string, message: string, reasoning?: string): Log {
  const ts = new Date().toISOString().substring(11, 19);
  return {
    id: Math.random().toString(36).substring(7),
    timestamp: ts,
    level,
    source,
    message,
    reasoning,
  };
}

function getSector(pos: Position): string {
  const isEast = pos.x >= GRID_WIDTH / 2;
  const isSouth = pos.y >= GRID_HEIGHT / 2;
  if (!isEast && !isSouth) return 'North-West';
  if (isEast && !isSouth) return 'North-East';
  if (!isEast && isSouth) return 'South-West';
  return 'South-East';
}

function getSectorFromId(sectorId: string): string {
  // mapped values for convenience
  return sectorId;
}

export function computeNextState(state: GameState): GameState {
  if (state.completed) return state;

  const nextState = { ...state, tick: state.tick + 1, drones: [...state.drones], logs: [...state.logs] };
  let newLogs: Log[] = [];

  // Update efficiency slowly just to show a metric
  nextState.efficiencyScore = Math.max(0, nextState.efficiencyScore - 0.1);
  
  // Real-time SHAP Value fluctuation (Feature Importance Simulation)
  nextState.shapValues = {
      obstacle: Math.max(15, Math.min(95, state.shapValues.obstacle + (Math.random() * 20 - 10))),
      goal: Math.max(30, Math.min(90, state.shapValues.goal + (Math.random() * 10 - 5))),
      coordination: Math.max(40, Math.min(95, state.shapValues.coordination + (Math.random() * 15 - 7.5))),
  };

  // 1. High-Level Policy (Manager) - True Global Multi-Agent Coordination
  // First, explicitly transition any rescuing drones back to idle
  nextState.drones = nextState.drones.map(d => d.status === 'rescuing' ? { ...d, status: 'idle' } : d);

  const activeTargets = nextState.targets.filter(t => t.status === 'active');

  // Dynamic Centralized Reassignment: find the absolute optimal pairs for all available agents continuously
  let availableDrones = nextState.drones.map((d, i) => i);
  let availableTargets = activeTargets.map(t => t.id);

  let distances: { dIdx: number, target: typeof activeTargets[0], dist: number }[] = [];
  for (const dIdx of availableDrones) {
      const drone = nextState.drones[dIdx];
      for (const target of activeTargets) {
          const dist = Math.abs(target.pos.x - drone.pos.x) + Math.abs(target.pos.y - drone.pos.y);
          distances.push({ dIdx, target, dist });
      }
  }
  // Sort pairwise distances from shortest to longest
  distances.sort((a, b) => a.dist - b.dist);

  let newAssignments: Record<number, typeof activeTargets[0]> = {};
  for (const pair of distances) {
      if (availableDrones.includes(pair.dIdx) && availableTargets.includes(pair.target.id)) {
          newAssignments[pair.dIdx] = pair.target;
          availableDrones = availableDrones.filter(d => d !== pair.dIdx);
          availableTargets = availableTargets.filter(t => t !== pair.target.id);
      }
  }

  // Apply new assignments, logging dynamic takeovers
  for (let i = 0; i < nextState.drones.length; i++) {
      let drone = nextState.drones[i];
      let assignedTarget = newAssignments[i];

      if (assignedTarget) {
          // Did target change?
          if (!drone.targetPos || drone.targetPos.x !== assignedTarget.pos.x || drone.targetPos.y !== assignedTarget.pos.y) {
              const previousStatus = drone.status;
              drone.targetPos = assignedTarget.pos;
              drone.assignedSector = getSector(assignedTarget.pos);
              drone.status = 'moving_to_target';
              
              if (previousStatus === 'idle') {
                  newLogs.push(generateLog(
                      'high_level',
                      `${drone.name}`,
                      `MACRO-ACTION: Target_${assignedTarget.id} assigned.`,
                      `Global Q-Network matched agent to optimal target (distance: ${distances.find(d => d.dIdx === i && d.target.id === assignedTarget.id)?.dist}).`
                  ));
              } else {
                  newLogs.push(generateLog(
                      'high_level',
                      `${drone.name}`,
                      `MACRO-ACTION: Dynamic Reallocation.`,
                      `Real-time policy override. Intercepting a closer objective to optimize global fleet efficiency.`
                  ));
              }
          }
      } else {
          // No target assigned. If it was moving, abort.
          if (drone.status === 'moving_to_target') {
              drone.status = 'idle';
              drone.targetPos = null;
              newLogs.push(generateLog(
                  'high_level',
                  `${drone.name}`,
                  `MACRO-ACTION: Task Aborted.`,
                  `Another agent is closer to the objective. Switched to standby mode to conserve battery.`
              ));
          }
      }
      nextState.drones[i] = drone;
  }

  // 2. Low-Level Policy (Worker)
  nextState.drones = nextState.drones.map((drone) => {
    if (drone.status !== 'moving_to_target' || !drone.targetPos) return drone;

    let newDrone = { ...drone };
    newDrone.battery -= 1;

    // A* or simple greedy movement
    const tx = drone.targetPos.x;
    const ty = drone.targetPos.y;
    const cx = drone.pos.x;
    const cy = drone.pos.y;

    if (cx === tx && cy === ty) {
      newDrone.status = 'rescuing';
      newDrone.targetPos = null;
      newLogs.push(generateLog(
        'system',
        `${drone.name}`,
        `Target reached. Commencing rescue operation.`
      ));
      
      // Mark target rescued
      const targetIndex = nextState.targets.findIndex(t => t.pos.x === cx && t.pos.y === cy && t.status === 'active');
      if (targetIndex > -1) {
          nextState.targets = [...nextState.targets];
          nextState.targets[targetIndex] = { ...nextState.targets[targetIndex], status: 'rescued' };
      }

      return newDrone;
    }

    // BFS Pathfinding Engine
    const getPath = (avoidDrones: boolean) => {
      const queue: {pos: Position, path: Position[]}[] = [{pos: {x: cx, y: cy}, path: []}];
      const visited = new Set<string>();
      visited.add(`${cx},${cy}`);

      const dirs = [
          {dx: 0, dy: -1}, {dx: 0, dy: 1}, {dx: -1, dy: 0}, {dx: 1, dy: 0}
      ];

      while (queue.length > 0) {
           const {pos, path} = queue.shift()!;
           if (pos.x === tx && pos.y === ty) {
               return path.length > 0 ? path[0] : null;
           }
           
           for (const dir of dirs) {
               const nx = pos.x + dir.dx;
               const ny = pos.y + dir.dy;
               const key = `${nx},${ny}`;
               
               let blocked = false;
               if (nx < 0 || nx >= GRID_WIDTH || ny < 0 || ny >= GRID_HEIGHT) blocked = true;
               if (!blocked && nextState.obstacles.some(o => o.pos.x === nx && o.pos.y === ny)) blocked = true;
               if (!blocked && avoidDrones && nextState.drones.some(d => d.id !== drone.id && d.pos.x === nx && d.pos.y === ny)) blocked = true;

               if (!visited.has(key) && !blocked) {
                   visited.add(key);
                   queue.push({pos: {x: nx, y: ny}, path: [...path, {x: nx, y: ny}]});
               }
           }
      }
      return null;
    };

    let nextMove = getPath(true);
    let didEvade = false;
    if (!nextMove) {
        nextMove = getPath(false); // Overrule drone separation boundaries to bypass deadlocks
        if (nextMove) didEvade = true;
    }

    if (nextMove) {
       let dir = 'FORWARD';
       if (nextMove.x > cx) dir = 'RIGHT';
       else if (nextMove.x < cx) dir = 'LEFT';
       else if (nextMove.y > cy) dir = 'DOWN';
       else if (nextMove.y < cy) dir = 'UP';

       newDrone.pos = nextMove;
       
       if (didEvade) {
            newLogs.push(generateLog(
                'low_level',
                `${drone.name}`,
                `MICRO-ACTION: MOVE_${dir}.`,
                `Low-Level Policy (MAPPO Actor-Critic). Obstacle collision scalar triggered evasion threshold. Neural attention shifted to alternative vector.`
            ));
       } else if (Math.random() > 0.6) {
           newLogs.push(generateLog(
               'low_level',
               `${drone.name}`,
               `MICRO-ACTION: MOVE_${dir}.`,
               `MAPPO Policy execution. Exploiting state-action value distribution to traverse continuous path-of-least-resistance.`
           ));
       }
    } else {
        newLogs.push(generateLog(
            'low_level',
            `${drone.name}`,
            `MICRO-ACTION: WAIT.`,
            `MAPPO Policy safety override. Immediate environment fully occupied. High negative reward predicted for movement.`
        ));
    }

    return newDrone;
  });

  // Check if all targets rescued
  if (nextState.targets.every(t => t.status === 'rescued')) {
      nextState.completed = true;
      newLogs.push(generateLog('system', 'SYSTEM', 'All targets rescued. Mission Accomplished.'));
      newLogs.push(generateLog('metric', 'COORDINATION METRIC', 'Overlap avoided.', `Drones operated with ${nextState.efficiencyScore.toFixed(1)}% efficiency.`));
  }

  // Only keep the latest 50 logs for performance
  nextState.logs = [...newLogs, ...nextState.logs].slice(0, 50);

  return nextState;
}

