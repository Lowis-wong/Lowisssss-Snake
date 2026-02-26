import {
  GRID_SIZE,
  createInitialState,
  makeRng,
  queueDirection,
  stepGame,
  togglePause,
} from "./snakeLogic.js";

const boardEl = document.getElementById("board");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const pauseBtn = document.getElementById("pause-btn");
const restartBtn = document.getElementById("restart-btn");
const controlsEl = document.querySelector(".controls");

const TICK_MS = 180;
const rng = makeRng(Date.now());
let state = createInitialState({ size: GRID_SIZE, rng });
let intervalId = null;

const cells = [];
for (let i = 0; i < GRID_SIZE * GRID_SIZE; i += 1) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.setAttribute("role", "gridcell");
  boardEl.append(cell);
  cells.push(cell);
}

function indexFor({ x, y }) {
  return y * GRID_SIZE + x;
}

function setStatus() {
  if (state.gameOver) {
    statusEl.textContent = "Game over";
    pauseBtn.textContent = "Pause";
    return;
  }
  if (state.paused) {
    statusEl.textContent = "Paused";
    pauseBtn.textContent = "Resume";
    return;
  }
  statusEl.textContent = "Running";
  pauseBtn.textContent = "Pause";
}

function render() {
  for (const cell of cells) {
    cell.className = "cell";
  }

  const foodCell = cells[indexFor(state.food)];
  if (foodCell) foodCell.classList.add("food");

  state.snake.forEach((segment, idx) => {
    const cell = cells[indexFor(segment)];
    if (!cell) return;
    cell.classList.add("snake");
    if (idx === 0) cell.classList.add("head");
  });

  scoreEl.textContent = String(state.score);
  setStatus();
}

function tick() {
  state = stepGame(state, { rng });
  render();
}

function startLoop() {
  if (intervalId !== null) return;
  intervalId = window.setInterval(tick, TICK_MS);
}

function resetGame() {
  state = createInitialState({ size: GRID_SIZE, rng });
  render();
}

function handleDirectionInput(dir) {
  state = queueDirection(state, dir);
  if (state.gameOver) return;
  if (state.paused) {
    state = togglePause(state);
  }
  render();
}

function handlePauseToggle() {
  state = togglePause(state);
  render();
}

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const directionByKey = {
    arrowup: "up",
    w: "up",
    arrowdown: "down",
    s: "down",
    arrowleft: "left",
    a: "left",
    arrowright: "right",
    d: "right",
  };

  if (key === " ") {
    event.preventDefault();
    handlePauseToggle();
    return;
  }

  if (key === "enter" && state.gameOver) {
    resetGame();
    return;
  }

  const nextDir = directionByKey[key];
  if (!nextDir) return;
  event.preventDefault();
  handleDirectionInput(nextDir);
});

pauseBtn.addEventListener("click", handlePauseToggle);
restartBtn.addEventListener("click", resetGame);

controlsEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-dir]");
  if (!button) return;
  const dir = button.dataset.dir;
  handleDirectionInput(dir);
  boardEl.focus();
});

boardEl.addEventListener("click", () => boardEl.focus());

render();
startLoop();
