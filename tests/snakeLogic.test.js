import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  queueDirection,
  spawnFood,
  stepGame,
} from "../src/snakeLogic.js";

test("moves snake one cell in queued direction", () => {
  let state = createInitialState({ size: 8, rng: () => 0 });
  state = stepGame(state, { rng: () => 0 });
  assert.deepEqual(state.snake[0], { x: 5, y: 4 });
  assert.equal(state.score, 0);
});

test("ignores immediate reverse direction", () => {
  let state = createInitialState({ size: 8, rng: () => 0 });
  state = queueDirection(state, "left");
  state = stepGame(state, { rng: () => 0 });
  assert.equal(state.direction, "right");
  assert.deepEqual(state.snake[0], { x: 5, y: 4 });
});

test("eating food grows snake and increases score", () => {
  let state = createInitialState({ size: 8, rng: () => 0 });
  state = {
    ...state,
    food: { x: 5, y: 4 },
  };
  const previousLength = state.snake.length;

  state = stepGame(state, { rng: () => 0.25 });

  assert.equal(state.score, 1);
  assert.equal(state.snake.length, previousLength + 1);
  assert.deepEqual(state.snake[0], { x: 5, y: 4 });
});

test("wall collision sets game over", () => {
  let state = createInitialState({ size: 4, rng: () => 0 });
  state = {
    ...state,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 0, y: 0 },
  };

  state = stepGame(state, { rng: () => 0 });
  assert.equal(state.gameOver, true);
});

test("self collision sets game over", () => {
  let state = createInitialState({ size: 6, rng: () => 0 });
  state = {
    ...state,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
    ],
    direction: "right",
    queuedDirection: "down",
    food: { x: 5, y: 5 },
  };

  state = stepGame(state, { rng: () => 0 });
  assert.equal(state.gameOver, true);
});

test("spawnFood avoids occupied cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];
  const food = spawnFood({ size: 2, snake, rng: () => 0 });
  assert.deepEqual(food, { x: 1, y: 1 });
});
