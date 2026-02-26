export const GRID_SIZE = 16;

export const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function makeRng(seed = 123456789) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createInitialState({ size = GRID_SIZE, rng = Math.random } = {}) {
  const center = Math.floor(size / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center },
  ];
  return {
    size,
    snake,
    direction: "right",
    queuedDirection: "right",
    food: spawnFood({ size, snake, rng }),
    score: 0,
    gameOver: false,
    paused: false,
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTIONS[nextDirection]) return state;
  if (OPPOSITES[state.direction] === nextDirection && state.snake.length > 1) {
    return state;
  }
  return { ...state, queuedDirection: nextDirection };
}

export function stepGame(state, { rng = Math.random } = {}) {
  if (state.gameOver || state.paused) return state;

  const direction = state.queuedDirection;
  const delta = DIRECTIONS[direction];
  const head = state.snake[0];
  const nextHead = { x: head.x + delta.x, y: head.y + delta.y };

  if (isWallCollision(nextHead, state.size)) {
    return { ...state, direction, gameOver: true };
  }

  const willEat = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const tailTrimmedSnake = willEat ? state.snake : state.snake.slice(0, -1);
  if (isSnakeCollision(nextHead, tailTrimmedSnake)) {
    return { ...state, direction, gameOver: true };
  }

  const snake = [nextHead, ...tailTrimmedSnake];
  const nextState = {
    ...state,
    snake,
    direction,
    queuedDirection: direction,
    score: state.score + (willEat ? 1 : 0),
  };

  if (!willEat) return nextState;

  return {
    ...nextState,
    food: spawnFood({ size: state.size, snake, rng }),
  };
}

export function togglePause(state) {
  if (state.gameOver) return state;
  return { ...state, paused: !state.paused };
}

export function spawnFood({ size, snake, rng = Math.random }) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const empty = [];
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) empty.push({ x, y });
    }
  }
  if (empty.length === 0) {
    return snake[0];
  }
  const index = Math.floor(rng() * empty.length);
  return empty[index];
}

export function isWallCollision(point, size) {
  return point.x < 0 || point.y < 0 || point.x >= size || point.y >= size;
}

export function isSnakeCollision(point, snake) {
  return snake.some((segment) => segment.x === point.x && segment.y === point.y);
}
